import type { Configuration, SiteId } from '../types/configuration'
import { SITES, TORSO_FRAME, torsoSizeMm, trachTipInHoseMm, waistSeamZ } from '../data/siteGeometry'
import { TRACH_DISPLAY_DIMENSIONS } from '../data/tubeOptions'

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

  if (c.airway.enabled) {
    const dims = TRACH_DISPLAY_DIMENSIONS[c.trachTube.size]
    const reach = trachTipInHoseMm(dims.lengthMm)
    const fits = reach <= c.airway.lengthMm && c.airway.innerDiameterMm >= dims.odMm + 1
    checks.push({
      id: 'airway',
      label: 'Clear hose fits the trach tube',
      detail: fits
        ? `Tube tip ≈ ${Math.round(reach)} mm into a ${c.airway.lengthMm} mm hose (illustrative tube geometry).`
        : `Tube tip ≈ ${Math.round(reach)} mm into the hose, hose ${c.airway.lengthMm} mm, ID ${c.airway.innerDiameterMm} mm vs tube OD ${dims.odMm} mm.`,
      state: fits ? 'ok' : 'warn',
    })
  }

  if (c.insertInterface === 'panel') {
    checks.push({
      id: 'connection',
      label: 'Legacy panel interface',
      detail: 'Removable panels are demonstration samples; none of the connection designs has been validated.',
      state: 'warn',
    })
  }

  if (c.fabrication.scope === 'full') {
    checks.push({
      id: 'torso-assembly',
      label: c.fabrication.pieces === 1 ? 'One-piece torso (uncut)' : `${['Two', 'Three', 'Four'][c.fabrication.pieces - 2]}-piece fit validated`,
      detail:
        c.fabrication.pieces === 1
          ? 'Uncut torso: no seams or latches. Print orientation, supports and bed size are not yet confirmed for every scale.'
          : c.fabrication.pieces === 4
          ? 'Packaging study only. Junction coupons are still being printed; seam snaps, assembly and the final four-piece interface are not confirmed.'
          : c.fabrication.pieces === 3
            ? 'Geometry checks passed at side ratio 0.50 only. Printing, side-seam fit and repeated disassembly are not yet confirmed.'
            : 'Runs in Rhino and slices. Physical fit, latch release and fatigue are not yet confirmed.',
      state: 'warn',
    })
    const t = c.torso
    if (Math.abs(t.overallScale - 1) > 0.1 || t.chestDepthScale < 0.86 || t.chestDepthScale > 1) {
      checks.push({
        id: 'torso-scale',
        label: 'Torso scale inside the checked range',
        detail: 'Checked combinations: overall 0.90–1.10, depth 0.86–1.00. Other values may fail wall or latch checks in the GHX.',
        state: 'warn',
      })
    }
  }

  if (c.fabrication.includeMolds) {
    checks.push({
      id: 'molds',
      label: 'V5.3 molds tested',
      detail: 'External-collar molds are pending fit, pouring and demolding tests.',
      state: 'warn',
    })
  }

  const ready = checks.every((ch) => ch.state !== 'blocked')
  return { ready, checks }
}

export interface PlannedOutput {
  file: string
  description: string
  kind: 'stl' | 'json'
  /** Approximate final bounding box (mm), used for the printer fit check. */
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
  const r = (v: number) => Math.round(v)

