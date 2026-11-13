import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { BufferGeometry, CatmullRomCurve3, Group, Shape, Vector3 } from 'three'
import type { ConnectionType, FabMethod, SiteId, SitePlacement } from '../../types/configuration'
import { SITES } from '../../data/siteGeometry'
import { TRACH_DISPLAY_DIMENSIONS } from '../../data/tubeOptions'
import { useEasedPosition, siteWorldPositions } from './hooks'
import { COLORS, STATUS_COLOR, panelColor } from './palette'
import { FrameGlyphs, PanelGlyphs } from './ConnectionGlyphs'

const R90 = Math.PI / 2

interface Props {
  site: SiteId
  panelGeometry: BufferGeometry
  panelFront: Vector3
  method: FabMethod
  connection: ConnectionType
  moduleSize: [number, number]
  insertDepth: number
  trachSize: string
  gtubeFr: number
  stomaLengthCm: number
  show: { panels: boolean; inserts: boolean; devices: boolean; markers: boolean }
  exploded: boolean
  showMechanism: boolean
  emphasizeConnection: boolean
  highlighted: boolean
  selected: boolean
  placement: SitePlacement
  markerProminent: boolean
  onSelect: () => void
}

/** Panel, silicone insert, device and connection features for one training site. */
export function SiteAssembly(p: Props) {
  const s = SITES[p.site]
  const sx = p.site === 'trach' ? p.moduleSize[0] / 34 : 1
  const sz = p.site === 'trach' ? p.moduleSize[1] / 34 : 1
  const hw = (s.panelSize[0] / 2) * sx
  const hh = (s.panelSize[1] / 2) * sz
  const backZ = -Math.min(s.panelDepth, 12)

  const centered = useMemo(() => {
    const g = p.panelGeometry.clone()
    g.translate(-s.panelCenterXZ[0], -s.panelFrontY, -s.panelCenterXZ[1])
    return g
  }, [p.panelGeometry, s])

  const explodeRef = useEasedPosition<Group>(0, 0, p.exploded ? (p.site === 'trach' ? 30 : 36) : 0)
  const look = panelColor(p.method)

  const root = useRef<Group>(null)
  useFrame(() => {
    if (!root.current) return
    siteWorldPositions[p.site] ??= new Vector3()
    root.current.getWorldPosition(siteWorldPositions[p.site]!)
  })

  return (
    <group ref={root} position={p.panelFront}>
      <group rotation-x={R90}>
        {p.showMechanism && (
          <FrameGlyphs type={p.connection} hw={hw} hh={hh} backZ={backZ} emphasis={p.emphasizeConnection} />
        )}

        <group ref={explodeRef}>
          {p.show.panels && (
            <group rotation-x={-R90}>
              <mesh geometry={centered} scale={[sx, 1, sz]} onClick={(e) => (e.stopPropagation(), p.onSelect())}>
                <meshStandardMaterial
                  color={look.color}
                  roughness={look.roughness}
                  metalness={look.metalness}
                  emissive={COLORS.accent}
                  emissiveIntensity={p.highlighted ? 0.28 : 0}
                />
              </mesh>
            </group>
          )}
          {p.show.inserts && <Insert site={p.site} depth={p.insertDepth} trachSize={p.trachSize} gtubeFr={p.gtubeFr} />}
          {p.show.devices &&
            (p.site === 'trach' ? (
              <TrachDevice size={p.trachSize} />
            ) : (
              <GtubeDevice fr={p.gtubeFr} stomaCm={p.stomaLengthCm} />
            ))}
          {p.showMechanism && (
            <PanelGlyphs type={p.connection} hw={hw} hh={hh} backZ={backZ} emphasis={p.emphasizeConnection} />
          )}
        </group>

        {p.show.markers && !p.emphasizeConnection && (
          <Marker
            site={p.site}
            radius={s.markerRadius * Math.max(sx, sz)}
            selected={p.selected}
            prominent={p.markerProminent}
            placement={p.placement}
            onSelect={p.onSelect}
          />
        )}
      </group>
    </group>
  )
}

function Insert({ site, depth, trachSize, gtubeFr }: { site: SiteId; depth: number; trachSize: string; gtubeFr: number }) {
  const stoma = site === 'trach' ? TRACH_DISPLAY_DIMENSIONS[trachSize].odMm / 2 + 0.4 : gtubeFr / 6 + 0.4
  const r = site === 'trach' ? 10 : 13
  return (
    <group>
      <mesh position={[0, 0, 1.2]} rotation-x={R90}>
        <cylinderGeometry args={[r, r, 2.6, 48]} />
        <meshStandardMaterial color={COLORS.silicone} roughness={0.55} />
      </mesh>
      <mesh position={[0, 0, 2.52]}>
        <circleGeometry args={[stoma, 32]} />
        <meshBasicMaterial color={COLORS.siliconeDark} />
      </mesh>
      <mesh position={[0, 0, -depth / 2]} rotation-x={R90}>
        <cylinderGeometry args={[r * 0.8, r * 0.8, depth, 32]} />
        <meshStandardMaterial color={COLORS.silicone} roughness={0.55} transparent opacity={0.85} />
      </mesh>
    </group>
  )
}

function flangeShape() {
  const s = new Shape()
  const w = 17
  const h = 4.6
  s.moveTo(-w + h, -h)
  s.lineTo(w - h, -h)
  s.absarc(w - h, 0, h, -R90, R90, false)
  s.lineTo(-w + h, h)
  s.absarc(-w + h, 0, h, R90, R90 * 3, false)
  return s
}

