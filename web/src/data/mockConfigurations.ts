import type { Configuration, SitePlacement } from '../types/configuration'
import { TORSO_LIMITS } from './siteGeometry'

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
    schemaVersion: 2,
    projectName: 'Untitled training kit',
    sampleId: null,
    torso: {
      source: 'demo',
      uploadFileName: null,
      overallScale: TORSO_LIMITS.overallScale.default,
      chestDepthScale: TORSO_LIMITS.chestDepthScale.default,
    },
    trainingModule: 'trach_gtube',
    placement: { trach: unreviewed(), gtube: unreviewed() },
    trachTube: { brandId: 'shiley', modelId: 'pediatric', size: '4.0' },
    airway: {
      enabled: true,
      lengthMm: TORSO_LIMITS.airwayLengthMm.default,
      innerDiameterMm: TORSO_LIMITS.airwayInnerDiameterMm.default,
    },
    gtube: { brandId: 'mic_key', modelId: 'low_profile_balloon', sizeFr: 14, stomaLengthCm: 1.5 },
    insertInterface: 'direct',
    connection: 'magnetic_pins',
    fabrication: { method: 'fdm', scope: 'full', includeMolds: true, pieces: 1 },
    seam: {
      waistOffsetMm: TORSO_LIMITS.waistOffsetMm.default,
      sideSplitRatio: TORSO_LIMITS.sideSplitRatio.default,
    },
    advanced: {
      trachOpeningMm: TORSO_LIMITS.trachOpeningMm.default,
      gtubeOpeningMm: TORSO_LIMITS.gtubeOpeningMm.default,
      latchGuides: true,
      engraveStamp: true,
    },
  }
}

/** Fills a saved draft (any schema version) with current defaults; dropped v1 fields are ignored. */
export function migrateConfiguration(input: unknown): Configuration {
  const raw = (input ?? {}) as Partial<Omit<Configuration, 'schemaVersion'>> & { schemaVersion?: number }
  const base = demoDefaults()
  const fab = (raw.fabrication ?? {}) as Partial<Configuration['fabrication']> & { splitTorso?: boolean }
  const torso = (raw.torso ?? {}) as Partial<Configuration['torso']>
  const v1 = raw.schemaVersion === 1
  return {
    ...base,
    ...(raw as Partial<Configuration>),
    schemaVersion: 2,
    torso: { ...base.torso, ...torso, overallScale: torso.overallScale ?? 1, chestDepthScale: torso.chestDepthScale ?? (v1 ? 1 : 0.88) },
    placement: { ...base.placement, ...raw.placement },
    insertInterface: raw.insertInterface ?? (v1 ? 'panel' : 'direct'),
    fabrication: {
      method: fab.method ?? base.fabrication.method,
      scope: fab.scope ?? base.fabrication.scope,
      includeMolds: fab.includeMolds ?? base.fabrication.includeMolds,
      pieces: fab.pieces === 1 || fab.pieces === 2 || fab.pieces === 3 || fab.pieces === 4 ? fab.pieces : v1 ? 2 : base.fabrication.pieces,
    },
    seam: { ...base.seam, ...raw.seam },
    airway: { ...base.airway, ...raw.airway },
    advanced: {
      ...base.advanced,
      ...Object.fromEntries(Object.entries(raw.advanced ?? {}).filter(([k]) => k in base.advanced)),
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
    title: 'V5 kit: trach + G-tube',
    summary: 'One-piece torso · direct inserts · V5.3 molds · FDM',
    build: () => ({ ...demoDefaults(), projectName: 'V5 kit: trach + G-tube', sampleId: 'demo-full-kit' }),
  },
  {
    id: 'demo-two-piece',
    title: 'Two-piece torso kit',
    summary: 'Upper + lower · direct inserts · fewer plates, less support',
    build: () => {
      const c = demoDefaults()
      return {
        ...c,
        projectName: 'Two-piece torso kit',
        sampleId: 'demo-two-piece',
        fabrication: { ...c.fabrication, pieces: 2 },
      }
    },
  },
  {
    id: 'demo-four-piece',
    title: 'Four-piece packaging study',
    summary: 'Upper and lower each split front / back · boxed kit · FDM',
    build: () => {
      const c = demoDefaults()
      return {
        ...c,
        projectName: 'Four-piece packaging study',
        sampleId: 'demo-four-piece',
        fabrication: { ...c.fabrication, pieces: 4 },
      }
    },
  },
  {
    id: 'demo-trach-only',
    title: 'Bedside trach care set',
    summary: 'Tracheostomy only · 6.0 PELF · three-piece · FDM',
    build: () => {
      const c = demoDefaults()
      return {
        ...c,
        projectName: 'Bedside trach care set',
        sampleId: 'demo-trach-only',
        trainingModule: 'trach',
        trachTube: { ...c.trachTube, size: '6.0' },
      }
    },
  },
  {
    id: 'demo-connection-test',
    title: 'Legacy panel connection test',
    summary: 'Removable demo panels · cropped sections · slide-lock · resin',
    build: () => {
      const c = demoDefaults()
      return {
        ...c,
        projectName: 'Legacy panel connection test',
        sampleId: 'demo-connection-test',
        insertInterface: 'panel',
        connection: 'slide_lock',
        fabrication: { ...c.fabrication, method: 'resin', scope: 'cropped' },
      }
    },
  },
]
