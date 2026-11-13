import type { Configuration, SiteId } from '../types/configuration'
import { SITES } from '../data/siteGeometry'

export type CheckState = 'ok' | 'blocked' | 'warn'

export interface ReadinessCheck {
  id: string
  label: string
  detail: string
  state: CheckState
}

export function activeSites(c: Configuration): SiteId[] {
  return c.trainingModule === 'trach_gtube' ? ['trach', 'gtube'] : ['trach']
}

export function getReadiness(c: Configuration, uploadAvailable: boolean) {
  const checks: ReadinessCheck[] = []

  for (const site of activeSites(c)) {
    const p = c.placement[site]
    const label = `${SITES[site].label} confirmed`
    if (p.status === 'confirmed_demo') {
      checks.push({ id: `placement-${site}`, label, detail: 'Confirmed by clinician (demo)', state: 'ok' })
    } else {
      checks.push({
        id: `placement-${site}`,
        label,
        detail: p.status === 'pending' ? 'Pending clinical review' : 'Not reviewed',
        state: 'blocked',
      })
    }
  }

  if (c.torso.source === 'upload') {
    checks.push({
      id: 'torso',
      label: 'Torso reference available',
      detail: uploadAvailable
        ? `${c.torso.uploadFileName ?? 'Local STL'} (loaded in this browser only)`
        : 'Uploaded STL is not stored with drafts. Re-select the file.',
      state: uploadAvailable ? 'warn' : 'blocked',
    })
  }

  checks.push({
    id: 'connection',
    label: 'Panel connection validated',
    detail: 'All connection designs are prototypes and have not been validated.',
    state: 'warn',
  })

  const ready = checks.every((ch) => ch.state !== 'blocked')
  return { ready, checks }
}

export interface PlannedOutput {
  file: string
  description: string
  kind: 'stl' | 'json'
  /** Approximate bounding box at 1.00× display scale (mm), used for the printer fit check. */
  approxSizeMm?: [number, number, number]
}

export function slugify(name: string) {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'trachpal-config'
  )
}

export function plannedOutputs(c: Configuration): PlannedOutput[] {
  const slug = slugify(c.projectName)
  const g = c.trainingModule === 'trach_gtube'
  const out: PlannedOutput[] = []

  if (c.fabrication.scope === 'full') {
    if (c.fabrication.splitTorso) {
      out.push({ file: `${slug}_torso_upper.stl`, description: 'Torso, upper section', kind: 'stl', approxSizeMm: [200, 163, 163] })
      out.push({ file: `${slug}_torso_lower.stl`, description: 'Torso, lower section', kind: 'stl', approxSizeMm: [200, 163, 153] })
    } else {
      out.push({ file: `${slug}_torso.stl`, description: 'Torso, single piece', kind: 'stl', approxSizeMm: [200, 163, 316] })
    }
  } else {
    out.push({ file: `${slug}_trach_frame.stl`, description: 'Cropped torso test section (neck)', kind: 'stl', approxSizeMm: [78, 40, 48] })
    if (g) out.push({ file: `${slug}_gtube_frame.stl`, description: 'Cropped torso test section (abdomen)', kind: 'stl', approxSizeMm: [90, 34, 60] })
  }

  out.push({ file: `${slug}_trach_panel.stl`, description: 'Tracheostomy panel', kind: 'stl', approxSizeMm: [c.advanced.moduleWidth, 11, c.advanced.moduleHeight] })
  if (g) out.push({ file: `${slug}_gtube_panel.stl`, description: 'G-tube panel', kind: 'stl', approxSizeMm: [46, 19, 46] })

  if (c.fabrication.includeMolds) {
    out.push({ file: `${slug}_trach_mold_left.stl`, description: 'Trach insert mold, left half', kind: 'stl', approxSizeMm: [18, 30, 23] })
    out.push({ file: `${slug}_trach_mold_right.stl`, description: 'Trach insert mold, right half', kind: 'stl', approxSizeMm: [15, 30, 23] })
    out.push({ file: `${slug}_funnel.stl`, description: 'Pour funnel', kind: 'stl', approxSizeMm: [31, 31, 31] })
    if (g) {
      out.push({ file: `${slug}_gtube_mold_left.stl`, description: 'G-tube insert mold, left half', kind: 'stl', approxSizeMm: [26, 46, 25] })
      out.push({ file: `${slug}_gtube_mold_right.stl`, description: 'G-tube insert mold, right half', kind: 'stl', approxSizeMm: [23, 46, 25] })
      out.push({ file: `${slug}_gtube_mold_core.stl`, description: 'G-tube insert mold core', kind: 'stl', approxSizeMm: [12, 12, 26] })
    }
  }

  out.push({ file: `${slug}_configuration.json`, description: 'Configuration summary', kind: 'json' })
  return out
}
