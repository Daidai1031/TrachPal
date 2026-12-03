import { useMemo } from 'react'
import { useLoader } from '@react-three/fiber'
import { Html, RoundedBox } from '@react-three/drei'
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js'
import type { BufferGeometry } from 'three'
import type { FabMethod } from '../../types/configuration'
import { TORSO_FRAME } from '../../data/siteGeometry'
import { COLORS, moldColor, modelUrl } from './palette'

interface TrayPart {
  file: string
  at: [number, number]
}

/**
 * The repository holds V5.3 trach halves for sizes 5.0 and 6.0 only, core pins for 4.0 / 5.0 / 6.0,
 * and G-tube molds for 12 and 14 Fr. The tray shows the nearest mesh; the GHX generates every preset.
 */
export function moldReference(trachSize: string, gtubeFr: number) {
  const halves = trachSize === '6.0' ? '6' : '5'
  const pin = trachSize === '4.0' ? '4' : trachSize === '6.0' ? '6' : '5'
  const g = gtubeFr <= 12 ? '12' : '14'
  return {
    halves,
    pin,
    g,
    exact: { trach: halves === pin && trachSize === `${halves}.0`, gtube: gtubeFr === Number(g) },
    trach: [
      { file: `v53_trach_a_${halves}.stl`, at: [150, -46] },
      { file: `v53_trach_b_${halves}.stl`, at: [172, -46] },
      { file: `v5_trach_pin_${pin}.stl`, at: [190, -46] },
      { file: 'v53_trach_funnel.stl', at: [214, -46] },
      { file: 'v53_trach_bridge.stl', at: [254, -46] },
    ] as TrayPart[],
    gtube: [
      { file: `v53_g${g}_a.stl`, at: [152, 14] },
      { file: `v53_g${g}_b.stl`, at: [180, 14] },
      { file: `v5_g${g}_core.stl`, at: [200, 14] },
      { file: 'v53_g_funnel.stl', at: [224, 14] },
      { file: 'v53_g_bridge.stl', at: [270, 14] },
    ] as TrayPart[],
  }
}

function seat(g: BufferGeometry) {
  const c = g.clone()
  c.computeBoundingBox()
  const b = c.boundingBox!
  c.translate(-(b.min.x + b.max.x) / 2, -(b.min.y + b.max.y) / 2, -b.min.z)
  c.computeVertexNormals()
  return c
}

/** V5.3 mold meshes from models/mold_v5, laid out beside the torso for reference. Molds keep fixed mm. */
export function MoldTray({
  method,
  gtube,
  trachSize,
  gtubeFr,
  offsetX,
  highlighted,
}: {
  method: FabMethod
  gtube: boolean
  trachSize: string
  gtubeFr: number
  offsetX: number
  highlighted: boolean
}) {
  const ref = moldReference(trachSize, gtubeFr)
  const parts = gtube ? [...ref.trach, ...ref.gtube] : ref.trach
  const raw = useLoader(
    STLLoader,
    parts.map((p) => modelUrl(p.file)),
  )
  const geos = useMemo(() => raw.map(seat), [raw])
  const look = moldColor(method)
  const z = TORSO_FRAME.bottomZ
  const label = `Silicone molds · V5.3 reference (trach ${ref.halves}.0${gtube ? ` · G${ref.g}` : ''})`

  return (
    <group position={[offsetX, 0, 0]}>
      <RoundedBox args={[150, gtube ? 116 : 56, 3]} radius={1.4} position={[212, gtube ? -12 : -46, z + 1.5]}>
        <meshStandardMaterial
          color={highlighted ? '#FDECEA' : '#E9E4DD'}
          roughness={0.9}
          emissive={COLORS.accent}
          emissiveIntensity={highlighted ? 0.08 : 0}
        />
      </RoundedBox>
      {parts.map((p, i) => (
        <mesh key={p.file} geometry={geos[i]} position={[p.at[0], p.at[1], z + 3]}>
          <meshStandardMaterial
            color={look.color}
            roughness={look.roughness}
            transparent={look.opacity < 1}
            opacity={look.opacity}
          />
        </mesh>
      ))}
      <Html position={[140, gtube ? 46 : -18, z + 4]} zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
        <div className="whitespace-nowrap rounded border border-line bg-white/90 px-1.5 py-0.5 text-[10px] text-muted">
          {label}
        </div>
      </Html>
    </group>
  )
}

const defaults = moldReference('4.0', 14)
useLoader.preload(
  STLLoader,
  [...defaults.trach, ...defaults.gtube].map((p) => modelUrl(p.file)),
)
