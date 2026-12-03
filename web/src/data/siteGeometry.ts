import type { Configuration, SiteId } from '../types/configuration'

/**
 * Coordinates are in the reference mesh's own frame (millimetres, Z up, front = −Y),
 * taken from models/torso_basic.stl and the "Neck Center" / "G-Tube Center" points in
 * grasshopper/TrachPal_Full.ghx. They are preset demo positions, not anatomical landmarks.
 */
export const TORSO_FRAME = {
  bottomZ: 102,
  topZ: 418,
  centerZ: 260,
  height: 316,
  /** Bounding box of models/torso_basic.stl (mm). */
  width: 199.3,
  depth: 163.5,
  /** Bounding-box mid-depth; Chest Depth Scale is applied about this Y. */
  midY: 0.29,
}

export interface SiteGeometry {
  id: SiteId
  label: string
  region: string
  anchor: [number, number, number]
  /** Front face of the V1.2 panel STL (Y, mm). */
  panelFrontY: number
  panelCenterXZ: [number, number]
  panelDepth: number
  /** Native panel footprint in the STL (mm). */
  panelSize: [number, number]
  /** Half-extents of the cropped test section around the site (mm). */
  cropHalf: [number, number]
  /** Allowed demo offset from the preset (mm). */
  limit: { x: number; z: number }
  markerRadius: number
}

export const SITES: Record<SiteId, SiteGeometry> = {
  trach: {
    id: 'trach',
    label: 'Tracheostomy site',
    region: 'Neck',
    anchor: [0, -20.21, 357.75],
    panelFrontY: -26.0,
    panelCenterXZ: [0, 357.7],
    panelDepth: 10.2,
    panelSize: [34, 34],
    cropHalf: [39, 24],
    limit: { x: 12, z: 14 },
    markerRadius: 24,
  },
  gtube: {
    id: 'gtube',
    label: 'G-tube site',
    region: 'Abdomen',
    anchor: [20.77, -77.6, 143.79],
    panelFrontY: -80.8,
    panelCenterXZ: [20.8, 143.8],
    panelDepth: 18.9,
    panelSize: [46, 46],
    cropHalf: [45, 30],
    limit: { x: 30, z: 25 },
    markerRadius: 30,
  },
}

/** Slider limits and defaults copied from grasshopper/TrachPal_Torso_V4.ghx and TrachPal_Torso_V4_3Pieces.ghx. */
export const TORSO_LIMITS = {
  overallScale: { min: 0.5, max: 1.5, default: 1 },
  chestDepthScale: { min: 0.5, max: 1.2, default: 0.88 },
  waistOffsetMm: { min: 10, max: 50, default: 25 },
  sideSplitRatio: { min: 0.35, max: 0.65, default: 0.5 },
  trachOpeningMm: { min: 8, max: 30, default: 16.3 },
  gtubeOpeningMm: { min: 12, max: 45, default: 24.3 },
  airwayLengthMm: { min: 20, max: 150, default: 60 },
  airwayInnerDiameterMm: { min: 6, max: 16, default: 10 },
}

/** Illustrative trach insert: flange face 3 mm proud of the skin, body 12 mm deep. */
export const TRACH_FLANGE_Z_MM = 3
export const TRACH_INSERT_DEPTH_MM = 12

/** Soft clear tube behind the trach insert: short straight run inward, a bend, then straight down. */
const HOSE_STRAIGHT_MM = 4
const HOSE_BEND_RADIUS_MM = 16

/**
 * Point and unit tangent at arc length `s` along the hose, in the site's local frame
 * (+Y up, +Z out of the skin). s = 0 is the inner face of the trach insert.
 */
export function hosePoint(s: number): { p: [number, number, number]; t: [number, number, number] } {
  const z0 = -TRACH_INSERT_DEPTH_MM
  const a = HOSE_STRAIGHT_MM
  const R = HOSE_BEND_RADIUS_MM
  const arc = (Math.PI / 2) * R
  if (s <= a) return { p: [0, 0, z0 - s], t: [0, 0, -1] }
  if (s <= a + arc) {
    const th = (s - a) / R
    return { p: [0, -R + R * Math.cos(th), z0 - a - R * Math.sin(th)], t: [0, -Math.sin(th), -Math.cos(th)] }
  }
  return { p: [0, -R - (s - a - arc), z0 - a - R], t: [0, -1, 0] }
}

/** How far the hose drops below the stoma centre at its end (mm). */
export function hoseDropMm(lengthMm: number) {
  return -hosePoint(lengthMm).p[1]
}

/** How far the trach tube runs into the hose: its length beyond the flange and the insert body (mm). */
export function trachTipInHoseMm(tubeLengthMm: number) {
  return Math.max(0, tubeLengthMm - TRACH_FLANGE_Z_MM - TRACH_INSERT_DEPTH_MM)
}

/** X/Y/Z scale factors of Torso V4 stage 1: X = Overall, Y = Overall × Chest Depth, Z = Overall. */
export function torsoScale(t: Configuration['torso']): [number, number, number] {
  return [t.overallScale, t.overallScale * t.chestDepthScale, t.overallScale]
}

/**
 * Maps a point of the original torso into the customized torso, with the same affine
 * transform as the GHX: anchored at the bounding-box bottom centre (X centre, Y mid-depth, Z floor).
 */
export function mapTorsoPoint(
  p: readonly [number, number, number],
  k: [number, number, number],
  anchor: readonly [number, number, number] = [0, TORSO_FRAME.midY, TORSO_FRAME.bottomZ],
): [number, number, number] {
  return [anchor[0] + (p[0] - anchor[0]) * k[0], anchor[1] + (p[1] - anchor[1]) * k[1], anchor[2] + (p[2] - anchor[2]) * k[2]]
}

/** Customized torso outer size (W × D × H, mm) for the demo torso. */
export function torsoSizeMm(t: Configuration['torso']): [number, number, number] {
  const k = torsoScale(t)
  return [TORSO_FRAME.width * k[0], TORSO_FRAME.depth * k[1], TORSO_FRAME.height * k[2]]
}

/** Preset site centre (X, Z) mapped onto the customized torso, before the user's offset. */
export function presetCenterXZ(id: SiteId, torso: Configuration['torso']): [number, number] {
  const s = SITES[id]
  const m = mapTorsoPoint([s.panelCenterXZ[0], s.anchor[1], s.panelCenterXZ[1]], torsoScale(torso))
  return [m[0], m[2]]
}

/** Site centre (X, Z) on the customized torso, including the user's offset (final mm). */
export function siteCenterXZ(id: SiteId, c: Pick<Configuration, 'torso' | 'placement'>): [number, number] {
  const [x, z] = presetCenterXZ(id, c.torso)
  return [x + c.placement[id].offsetX, z + c.placement[id].offsetZ]
}

/**
 * Waist seam height: G-tube opening upper edge + offset. The GHX finds the actual outer edge along the
 * surface normal; the preview approximates it as centre Z + radius. The G-tube point is used even for
 * trach-only kits, as in the GHX.
 */
export function waistSeamZ(c: Pick<Configuration, 'torso' | 'placement' | 'seam' | 'advanced'>) {
  return siteCenterXZ('gtube', c)[1] + c.advanced.gtubeOpeningMm / 2 + c.seam.waistOffsetMm
}

/** Millimetres of model space → three.js scene units. */
export const MM = 0.01
