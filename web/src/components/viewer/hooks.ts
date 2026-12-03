import { useMemo, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { BufferGeometry, DoubleSide, Mesh, MeshBasicMaterial, Object3D, Plane, Raycaster, Vector3 } from 'three'
import type { Configuration, InsertInterface, SiteId } from '../../types/configuration'
import { SITES, mapTorsoPoint } from '../../data/siteGeometry'

/** Keeps world-space copies of clipping planes defined in an object's local frame. */
export function useWorldPlanes(ref: RefObject<Object3D | null>, local: Plane[]) {
  const world = useMemo(() => local.map(() => new Plane()), [local])
  useFrame(() => {
    const o = ref.current
    if (!o) return
    o.updateWorldMatrix(true, false)
    for (let i = 0; i < local.length; i++) world[i].copy(local[i]).applyMatrix4(o.matrixWorld)
  })
  return world
}

/** Eases an object's position toward a target every frame. */
export function useEasedPosition<T extends Object3D>(x: number, y: number, z: number, speed = 10) {
  const ref = useRef<T>(null)
  useFrame((_, dt) => {
    ref.current?.position.lerp(goal.set(x, y, z), 1 - Math.exp(-speed * dt))
  })
  return ref
}
const goal = new Vector3()

export interface SitePose {
  /** Front-centre of the panel in the reference frame (mm). */
  panelFront: Vector3
  surface: Vector3 | null
}

/**
 * Projects each site's (x, z) position onto the front of the customized torso by casting a ray along +Y.
 * Preset centres are mapped with the same transform as the torso; offsets are added in final mm.
 * Inserts and panels follow the surface by translation only; geometry is not regenerated.
 */
export function useSitePoses(
  geometry: BufferGeometry,
  placement: Configuration['placement'],
  torso: Configuration['torso'],
  iface: InsertInterface,
  isDemo: boolean,
) {
  const mesh = useMemo(() => new Mesh(geometry, new MeshBasicMaterial({ side: DoubleSide })), [geometry])
  const raycaster = useMemo(() => new Raycaster(), [])

  const t = placement.trach
  const g = placement.gtube
  const { overallScale, chestDepthScale } = torso
  return useMemo(() => {
    const hit = (x: number, z: number) => {
      raycaster.set(new Vector3(x, -2000, z), new Vector3(0, 1, 0))
      return raycaster.intersectObject(mesh, false)[0]?.point.clone() ?? null
    }
    const k: [number, number, number] = [overallScale, overallScale * chestDepthScale, overallScale]
    const pose = (id: SiteId, ox: number, oz: number): SitePose => {
      const s = SITES[id]
      const preset = mapTorsoPoint([s.panelCenterXZ[0], s.anchor[1], s.panelCenterXZ[1]], k)
      const x = preset[0] + ox
      const z = preset[2] + oz
      const surface = hit(x, z)
      // Legacy panels stand proud of the skin as in the V1.2 STL; direct inserts sit flush in the opening.
      const proud = iface === 'direct' ? -1 : isDemo ? s.panelFrontY - s.anchor[1] : -1.5
      const y = (surface?.y ?? preset[1]) + proud
      return { panelFront: new Vector3(x, y, z), surface }
    }
    return { trach: pose('trach', t.offsetX, t.offsetZ), gtube: pose('gtube', g.offsetX, g.offsetZ) }
  }, [mesh, raycaster, isDemo, iface, overallScale, chestDepthScale, t.offsetX, t.offsetZ, g.offsetX, g.offsetZ])
}

/** Latest world-space positions of the site markers, read by the camera rig for focus moves. */
export const siteWorldPositions: Partial<Record<SiteId, Vector3>> = {}
