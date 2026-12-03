import { useCallback, useEffect, useMemo, useRef } from 'react'
import type { ThreeEvent } from '@react-three/fiber'
import { BufferGeometry, DoubleSide, Mesh, Plane, Vector2, Vector3, type WebGLProgramParametersWithUniforms } from 'three'
import { useWorldPlanes } from './hooks'
import { torsoColor } from './palette'
import type { FabMethod } from '../../types/configuration'
import type { SeamProfile } from '../../lib/seams'

const MAX_KNOTS = 64

/** Keeps the front (Y below the profile) or back part of the mesh, cut along a (Z, Y) profile extruded in X. */
export interface SideCut {
  knots: SeamProfile
  keep: 'front' | 'back'
}

const SEAM_GLSL = /* glsl */ `
uniform vec2 uSeamKnots[${MAX_KNOTS}];
uniform int uSeamCount;
uniform float uSeamSide;
varying vec3 vSeamPos;
float seamY(float z) {
  if (z <= uSeamKnots[0].x) return uSeamKnots[0].y;
  for (int i = 1; i < ${MAX_KNOTS}; i++) {
    if (i >= uSeamCount) break;
    vec2 a = uSeamKnots[i - 1];
    vec2 b = uSeamKnots[i];
    if (z <= b.x) return mix(a.y, b.y, (z - a.x) / max(b.x - a.x, 1e-6));
  }
  return uSeamKnots[uSeamCount - 1].y;
}
`

/** Uniforms and shader patch for a SideCut; the uniforms are updated in place when the profile changes. */
function useSideCut(cut: SideCut | undefined) {
  const uniforms = useMemo(
    () => ({
      uSeamKnots: { value: Array.from({ length: MAX_KNOTS }, () => new Vector2()) },
      uSeamCount: { value: 0 },
      uSeamSide: { value: -1 },
    }),
    [],
  )
  useEffect(() => {
    if (!cut) return
    const k = cut.knots.slice(0, MAX_KNOTS)
    k.forEach(([z, y], i) => uniforms.uSeamKnots.value[i].set(z, y))
    uniforms.uSeamCount.value = k.length
    uniforms.uSeamSide.value = cut.keep === 'front' ? -1 : 1
  }, [cut, uniforms])
  const enabled = !!cut
  const onBeforeCompile = useCallback(
    (shader: WebGLProgramParametersWithUniforms) => {
      if (!enabled) return
      Object.assign(shader.uniforms, uniforms)
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vSeamPos;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSeamPos = position;')
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\n' + SEAM_GLSL)
        .replace(
          '#include <clipping_planes_fragment>',
          '#include <clipping_planes_fragment>\nif (uSeamSide * (vSeamPos.y - seamY(vSeamPos.z)) < 0.0) discard;',
        )
    },
    [enabled, uniforms],
  )
  const cacheKey = useCallback(() => (enabled ? 'torso-side-cut' : 'torso'), [enabled])
  return { onBeforeCompile, cacheKey }
}

interface TorsoPieceProps {
  geometry: BufferGeometry
  localPlanes: Plane[]
  /** Curved side cut (four-piece); applied on top of the clipping planes. */
  sideCut?: SideCut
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
export function TorsoPiece({ geometry, localPlanes, sideCut, method, xray, highlighted, ghost, faded, onPick, pickable }: TorsoPieceProps) {
  const ref = useRef<Mesh>(null)
  const planes = useWorldPlanes(ref, localPlanes)
  const cut = useSideCut(sideCut)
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
        side={localPlanes.length || sideCut ? DoubleSide : undefined}
        clippingPlanes={planes.length ? planes : null}
        onBeforeCompile={cut.onBeforeCompile}
        customProgramCacheKey={cut.cacheKey}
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
