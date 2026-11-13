import { BufferGeometry, Matrix4 } from 'three'
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js'
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { TORSO_FRAME } from '../data/siteGeometry'

const MAX_BYTES = 80 * 1024 * 1024

export interface LocalStlResult {
  geometry: BufferGeometry
  triangles: number
  originalSize: [number, number, number]
}

/** Smooths shading on a raw STL while keeping hard edges. */
export function prepareDisplayGeometry(geometry: BufferGeometry, creaseDeg = 32) {
  const out = toCreasedNormals(geometry, (creaseDeg * Math.PI) / 180)
  out.computeBoundingBox()
  return out
}

/**
 * Parses an STL entirely in the browser and fits it into the reference frame
 * (Z up, same height and floor as the demo torso). Nothing is uploaded.
 */
export async function parseLocalStl(file: File): Promise<LocalStlResult> {
  if (!/\.stl$/i.test(file.name)) throw new Error('Choose a file with the .stl extension.')
  if (file.size > MAX_BYTES) throw new Error('This file is larger than 80 MB. Use a decimated mesh for preview.')

  const buffer = await file.arrayBuffer()
  let geometry: BufferGeometry
  try {
    geometry = new STLLoader().parse(buffer)
  } catch {
    throw new Error('The file could not be read as STL.')
  }
  const triangles = geometry.attributes.position.count / 3
  if (!triangles) throw new Error('The STL contains no triangles.')

  geometry.computeBoundingBox()
  const b = geometry.boundingBox!
  const size: [number, number, number] = [b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z]

  // Treat the longest axis as "up".
  const longest = size.indexOf(Math.max(...size))
  if (longest === 1) geometry.applyMatrix4(new Matrix4().makeRotationX(Math.PI / 2))
  if (longest === 0) geometry.applyMatrix4(new Matrix4().makeRotationY(-Math.PI / 2))

  geometry.computeBoundingBox()
  const nb = geometry.boundingBox!
  const height = nb.max.z - nb.min.z
  const s = TORSO_FRAME.height / height
  const cx = (nb.min.x + nb.max.x) / 2
  const cy = (nb.min.y + nb.max.y) / 2
  geometry.applyMatrix4(
    new Matrix4()
      .makeTranslation(0, 0, TORSO_FRAME.bottomZ)
      .multiply(new Matrix4().makeScale(s, s, s))
      .multiply(new Matrix4().makeTranslation(-cx, -cy, -nb.min.z)),
  )

  return { geometry: prepareDisplayGeometry(geometry), triangles, originalSize: size }
}
