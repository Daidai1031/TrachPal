import { BufferGeometry, Matrix4 } from 'three'
import { TORSO_FRAME } from '../data/siteGeometry'

export type Tuple3 = [number, number, number]

/** Applies the Torso V4 stage-1 scale (about the bounding-box bottom centre) to a copy of the mesh. */
export function scaleTorsoGeometry(source: BufferGeometry, k: Tuple3) {
  const a: Tuple3 = [0, TORSO_FRAME.midY, TORSO_FRAME.bottomZ]
  const g = source.clone()
  g.applyMatrix4(
    new Matrix4()
      .makeTranslation(a[0], a[1], a[2])
      .multiply(new Matrix4().makeScale(k[0], k[1], k[2]))
      .multiply(new Matrix4().makeTranslation(-a[0], -a[1], -a[2])),
  )
  g.computeBoundingBox()
  return g
}

function triangles(geo: BufferGeometry, visit: (a: Tuple3, b: Tuple3, c: Tuple3) => void) {
  const pos = geo.attributes.position
  const idx = geo.index
  const n = idx ? idx.count : pos.count
  const v = (i: number): Tuple3 => {
    const j = idx ? idx.getX(i) : i
    return [pos.getX(j), pos.getY(j), pos.getZ(j)]
  }
  for (let i = 0; i + 2 < n; i += 3) visit(v(i), v(i + 1), v(i + 2))
}

/**
 * Intersects the mesh with the zero set of `dist` (a signed distance, linear along each edge) and returns
 * the cut as line segments (pairs of points), optionally keeping only segments whose midpoint passes `keep`.
 */
export function surfaceSection(geo: BufferGeometry, dist: (p: Tuple3) => number, keep?: (p: Tuple3) => boolean): Tuple3[] {
  const out: Tuple3[] = []
  triangles(geo, (a, b, c) => {
    const pts: Tuple3[] = []
    const tri = [a, b, c]
    const d = tri.map(dist)
    for (let e = 0; e < 3; e++) {
      const p = tri[e]
      const q = tri[(e + 1) % 3]
      const dp = d[e]
      const dq = d[(e + 1) % 3]
      if ((dp < 0 && dq >= 0) || (dp >= 0 && dq < 0)) {
        const t = dp / (dp - dq)
        pts.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t])
      }
    }
    if (pts.length !== 2) return
    const mid: Tuple3 = [(pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2, (pts[0][2] + pts[1][2]) / 2]
    if (keep && !keep(mid)) return
    out.push(pts[0], pts[1])
  })
  return out
}

/** Intersects the mesh with an axis-aligned plane; see surfaceSection. */
export function planeSection(geo: BufferGeometry, axis: 0 | 1 | 2, value: number, keep?: (p: Tuple3) => boolean): Tuple3[] {
  return surfaceSection(geo, (p) => p[axis] - value, keep)
}

/** World Y of the three-piece side split: upper-torso depth range × ratio, measured from the front (−Y). */
export function sideSplitY(geo: BufferGeometry, waistZ: number, ratio: number) {
  let min = Infinity
  let max = -Infinity
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    if (pos.getZ(i) <= waistZ) continue
    const y = pos.getY(i)
    if (y < min) min = y
    if (y > max) max = y
  }
  if (!Number.isFinite(min)) return TORSO_FRAME.midY
  return min + ratio * (max - min)
}

/** A side seam profile: (Z, Y) knots, sorted by Z. The cut is this curve extruded along X. */
export type SeamProfile = [number, number][]

/** Piecewise-linear Y of the profile at height z, held constant past the ends (numpy.interp). */
export function profileY(knots: SeamProfile, z: number) {
  if (z <= knots[0][0]) return knots[0][1]
  for (let i = 1; i < knots.length; i++) {
    const [z1, y1] = knots[i]
    if (z <= z1) {
      const [z0, y0] = knots[i - 1]
      return z1 - z0 < 1e-9 ? y1 : y0 + ((y1 - y0) * (z - z0)) / (z1 - z0)
    }
  }
  return knots[knots.length - 1][1]
}

