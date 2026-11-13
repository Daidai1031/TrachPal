import type { Configuration } from '../types/configuration'
import { TRACH_DISPLAY_DIMENSIONS, gtubeLabel, trachLabel } from '../data/tubeOptions'
import { connectionOption } from '../data/connectionOptions'
import { SITES, displayScale } from '../data/siteGeometry'
import { activeSites, getReadiness, plannedOutputs, slugify } from './readiness'

export function buildExport(c: Configuration, uploadAvailable: boolean) {
  const readiness = getReadiness(c, uploadAvailable)
  const sites = activeSites(c)
  return {
    generator: 'TrachPal Configurator (frontend prototype)',
    exportedAt: new Date().toISOString(),
    disclaimer:
      'Research prototype. Illustrative geometry only; not anatomically accurate. Clinical review states are simulated. ' +
      'No CAD or STL geometry was generated. Not a medical device.',
    configuration: c,
    derived: {
      displayScale: displayScale(c.torso.ageRange, c.torso.customScale),
      trachTube: {
        label: trachLabel(c.trachTube),
        displayDimensions: { ...TRACH_DISPLAY_DIMENSIONS[c.trachTube.size], source: 'TrachPal_Full.ghx preset (unverified)' },
      },
      gtube: c.trainingModule === 'trach_gtube' ? { label: gtubeLabel(c.gtube) } : null,
      connection: connectionOption(c.connection),
      sites: sites.map((id) => {
        const s = SITES[id]
        const p = c.placement[id]
        return {
          id,
          referenceFrame: 'models/torso_basic.stl (mm, Z up, front = -Y)',
          presetCenterMm: s.anchor,
          offsetMm: { x: p.offsetX, z: p.offsetZ },
          reviewStatus: p.status,
          reviewStatusIsSimulated: true,
        }
      }),
      readiness: {
        status: readiness.ready ? 'ready_for_fabrication_simulated' : 'not_ready',
        checks: readiness.checks,
      },
      plannedOutputs: plannedOutputs(c).map((o) => ({
        ...o,
        generated: o.kind === 'json',
        note: o.kind === 'stl' ? 'Planned output. CAD/STL generation coming soon.' : undefined,
      })),
    },
  }
}

export function downloadConfigurationJson(c: Configuration, uploadAvailable: boolean) {
  const data = JSON.stringify(buildExport(c, uploadAvailable), null, 2)
  const blob = new Blob([data], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${slugify(c.projectName)}_configuration.json`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
