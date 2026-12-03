import { useMemo, useRef } from 'react'
import type { ThreeEvent } from '@react-three/fiber'
import { BufferGeometry, DoubleSide, Mesh, Plane, Vector3 } from 'three'
import { useWorldPlanes } from './hooks'
import { torsoColor } from './palette'
import type { FabMethod } from '../../types/configuration'

interface TorsoPieceProps {
  geometry: BufferGeometry
  localPlanes: Plane[]
  method: FabMethod
  xray: boolean
  highlighted: boolean
  ghost?: boolean
  /** Semi-transparent, so parts inside (the airway) stay visible. */
  faded?: boolean
  onPick?: (localPoint: Vector3) => void
  pickable: boolean
}

/** One rendered copy of the torso mesh, optionally clipped by planes defined in the reference frame. */
export function TorsoPiece({ geometry, localPlanes, method, xray, highlighted, ghost, faded, onPick, pickable }: TorsoPieceProps) {
  const ref = useRef<Mesh>(null)
  const planes = useWorldPlanes(ref, localPlanes)
  const look = torsoColor(method)
  const transparent = xray || ghost || faded
  const opacity = ghost ? 0.07 : xray ? 0.22 : faded ? 0.3 : 1

  const onClick = (e: ThreeEvent<MouseEvent>) => {
    if (!pickable || !onPick || e.delta > 4) return
    e.stopPropagation()
    onPick(e.object.worldToLocal(e.point.clone()))
  }

  return (
    <mesh
      ref={ref}
      geometry={geometry}
      onClick={ghost ? undefined : onClick}
      onPointerOver={pickable && !ghost ? () => (document.body.style.cursor = 'crosshair') : undefined}
      onPointerOut={pickable && !ghost ? () => (document.body.style.cursor = '') : undefined}
      renderOrder={transparent ? 2 : 0}
    >
      <meshStandardMaterial
        color={look.color}
        roughness={look.roughness}
        metalness={look.metalness}
        emissive="#B31B1B"
        emissiveIntensity={highlighted && !ghost ? 0.07 : 0}
        transparent={transparent}
        opacity={opacity}
        depthWrite={!transparent}
        side={localPlanes.length ? DoubleSide : undefined}
        clippingPlanes={planes.length ? planes : null}
        polygonOffset
        polygonOffsetFactor={1}
        polygonOffsetUnits={1}
      />
    </mesh>
  )
}

/** Axis-aligned crop box around a point, as clipping planes in the reference frame. */
export function useCropPlanes(cx: number, cz: number, frontY: number, half: [number, number]) {
  return useMemo(
    () => [
      new Plane(new Vector3(1, 0, 0), -(cx - half[0])),
      new Plane(new Vector3(-1, 0, 0), cx + half[0]),
      new Plane(new Vector3(0, 0, 1), -(cz - half[1])),
      new Plane(new Vector3(0, 0, -1), cz + half[1]),
      new Plane(new Vector3(0, -1, 0), frontY + 42),
    ],
    [cx, cz, frontY, half],
  )
}

/**
 * Clipping planes for the Torso V4 pieces, in the reference frame. three.js clips where the signed
 * distance is negative, and a piece with several planes keeps only the region inside all of them.
 */
export function usePiecePlanes(waistZ: number, sideY: number) {
  return useMemo(() => {
    const below = new Plane(new Vector3(0, 0, -1), waistZ)
    const above = new Plane(new Vector3(0, 0, 1), -waistZ)
    return {
      lower: [below],
      upper: [above],
      upperFront: [above, new Plane(new Vector3(0, -1, 0), sideY)],
      upperBack: [above, new Plane(new Vector3(0, 1, 0), -sideY)],
    }
  }, [waistZ, sideY])
}

export const NO_PLANES: Plane[] = []
