import { useMemo } from 'react'
import { useLoader } from '@react-three/fiber'
import { Html, RoundedBox } from '@react-three/drei'
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js'
import type { BufferGeometry } from 'three'
import type { FabMethod } from '../../types/configuration'
import { TORSO_FRAME } from '../../data/siteGeometry'
import { COLORS, moldColor, modelUrl } from './palette'

const TRACH_PARTS = [
  { file: 'mold_trach_left.stl', at: [152, -46] },
  { file: 'mold_trach_right.stl', at: [178, -46] },
  { file: 'mold_funnel.stl', at: [212, -46] },
] as const
const GTUBE_PARTS = [
  { file: 'mold_gtube_left.stl', at: [154, 14] },
  { file: 'mold_gtube_right.stl', at: [183, 14] },
  { file: 'mold_gtube_core.stl', at: [210, 14] },
] as const

const ALL = [...TRACH_PARTS, ...GTUBE_PARTS].map((p) => modelUrl(p.file))

function seat(g: BufferGeometry) {
  const c = g.clone()
  c.computeBoundingBox()
  const b = c.boundingBox!
  c.translate(-(b.min.x + b.max.x) / 2, -(b.min.y + b.max.y) / 2, -b.min.z)
  c.computeVertexNormals()
  return c
}

/** V4 resin mold meshes from models/mold_v4, laid out beside the torso for reference. */
export function MoldTray({ method, gtube, highlighted }: { method: FabMethod; gtube: boolean; highlighted: boolean }) {
  const raw = useLoader(STLLoader, ALL)
  const geos = useMemo(() => raw.map(seat), [raw])
  const look = moldColor(method)
  const parts = gtube ? [...TRACH_PARTS, ...GTUBE_PARTS] : TRACH_PARTS
  const z = TORSO_FRAME.bottomZ

  return (
    <group>
      <RoundedBox
        args={[100, gtube ? 116 : 56, 3]}
        radius={1.4}
        position={[182, gtube ? -12 : -46, z + 1.5]}
      >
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
      <Html position={[136, gtube ? 46 : -18, z + 4]} zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
        <div className="whitespace-nowrap rounded border border-line bg-white/90 px-1.5 py-0.5 text-[10px] text-muted">
          Silicone molds · V4 reference meshes
        </div>
      </Html>
    </group>
  )
}

useLoader.preload(STLLoader, ALL)
