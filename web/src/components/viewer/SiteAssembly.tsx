import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { BufferGeometry, CatmullRomCurve3, DoubleSide, Group, Quaternion, Shape, Vector3 } from 'three'
import type { AirwaySettings, ConnectionType, FabMethod, InsertInterface, SiteId, SitePlacement } from '../../types/configuration'
import { SITES, TRACH_FLANGE_Z_MM, TRACH_INSERT_DEPTH_MM, hosePoint, trachTipInHoseMm } from '../../data/siteGeometry'
import { TRACH_DISPLAY_DIMENSIONS } from '../../data/tubeOptions'
import { useEasedPosition, siteWorldPositions } from './hooks'
import { COLORS, STATUS_COLOR, panelColor } from './palette'
import { FrameGlyphs, PanelGlyphs } from './ConnectionGlyphs'

const R90 = Math.PI / 2

interface Props {
  site: SiteId
  iface: InsertInterface
  /** Torso opening diameter (final mm), as the GHX Opening DIAMETER slider. */
  openingMm: number
  panelGeometry: BufferGeometry
  panelFront: Vector3
  method: FabMethod
  connection: ConnectionType
  trachSize: string
  gtubeFr: number
  stomaLengthCm: number
  show: { panels: boolean; inserts: boolean; devices: boolean; airway: boolean; markers: boolean }
  /** Trach site only. */
  airway?: AirwaySettings
  airwayFocus?: boolean
  exploded: boolean
  showMechanism: boolean
  emphasizeConnection: boolean
  highlighted: boolean
  selected: boolean
  placement: SitePlacement
  markerProminent: boolean
  onSelect: () => void
}

/**
 * One training site. V5 (direct): the silicone insert seats in a round torso opening.
 * Legacy (panel): the V1.2 removable panel with its connection features, kept as a demo sample.
 */