function TrachDevice({ size }: { size: string }) {
  const { odMm, lengthMm } = TRACH_DISPLAY_DIMENSIONS[size]
  const shape = useMemo(flangeShape, [])
  const curve = useMemo(() => {
    const k = lengthMm / 42
    return new CatmullRomCurve3([
      new Vector3(0, 0, 3),
      new Vector3(0, 0, -8 * k),
      new Vector3(0, -7 * k, -20 * k),
      new Vector3(0, -20 * k, -27 * k),
      new Vector3(0, -32 * k, -29 * k),
    ])
  }, [lengthMm])
  return (
    <group>
      <mesh position={[0, 0, 3]}>
        <extrudeGeometry args={[shape, { depth: 1.6, bevelEnabled: true, bevelSize: 0.4, bevelThickness: 0.4, bevelSegments: 2 }]} />
        <meshStandardMaterial color={COLORS.device} roughness={0.3} transparent opacity={0.92} />
      </mesh>
      <mesh position={[0, 0, 9.5]} rotation-x={R90}>
        <cylinderGeometry args={[7.5, 7.5, 9, 40]} />
        <meshStandardMaterial color="#FAF8F5" roughness={0.35} />
      </mesh>
      <mesh position={[0, 0, 14.02]}>
        <ringGeometry args={[odMm / 2, 6.6, 40]} />
        <meshStandardMaterial color="#DCD6CE" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0, 14.03]}>
        <circleGeometry args={[odMm / 2, 32]} />
        <meshBasicMaterial color="#4A4440" />
      </mesh>
      <mesh>
        <tubeGeometry args={[curve, 48, odMm / 2, 20, false]} />
        <meshStandardMaterial color="#E6E1DA" roughness={0.25} transparent opacity={0.9} />
      </mesh>
    </group>
  )
}

function GtubeDevice({ fr, stomaCm }: { fr: number; stomaCm: number }) {
  const stemR = fr / 6
  const len = stomaCm * 10
  return (
    <group>
      <mesh position={[0, 0, 4]} rotation-x={R90} scale={[1.35, 1, 1]}>
        <cylinderGeometry args={[7, 7.6, 3, 40]} />
        <meshStandardMaterial color={COLORS.device} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0, 5.75]}>
        <ringGeometry args={[2.2, 3.4, 32]} />
        <meshStandardMaterial color="#BDB5AB" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0, 5.76]}>
        <circleGeometry args={[2.2, 32]} />
        <meshBasicMaterial color="#4A4440" />
      </mesh>
      <mesh position={[8.6, 0, 4.6]} rotation-x={R90}>
        <cylinderGeometry args={[1.5, 1.5, 1.6, 16]} />
        <meshStandardMaterial color="#BDB5AB" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0, 2.5 - len / 2]} rotation-x={R90}>
        <cylinderGeometry args={[stemR, stemR, len, 20]} />
        <meshStandardMaterial color={COLORS.device} roughness={0.3} transparent opacity={0.9} />
      </mesh>
      <mesh position={[0, 0, 2.5 - len - 3]} scale={[1, 1, 0.55]}>
        <sphereGeometry args={[8, 28, 16]} />
        <meshStandardMaterial color="#EFEAE4" roughness={0.2} transparent opacity={0.55} />
      </mesh>
    </group>
  )
}

function Marker({
  site,
  radius,
  selected,
  prominent,
  placement,
  onSelect,
}: {
  site: SiteId
  radius: number
  selected: boolean
  prominent: boolean
  placement: SitePlacement
  onSelect: () => void
}) {
  const ringRef = useRef<Group>(null)
  useFrame(({ clock }) => {
    if (ringRef.current) {
      const pulse = selected ? 1 + Math.sin(clock.elapsedTime * 3) * 0.035 : 1
      ringRef.current.scale.setScalar(pulse)
    }
  })

  const statusText =
    placement.status === 'confirmed_demo' ? 'Confirmed (demo)' : placement.status === 'pending' ? 'Pending review' : 'Not reviewed'
  const ringColor = selected ? COLORS.accent : COLORS.marker

  return (
    <group position={[0, 0, 3]}>
      <group ref={ringRef}>
        <mesh
          onClick={(e) => (e.stopPropagation(), onSelect())}
          onPointerOver={() => (document.body.style.cursor = 'pointer')}
          onPointerOut={() => (document.body.style.cursor = '')}
        >
          <torusGeometry args={[radius, selected ? 1.1 : 0.7, 12, 72]} />
          <meshBasicMaterial color={ringColor} transparent opacity={prominent || selected ? 1 : 0.55} />
        </mesh>
        {selected && (
          <mesh position={[0, 0, -0.5]}>
            <circleGeometry args={[radius, 64]} />
            <meshBasicMaterial color={COLORS.accent} transparent opacity={0.12} depthWrite={false} />
          </mesh>
        )}
      </group>
      {(prominent || selected) && (
        <Html position={[radius + 3, radius * 0.55, 0]} zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
          <div
            className={`flex items-center gap-1.5 whitespace-nowrap rounded-md border bg-white/95 px-2 py-1 text-[11px] leading-none shadow-[0_1px_2px_rgba(42,42,42,0.08)] ${
              selected ? 'border-accent text-ink' : 'border-line text-muted'
            }`}
          >
            <span className="size-1.5 rounded-full" style={{ background: STATUS_COLOR[placement.status] }} />
            <span className="font-medium">{site === 'trach' ? 'Trach site' : 'G-tube site'}</span>
            <span className="text-subtle">· {statusText}</span>
          </div>
        </Html>
      )}
    </group>
  )
}