function percentile(sorted: number[], q: number) {
  const k = (sorted.length - 1) * q
  const i = Math.floor(k)
  const j = Math.min(i + 1, sorted.length - 1)
  return sorted[i] + (sorted[j] - sorted[i]) * (k - i)
}

/** Body centre along Y at height z: midpoint of the 5th / 95th percentile Y of nearby vertices (GHX `center`). */
function bodyCenterY(v: Tuple3[], z: number, h: number) {
  const band = Math.max(8, h * 0.06)
  let ys = v.filter((p) => Math.abs(p[2] - z) <= band).map((p) => p[1])
  if (ys.length < 5) {
    ys = [...v]
      .sort((a, b) => Math.abs(a[2] - z) - Math.abs(b[2] - z))
      .slice(0, Math.min(60, v.length))
      .map((p) => p[1])
  }
  ys.sort((a, b) => a - b)
  return (percentile(ys, 0.05) + percentile(ys, 0.95)) / 2
}

/**
 * Side seam profiles of the four-piece packaging study (TrachPal_Torso_V4_4Pieces_Packaging.ghx, `balanced`).
 * Both start at y0 = upper-torso depth × ratio and hold it within 30 mm of the waist.
 * Upper: fades toward the body's front/back centre at each height and stays ≥ 12 mm behind the trach point.
 * Lower: one cubic smoothstep from the waist strip to the body centre at the hem, swing ≤ 35 % of that height.
 * The GHX also searches strength / bias for the best volume balance; the preview uses its first candidate
 * (strength 1, bias 0).
 */
export function fourPieceProfiles(geo: BufferGeometry, waistZ: number, y0: number, trach: { y: number; z: number } | null) {
  const pos = geo.attributes.position
  const upperV: Tuple3[] = []
  const lowerV: Tuple3[] = []
  for (let i = 0; i < pos.count; i++) {
    const p: Tuple3 = [pos.getX(i), pos.getY(i), pos.getZ(i)]
    ;(p[2] > waistZ ? upperV : lowerV).push(p)
  }
  const zRange = (v: Tuple3[]) => v.reduce(([lo, hi], p) => [Math.min(lo, p[2]), Math.max(hi, p[2])], [Infinity, -Infinity])
  const flat: SeamProfile = [
    [-1e4, y0],
    [1e4, y0],
  ]
  if (upperV.length < 5 || lowerV.length < 5) return { upper: flat, lower: flat }

  // Upper torso
  const [, uHi] = zRange(upperV)
  const uLo = waistZ
  const uH = uHi - uLo
  const zs = [uLo - 5, waistZ + 30, ...[0.35, 0.55, 0.75, 0.9, 1].map((f) => waistZ + (uHi - waistZ) * f), uHi + 5]
    .filter((z) => z >= uLo - 5 && z <= uHi + 5)
    .sort((a, b) => a - b)
    .filter((z, i, a) => i === 0 || z !== a[i - 1])
  const upper: SeamProfile = zs.map((z) => {
    const fade = Math.max(0, Math.min(1, (Math.abs(z - waistZ) - 30) / Math.max(15, uH * 0.18)))
    let y = y0 + fade * (bodyCenterY(upperV, z, uH) - y0)
    if (trach && Math.abs(z - trach.z) < 35 && Math.abs(z - waistZ) > 30) y = Math.max(y, trach.y + 12)
    return [z, y]
  })

  // Lower torso
  const [hem] = zRange(lowerV)
  const lH = waistZ - hem
  const anchor = Math.max(hem + 1, waistZ - 30)
  const swing = 0.35 * (anchor - hem)
  const target = y0 + Math.max(-swing, Math.min(swing, bodyCenterY(lowerV, hem, lH) - y0))
  const lower: SeamProfile = [
    [hem - 5, target],
    [hem, target],
  ]
  const count = Math.max(12, Math.ceil((anchor - hem) / 1.5))
  for (let j = 1; j <= count; j++) {
    const t = j / count
    lower.push([hem + (anchor - hem) * t, target + (y0 - target) * t * t * (3 - 2 * t)])
  }
  lower.push([waistZ + 5, y0])
  return { upper, lower }
}
