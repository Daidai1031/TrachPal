import type { AgeRange, SiteId } from '../types/configuration'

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
  /** Transverse split plane, after the two-part V4 full-torso print. */
  splitZ: 255,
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

export const AGE_RANGES: { id: AgeRange; label: string; scale: number }[] = [
  { id: 'infant', label: 'Infant', scale: 1 },
  { id: 'toddler', label: 'Toddler', scale: 1.12 },
  { id: 'child', label: 'Child', scale: 1.26 },
  { id: 'custom', label: 'Custom', scale: 1 },
]

export function displayScale(age: AgeRange, customScale: number) {
  if (age === 'custom') return customScale
  return AGE_RANGES.find((a) => a.id === age)?.scale ?? 1
}

/** Millimetres of model space → three.js scene units. */
export const MM = 0.01
