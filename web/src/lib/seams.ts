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
 * Intersects the mesh with an axis-aligned plane and returns the cut as line segments
 * (pairs of points), optionally keeping only segments whose midpoint passes `keep`.
 */
export function planeSection(geo: BufferGeometry, axis: 0 | 1 | 2, value: number, keep?: (p: Tuple3) => boolean): Tuple3[] {
  const out: Tuple3[] = []
  triangles(geo, (a, b, c) => {
    const pts: Tuple3[] = []
    const tri = [a, b, c]
    for (let e = 0; e < 3; e++) {
      const p = tri[e]
      const q = tri[(e + 1) % 3]
      const dp = p[axis] - value
      const dq = q[axis] - value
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