  if (c.fabrication.scope === 'full') {
    // Approximate part envelopes from the customized demo torso and the waist / side planes.
    const [w, d, h] = torsoSizeMm(c.torso)
    const waist = waistSeamZ(c) - TORSO_FRAME.bottomZ
    const upperH = r(h - waist)
    const lowerH = r(waist)
    if (c.fabrication.pieces === 1) {
      out.push({ file: `${slug}_torso_full.stl`, description: 'FULL TORSO · one piece, no seams', kind: 'stl', approxSizeMm: [r(w), r(d), r(h)] })
    } else if (c.fabrication.pieces === 4) {
      const front = c.seam.sideSplitRatio
      out.push({ file: `${slug}_torso_upper_front.stl`, description: 'FINAL 1 · upper front', kind: 'stl', approxSizeMm: [r(w), r(d * front), upperH] })
      out.push({ file: `${slug}_torso_upper_back.stl`, description: 'FINAL 2 · upper back', kind: 'stl', approxSizeMm: [r(w), r(d * (1 - front)), upperH] })
      out.push({ file: `${slug}_torso_lower_front.stl`, description: 'FINAL 3 · lower front', kind: 'stl', approxSizeMm: [r(w), r(d * front), lowerH] })
      out.push({ file: `${slug}_torso_lower_back.stl`, description: 'FINAL 4 · lower back', kind: 'stl', approxSizeMm: [r(w), r(d * (1 - front)), lowerH] })
    } else if (c.fabrication.pieces === 3) {
      const front = c.seam.sideSplitRatio
      out.push({ file: `${slug}_torso_upper_front.stl`, description: 'FINAL 1 · upper front shell', kind: 'stl', approxSizeMm: [r(w), r(d * front), upperH] })
      out.push({ file: `${slug}_torso_upper_back.stl`, description: 'FINAL 2 · upper back shell', kind: 'stl', approxSizeMm: [r(w), r(d * (1 - front)), upperH] })
      out.push({ file: `${slug}_torso_lower.stl`, description: 'FINAL 3 · lower torso', kind: 'stl', approxSizeMm: [r(w), r(d), lowerH] })
    } else {
      out.push({ file: `${slug}_torso_upper.stl`, description: 'FULL UPPER · upper torso', kind: 'stl', approxSizeMm: [r(w), r(d), upperH] })
      out.push({ file: `${slug}_torso_lower.stl`, description: 'FULL LOWER · lower torso', kind: 'stl', approxSizeMm: [r(w), r(d), lowerH] })
    }
  } else {
    out.push({ file: `${slug}_trach_frame.stl`, description: 'Cropped torso test section (neck)', kind: 'stl', approxSizeMm: [78, 40, 48] })
    if (g) out.push({ file: `${slug}_gtube_frame.stl`, description: 'Cropped torso test section (abdomen)', kind: 'stl', approxSizeMm: [90, 34, 60] })
  }

  if (c.insertInterface === 'panel') {
    out.push({ file: `${slug}_trach_panel.stl`, description: 'Tracheostomy panel (legacy demo sample)', kind: 'stl', approxSizeMm: [34, 11, 34] })
    if (g) out.push({ file: `${slug}_gtube_panel.stl`, description: 'G-tube panel (legacy demo sample)', kind: 'stl', approxSizeMm: [46, 19, 46] })
  }

  // Mold envelopes from models/mold_v5 (V5.3). Fixed mm: molds do not scale with the torso.
  if (c.fabrication.includeMolds) {
    out.push({ file: `${slug}_trach_mold_a.stl`, description: 'Trach Mold A · final V5.3', kind: 'stl', approxSizeMm: [18, 30, 23] })
    out.push({ file: `${slug}_trach_mold_b.stl`, description: 'Trach Mold B · final V5.3', kind: 'stl', approxSizeMm: [15, 30, 23] })
    out.push({ file: `${slug}_trach_core_pin.stl`, description: 'Trach core pin', kind: 'stl', approxSizeMm: [9, 9, 16] })
    out.push({ file: `${slug}_trach_funnel.stl`, description: 'Trach funnel', kind: 'stl', approxSizeMm: [32, 32, 30] })
    out.push({ file: `${slug}_trach_bridge.stl`, description: 'Trach funnel bridge', kind: 'stl', approxSizeMm: [38, 13, 13] })
    if (g) {
      out.push({ file: `${slug}_gtube_mold_a.stl`, description: 'G Mold A · final V5.3', kind: 'stl', approxSizeMm: [26, 46, 25] })
      out.push({ file: `${slug}_gtube_mold_b.stl`, description: 'G Mold B · final V5.3', kind: 'stl', approxSizeMm: [23, 46, 25] })
      out.push({ file: `${slug}_gtube_core.stl`, description: 'G removable core (pull from front)', kind: 'stl', approxSizeMm: [12, 12, 27] })
      out.push({ file: `${slug}_gtube_funnel.stl`, description: 'G-tube funnel', kind: 'stl', approxSizeMm: [32, 32, 30] })
      out.push({ file: `${slug}_gtube_bridge.stl`, description: 'G-tube funnel bridge', kind: 'stl', approxSizeMm: [54, 13, 13] })
    }
  }

  out.push({ file: `${slug}_configuration.json`, description: 'Configuration summary', kind: 'json' })
  return out
}