export function SiteAssembly(p: Props) {
  const s = SITES[p.site]
  const direct = p.iface === 'direct'
  const hw = s.panelSize[0] / 2
  const hh = s.panelSize[1] / 2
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
          {!direct && p.show.panels && (
            <group rotation-x={-R90}>
              <mesh geometry={centered} onClick={(e) => (e.stopPropagation(), p.onSelect())}>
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
          {p.show.inserts && (
            <Insert
              site={p.site}
              radius={direct ? p.openingMm / 2 : p.site === 'trach' ? 10 : 13}
              trachSize={p.trachSize}
              gtubeFr={p.gtubeFr}
              onSelect={p.onSelect}
              highlighted={direct && p.highlighted}
            />
          )}
          {p.show.devices &&
            (p.site === 'trach' ? (
              <TrachDevice size={p.trachSize} />
            ) : (
              <GtubeDevice fr={p.gtubeFr} stomaCm={p.stomaLengthCm} />
            ))}
          {/* Soft clear hose on the body side of the trach insert; moves with the insert when exploded. */}
          {p.site === 'trach' && p.airway?.enabled && p.show.airway && (
            <Airway
              settings={p.airway}
              tubeLengthMm={TRACH_DISPLAY_DIMENSIONS[p.trachSize].lengthMm}
              tubeOdMm={TRACH_DISPLAY_DIMENSIONS[p.trachSize].odMm}
              focused={!!p.airwayFocus}
            />
          )}
          {p.showMechanism && (
            <PanelGlyphs type={p.connection} hw={hw} hh={hh} backZ={backZ} emphasis={p.emphasizeConnection} />
          )}
        </group>

        {direct && <OpeningRim radius={p.openingMm / 2} highlighted={p.highlighted} />}

        {p.show.markers && !p.emphasizeConnection && (
          <Marker
            site={p.site}
            radius={direct ? Math.max(p.openingMm / 2 + 8, 16) : s.markerRadius}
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

const Z_AXIS = new Vector3(0, 0, 1)

/** Places a ring (torus in the XY plane) at arc length `s` on the hose, facing along the path. */
function HoseRing({ s, radius, tube, color, opacity = 1 }: { s: number; radius: number; tube: number; color: string; opacity?: number }) {
  const { p, t } = hosePoint(s)
  const q = useMemo(() => new Quaternion().setFromUnitVectors(Z_AXIS, new Vector3(...t)), [t[0], t[1], t[2]])
  return (
    <mesh position={p} quaternion={q}>
      <torusGeometry args={[radius, tube, 10, 48]} />
      <meshBasicMaterial color={color} transparent={opacity < 1} opacity={opacity} />
    </mesh>
  )
}

/** Curve along the first `length` mm of the hose, sampled every millimetre. */
function hoseCurve(length: number, from = 0) {
  const pts: Vector3[] = []
  const n = Math.max(2, Math.ceil(length - from))
  for (let i = 0; i <= n; i++) pts.push(new Vector3(...hosePoint(from + ((length - from) * i) / n).p))
  return new CatmullRomCurve3(pts)
}

/**
 * Soft transparent hose that starts at the inner (body-side) face of the trach insert, runs inward,
 * bends and continues down for `lengthMm` along its centreline. Rings every 10 mm; a red ring marks
 * where the trach tube tip ends inside it.
 */
function Airway({
  settings,
  tubeLengthMm,
  tubeOdMm,
  focused,
}: {
  settings: AirwaySettings
  tubeLengthMm: number
  tubeOdMm: number
  focused: boolean
}) {
  const L = settings.lengthMm
  const rIn = settings.innerDiameterMm / 2
  const rOut = rIn + 1
  const tip = trachTipInHoseMm(tubeLengthMm)
  const tipInside = tip <= L
  const warn = !tipInside || settings.innerDiameterMm < tubeOdMm + 1
  const curve = useMemo(() => hoseCurve(L), [L])
  const ticks = useMemo(() => Array.from({ length: Math.floor((L - 0.01) / 10) }, (_, i) => (i + 1) * 10), [L])
  const glass = warn ? '#F2B27A' : '#9CC7EE'
  const end = hosePoint(L).p
  const tipPoint = hosePoint(Math.min(tip, L)).p

  return (
    <group>
      <mesh renderOrder={3}>
        <tubeGeometry args={[curve, Math.ceil(L) * 2, rOut, 40, false]} />
        <meshStandardMaterial
          color={glass}
          roughness={0.08}
          transparent
          opacity={focused ? 0.42 : 0.3}
          depthWrite={false}
          side={DoubleSide}
        />
      </mesh>
      <mesh renderOrder={3}>
        <tubeGeometry args={[curve, Math.ceil(L) * 2, rIn, 40, false]} />
        <meshStandardMaterial color={glass} roughness={0.1} transparent opacity={0.15} depthWrite={false} side={DoubleSide} />
      </mesh>
      <HoseRing s={0.3} radius={(rIn + rOut) / 2} tube={0.6} color={warn ? '#E87722' : '#5B9BD5'} />
      <HoseRing s={L} radius={(rIn + rOut) / 2} tube={0.6} color={warn ? '#E87722' : '#5B9BD5'} />
      {ticks.map((d) => (
        <HoseRing key={d} s={d} radius={rOut} tube={0.22} color="#5B9BD5" opacity={0.7} />
      ))}
      <HoseRing s={Math.min(tip, L)} radius={rOut + 1.2} tube={0.5} color={tipInside ? COLORS.accent : '#E87722'} />
      {focused && (
        <>
          <Html position={[rOut + 4, tipPoint[1], tipPoint[2]]} zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
            <div className="whitespace-nowrap rounded border border-accent/40 bg-white/95 px-1.5 py-0.5 text-[10.5px] text-ink">
              Tube tip · {Math.round(tip)} mm in
            </div>
          </Html>
          <Html position={[rOut + 4, end[1], end[2]]} zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
            <div
              className={`whitespace-nowrap rounded border bg-white/95 px-1.5 py-0.5 text-[10.5px] ${
                warn ? 'border-warn/40 text-warn-ink' : 'border-line text-muted'
              }`}
            >
              Hose end · {L} mm
            </div>
          </Html>
        </>
      )}
    </group>
  )
}

/** Dark rim marking the cut opening in the torso wall. */
function OpeningRim({ radius, highlighted }: { radius: number; highlighted: boolean }) {
  return (
    <mesh position={[0, 0, 1.15]}>
      <ringGeometry args={[radius, radius + 1.1, 64]} />
      <meshStandardMaterial
        color={COLORS.receiver}
        roughness={0.6}
        emissive={COLORS.accent}
        emissiveIntensity={highlighted ? 0.4 : 0}
      />
    </mesh>
  )
}

function Insert({
  site,
  radius,
  trachSize,
  gtubeFr,
  onSelect,
  highlighted,
}: {
  site: SiteId
  radius: number
  trachSize: string
  gtubeFr: number
  onSelect: () => void
  highlighted: boolean
}) {
  const stoma = site === 'trach' ? TRACH_DISPLAY_DIMENSIONS[trachSize].odMm / 2 + 0.4 : gtubeFr / 6 + 0.4
  const depth = 12
  return (
    <group onClick={(e) => (e.stopPropagation(), onSelect())}>
      <mesh position={[0, 0, 1.2]} rotation-x={R90}>
        <cylinderGeometry args={[radius, radius, 2.6, 48]} />
        <meshStandardMaterial
          color={COLORS.silicone}
          roughness={0.55}
          emissive={COLORS.accent}
          emissiveIntensity={highlighted ? 0.18 : 0}
        />
      </mesh>
      <mesh position={[0, 0, 2.52]}>
        <circleGeometry args={[Math.min(stoma, radius - 0.8), 32]} />
        <meshBasicMaterial color={COLORS.siliconeDark} />
      </mesh>
      <mesh position={[0, 0, -depth / 2]} rotation-x={R90}>
        <cylinderGeometry args={[radius * 0.8, radius * 0.8, depth, 32]} />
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
  // Straight through the insert, then along the hose path, so the tube sits inside the clear hose.
  const curve = useMemo(() => {
    const pts = [new Vector3(0, 0, TRACH_FLANGE_Z_MM), new Vector3(0, 0, -TRACH_INSERT_DEPTH_MM / 2)]
    const inHose = trachTipInHoseMm(lengthMm)
    const n = Math.max(2, Math.ceil(inHose / 2))
    for (let i = 0; i <= n; i++) pts.push(new Vector3(...hosePoint((inHose * i) / n).p))
    return new CatmullRomCurve3(pts)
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
