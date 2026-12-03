import type { Configuration, SitePlacement } from '../types/configuration'

const unreviewed = (): SitePlacement => ({
  offsetX: 0,
  offsetZ: 0,
  status: 'not_reviewed',
  reviewRequestedAt: null,
  confirmedAt: null,
  reviewerRole: null,
})

export function demoDefaults(): Configuration {
  return {
    schemaVersion: 1,
    projectName: 'Untitled training kit',
    sampleId: null,
    torso: { source: 'demo', uploadFileName: null, ageRange: 'infant', customScale: 1 },
    trainingModule: 'trach_gtube',
    placement: { trach: unreviewed(), gtube: unreviewed() },
    trachTube: { brandId: 'shiley', modelId: 'pediatric', size: '4.0' },
    gtube: { brandId: 'mic_key', modelId: 'low_profile_balloon', sizeFr: 14, stomaLengthCm: 1.5 },
    connection: 'magnetic_pins',
    fabrication: { method: 'fdm', scope: 'full', includeMolds: true, splitTorso: true },
    advanced: {
      moduleWidth: 34,
      moduleHeight: 34,
      insertDepth: 12,
      fitClearance: 0.2,
      moldWallThickness: 3,
      engraveStamp: true,
    },
  }
}

export interface SampleProject {
  id: string
  title: string
  summary: string
  build: () => Configuration
}

/** Placeholder projects. They contain no patient information. */
export const SAMPLE_PROJECTS: SampleProject[] = [
  {
    id: 'demo-full-kit',
    title: 'Training kit A: trach + G-tube',
    summary: 'Full torso · two-part split · magnetic panels · FDM',
    build: () => ({ ...demoDefaults(), projectName: 'Training kit A: trach + G-tube', sampleId: 'demo-full-kit' }),
  },
  {
    id: 'demo-trach-only',
    title: 'Bedside trach care set',
    summary: 'Tracheostomy only · battery-cover snap · FDM',
    build: () => {
      const c = demoDefaults()
      return {
        ...c,
        projectName: 'Bedside trach care set',
        sampleId: 'demo-trach-only',
        trainingModule: 'trach',
        trachTube: { ...c.trachTube, size: '4.5' },
        connection: 'battery_snap',
      }
    },
  },
  {
    id: 'demo-connection-test',
    title: 'Panel connection test section',
    summary: 'Cropped test sections · slide-lock · resin molds',
    build: () => {
      const c = demoDefaults()
      return {
        ...c,
        projectName: 'Panel connection test section',
        sampleId: 'demo-connection-test',
        connection: 'slide_lock',
        fabrication: { method: 'resin', scope: 'cropped', includeMolds: true, splitTorso: false },
      }
    },
  },
]
