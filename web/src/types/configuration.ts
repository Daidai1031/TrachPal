export type StageId = 1 | 2 | 3 | 4 | 5

export type TorsoSource = 'demo' | 'upload'
export type TrainingModule = 'trach' | 'trach_gtube'
export type SiteId = 'trach' | 'gtube'

/** Simulated review states. None of these represent a real clinical sign-off. */
export type ReviewStatus = 'not_reviewed' | 'pending' | 'confirmed_demo'

export type ConnectionType = 'magnetic_pins' | 'battery_snap' | 'push_snap' | 'slide_lock'
/** V5: silicone inserts seat directly in torso openings. Removable panels are legacy demo samples. */
export type InsertInterface = 'direct' | 'panel'
/** One-piece (uncut, Torso Customization V1), Torso V4 (two-piece), Torso V4 3Pieces, or the Torso V4 4Pieces packaging study. */
export type TorsoPieces = 1 | 2 | 3 | 4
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

/** Mirrors the opening and latch sliders in grasshopper/TrachPal_Torso_V4*.ghx. Final mm, applied after scaling. */
export interface AdvancedSettings {
  trachOpeningMm: number
  gtubeOpeningMm: number
  latchGuides: boolean
  engraveStamp: boolean
}

export interface SeamSettings {
  /** Waist seam height above the outer G-tube opening upper edge (mm, 10–50). */
  waistOffsetMm: number
  /** Three- and four-piece: side split plane, as a fraction of upper depth from the front (0.35–0.65). Four-piece also splits the lower torso here. */
  sideSplitRatio: number
}

/** Clear tube behind the trach stoma that shows how far the trach tube reaches (training aid, not anatomy). */
export interface AirwaySettings {
  enabled: boolean
  /** Length below the stoma centre (mm). */
  lengthMm: number
  innerDiameterMm: number
}

export interface Configuration {
  schemaVersion: 2
  projectName: string
  sampleId: string | null
  torso: {
    source: TorsoSource
    uploadFileName: string | null
    /** Uniform X/Y/Z scale about the bounding-box bottom centre (GHX Overall Scale, 0.50–1.50). */
    overallScale: number
    /** Front-to-back (Y) factor on top of the overall scale (GHX Chest Depth Scale, 0.50–1.20). */
    chestDepthScale: number
  }
  trainingModule: TrainingModule
  placement: Record<SiteId, SitePlacement>
  trachTube: TrachTubeSelection
  airway: AirwaySettings
  gtube: GtubeSelection
  insertInterface: InsertInterface
  /** Only used with the legacy removable-panel interface. */
  connection: ConnectionType
  fabrication: {
    method: FabMethod
    /** 'cropped' test sections exist only for the legacy panel interface. */
    scope: FabScope
    includeMolds: boolean
    pieces: TorsoPieces
  }
  seam: SeamSettings
  advanced: AdvancedSettings
}

/** Parts of the viewer that a sidebar control can highlight. */
export type FocusPart = 'torso' | 'trach' | 'airway' | 'gtube' | 'connection' | 'seams' | 'fabrication' | 'molds'

export type ViewPreset = 'iso' | 'front' | 'side' | 'back'

export type CameraCommand =
  | { type: 'view'; view: ViewPreset; nonce: number }
  | { type: 'zoom'; factor: number; nonce: number }
  | { type: 'focus'; site: SiteId; angle: FocusAngle; nonce: number }

export type FocusAngle = 'front' | 'oblique' | 'side'

export interface Layers {
  torso: boolean
  panels: boolean
  inserts: boolean
  devices: boolean
  airway: boolean
  molds: boolean
  markers: boolean
}
