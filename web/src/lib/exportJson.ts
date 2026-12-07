import type { Configuration } from '../types/configuration'
import { TRACH_DISPLAY_DIMENSIONS, TRACH_PRESET_LABEL, gtubeLabel, trachLabel } from '../data/tubeOptions'
import { connectionOption } from '../data/connectionOptions'
import { SITES, siteCenterXZ, torsoScale, torsoSizeMm, waistSeamZ } from '../data/siteGeometry'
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
      torso: {
        scaleXYZ: torsoScale(c.torso),
        approxSizeMm: c.torso.source === 'demo' ? torsoSizeMm(c.torso).map((v) => Math.round(v)) : null,
        anchor: 'bounding-box bottom centre (as Torso V4 stage 1)',
        pieces: c.fabrication.scope === 'full' ? c.fabrication.pieces : null,
        ghx: `grasshopper/${{ 1: 'TrachPal_Torso_Customization_V1.ghx', 2: 'TrachPal_Torso_V4.ghx', 3: 'TrachPal_Torso_V4_3Pieces.ghx', 4: 'TrachPal_Torso_V4_4Pieces_Packaging.ghx' }[c.fabrication.pieces]}`,
        ghxInputs: {
          'Overall Scale': c.torso.overallScale,
          'Chest Depth Scale': c.torso.chestDepthScale,
          'Trach Opening DIAMETER': c.advanced.trachOpeningMm,
          'G-tube Opening DIAMETER': c.advanced.gtubeOpeningMm,
          'Seam Offset ABOVE GTUBE TOP': c.seam.waistOffsetMm,
          ...(c.fabrication.pieces === 3 ? { 'Upper SIDE Split Ratio': c.seam.sideSplitRatio } : {}),
          ...(c.fabrication.pieces === 4 ? { 'Waist SIDE Split Ratio': c.seam.sideSplitRatio } : {}),
          Guides: c.advanced.latchGuides,
        },
        approxWaistSeamZmm: Math.round(waistSeamZ(c) * 10) / 10,
      },
      trachTube: {
        label: trachLabel(c.trachTube),
        ghxPreset: `Shiley ${TRACH_PRESET_LABEL[c.trachTube.size]}`,
        displayDimensions: { ...TRACH_DISPLAY_DIMENSIONS[c.trachTube.size], source: 'TrachPal_V5_3_External_Collar_1202.ghx preset (unverified)' },
      },
      airway: c.airway.enabled
        ? {
            lengthAlongHoseMm: c.airway.lengthMm,
            startsAt: 'inner (body-side) face of the trach insert',
            innerDiameterMm: c.airway.innerDiameterMm,
            note: 'Soft transparent hose; training aid, not anatomical.',
          }
        : null,
      gtube: c.trainingModule === 'trach_gtube' ? { label: gtubeLabel(c.gtube) } : null,
      insertInterface: c.insertInterface === 'direct' ? 'Direct silicone insert (V5)' : 'Legacy removable panel (demo sample)',
      connection: c.insertInterface === 'panel' ? connectionOption(c.connection) : null,
      sites: sites.map((id) => {
        const s = SITES[id]
        const p = c.placement[id]
        return {
          id,
          referenceFrame: 'models/torso_basic.stl (mm, Z up, front = -Y)',
          presetCenterMm: s.anchor,
          customizedCenterXZmm: siteCenterXZ(id, c).map((v) => Math.round(v * 10) / 10),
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
