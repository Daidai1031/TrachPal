export type StageId = 1 | 2 | 3 | 4 | 5

export type TorsoSource = 'demo' | 'upload'
export type AgeRange = 'infant' | 'toddler' | 'child' | 'custom'
export type TrainingModule = 'trach' | 'trach_gtube'
export type SiteId = 'trach' | 'gtube'

/** Simulated review states. None of these represent a real clinical sign-off. */
export type ReviewStatus = 'not_reviewed' | 'pending' | 'confirmed_demo'

export type ConnectionType = 'magnetic_pins' | 'battery_snap' | 'push_snap' | 'slide_lock'
export type FabMethod = 'fdm' | 'resin'
export type FabScope = 'full' | 'cropped'

export interface SitePlacement {
  /** Horizontal offset from the preset location, in model millimetres (+ = patient's left / viewer's right). */
  offsetX: number
  /** Vertical offset from the preset location, in model millimetres (+ = up). */
  offsetZ: number
  status: ReviewStatus
  reviewRequestedAt: string | null
  confirmedAt: string | null
  reviewerRole: string | null
}

export interface TrachTubeSelection {
  brandId: string
  modelId: string
  size: string
}

export interface GtubeSelection {
  brandId: string
  modelId: string
  sizeFr: number
  stomaLengthCm: number
}

export interface AdvancedSettings {
  moduleWidth: number
  moduleHeight: number
  insertDepth: number
  fitClearance: number
  moldWallThickness: number
  engraveStamp: boolean
}

export interface Configuration {
  schemaVersion: 1
  projectName: string
  sampleId: string | null
  torso: {
    source: TorsoSource
    uploadFileName: string | null
    ageRange: AgeRange
    customScale: number
  }
  trainingModule: TrainingModule
  placement: Record<SiteId, SitePlacement>
  trachTube: TrachTubeSelection
  gtube: GtubeSelection
  connection: ConnectionType
  fabrication: {
    method: FabMethod
    scope: FabScope
    includeMolds: boolean
    splitTorso: boolean
  }
  advanced: AdvancedSettings
}

/** Parts of the viewer that a sidebar control can highlight. */
export type FocusPart = 'torso' | 'trach' | 'gtube' | 'connection' | 'fabrication' | 'molds'

export type ViewPreset = 'iso' | 'front' | 'side' | 'back'

export type CameraCommand =
  | { type: 'view'; view: ViewPreset; nonce: number }
  | { type: 'zoom'; factor: number; nonce: number }
  | { type: 'focus'; site: SiteId; angle: 'front' | 'oblique'; nonce: number }

export interface Layers {
  torso: boolean
  panels: boolean
  inserts: boolean
  devices: boolean
  molds: boolean
  markers: boolean
}
