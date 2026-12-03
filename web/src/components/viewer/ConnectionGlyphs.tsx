import { Line } from '@react-three/drei'
import type { ConnectionType } from '../../types/configuration'
import { COLORS } from './palette'

/**
 * Schematic representations of the panel connection concepts.
 * Drawn in the panel's local frame: X right, Y up, Z out of the body, front face at z = 0.
 * These are not the CAD features; they only indicate where each mechanism acts.
 */

interface GlyphProps {
  type: ConnectionType
  hw: number
  hh: number
  backZ: number
  emphasis: boolean
}

const R90 = Math.PI / 2

function Magnet({ x, y, z, r = 3 }: { x: number; y: number; z: number; r?: number }) {
  return (
    <mesh position={[x, y, z]} rotation-x={R90}>
      <cylinderGeometry args={[r, r, 2, 24]} />
      <meshStandardMaterial color={COLORS.steel} metalness={0.7} roughness={0.35} />
    </mesh>
  )
}

function Rod({ x, y, z0, len, r, color }: { x: number; y: number; z0: number; len: number; r: number; color: string }) {
  return (
    <mesh position={[x, y, z0 - len / 2]} rotation-x={R90}>
      <cylinderGeometry args={[r, r, len, 16]} />
      <meshStandardMaterial color={color} roughness={0.5} />
    </mesh>
  )
}

function Block({ p, s, color }: { p: [number, number, number]; s: [number, number, number]; color: string }) {
  return (
    <mesh position={p}>
      <boxGeometry args={s} />
      <meshStandardMaterial color={color} roughness={0.55} />
    </mesh>
  )
}

function Hole({ x, y, z, r }: { x: number; y: number; z: number; r: number }) {
  return (
    <mesh position={[x, y, z]}>
      <circleGeometry args={[r, 24]} />
      <meshBasicMaterial color={COLORS.receiver} />
    </mesh>
  )
}

/** Features carried by the removable panel; these move with it when exploded. */
export function PanelGlyphs({ type, hw, hh, backZ, emphasis }: GlyphProps) {
  const mech = emphasis ? COLORS.accent : COLORS.accentDeep
  switch (type) {
    case 'magnetic_pins': {
      const mx = hw * 0.62
      const my = hh * 0.62
      return (
        <group>
          {[-1, 1].flatMap((sx) => [-1, 1].map((sy) => <Magnet key={`${sx}${sy}`} x={sx * mx} y={sy * my} z={backZ - 1} />))}
          <Rod x={-hw * 0.82} y={0} z0={backZ} len={6} r={1.5} color={mech} />
          <Rod x={hw * 0.82} y={0} z0={backZ} len={6} r={1.5} color={mech} />
        </group>
      )
    }
    case 'battery_snap':
      return (
        <group>
          {[-1, 1].map((sx) => (
            <group key={sx}>
              <Block p={[sx * hw * 0.45, hh + 1, backZ * 0.5]} s={[6, 2, Math.abs(backZ) * 0.8]} color={mech} />
              <Block p={[sx * hw * 0.45, hh + 2.5, backZ * 0.9]} s={[6, 3, 1.6]} color={mech} />
            </group>
          ))}
          <Block p={[0, -hh - 0.8, backZ * 0.45]} s={[11, 1.2, Math.abs(backZ) * 0.9]} color={mech} />
          <Block p={[0, -hh - 2.6, 0.6]} s={[9, 3.2, 1.6]} color={mech} />
        </group>
      )
    case 'push_snap': {
      const arm = Math.abs(backZ) * 0.85
      return (
        <group>
          {(
            [
              [0, hh + 0.6, 10, 1.2],
              [0, -hh - 0.6, 10, 1.2],
              [hw + 0.6, 0, 1.2, 10],
              [-hw - 0.6, 0, 1.2, 10],
            ] as const
          ).map(([x, y, w, h], i) => (
            <group key={i}>
              <Block p={[x, y, backZ * 0.5]} s={[w, h, arm]} color={mech} />
              <Block p={[x * 1.06, y * 1.06, backZ * 0.85]} s={[Math.max(w, 2.2), Math.max(h, 2.2), 1.6]} color={mech} />
            </group>
          ))}
        </group>
      )
    }
    case 'slide_lock': {
      const px = hw * 0.6
      const py = hh * 0.6
      return (
        <group>
          {[-1, 1].flatMap((sx) =>
            [-1, 1].map((sy) => (
              <group key={`${sx}${sy}`}>
                <Rod x={sx * px} y={sy * py} z0={backZ} len={4} r={1.2} color={mech} />
                <mesh position={[sx * px, sy * py, backZ - 4.6]} rotation-x={R90}>
                  <cylinderGeometry args={[2.4, 2.4, 1.2, 20]} />
                  <meshStandardMaterial color={mech} roughness={0.5} />
                </mesh>
              </group>
            )),
          )}
          {[-1, 1].flatMap((sx) => [-1, 1].map((sy) => <Magnet key={`m${sx}${sy}`} x={sx * hw * 0.25} y={sy * hh * 0.25} z={backZ - 1} r={2.2} />))}
        </group>
      )
    }
  }
}

/** Receiving features on the torso side; these stay in place when the panel is exploded. */
export function FrameGlyphs({ type, hw, hh, backZ, emphasis }: GlyphProps) {
  const outline: [number, number, number][] = [
    [-hw, -hh, 0.3],
    [hw, -hh, 0.3],
    [hw, hh, 0.3],
    [-hw, hh, 0.3],
    [-hw, -hh, 0.3],
  ]
  const seat = backZ - 2.6
  return (
    <group>
      <Line points={outline} color={emphasis ? COLORS.accent : COLORS.receiver} lineWidth={1.4} dashed={!emphasis} dashSize={2} gapSize={1.5} />
      {type === 'magnetic_pins' && (
        <>
          {[-1, 1].flatMap((sx) => [-1, 1].map((sy) => <Magnet key={`${sx}${sy}`} x={sx * hw * 0.62} y={sy * hh * 0.62} z={seat} />))}
          <Hole x={-hw * 0.82} y={0} z={backZ - 0.2} r={1.9} />
          <Hole x={hw * 0.82} y={0} z={backZ - 0.2} r={1.9} />
        </>
      )}
      {type === 'battery_snap' && (
        <>
          <Block p={[-hw * 0.45, hh + 2.6, backZ * 0.9]} s={[7, 3.4, 0.6]} color={COLORS.receiver} />
          <Block p={[hw * 0.45, hh + 2.6, backZ * 0.9]} s={[7, 3.4, 0.6]} color={COLORS.receiver} />
          <Block p={[0, -hh - 1.8, backZ * 0.9]} s={[12, 2.2, 0.6]} color={COLORS.receiver} />
        </>
      )}
      {type === 'push_snap' &&
        (
          [
            [0, hh + 1.6, 11, 2.4],
            [0, -hh - 1.6, 11, 2.4],
            [hw + 1.6, 0, 2.4, 11],
            [-hw - 1.6, 0, 2.4, 11],
          ] as const
        ).map(([x, y, w, h], i) => <Block key={i} p={[x, y, backZ * 0.85]} s={[w, h, 0.6]} color={COLORS.receiver} />)}
      {type === 'slide_lock' && (
        <>
          {[-1, 1].flatMap((sx) =>
            [-1, 1].map((sy) => {
              const x = sx * hw * 0.6
              const y = sy * hh * 0.6
              return (
                <group key={`${sx}${sy}`}>
                  <Hole x={x} y={y + 2.4} z={seat} r={2.8} />
                  <mesh position={[x, y + 1.2, seat]}>
                    <planeGeometry args={[2.6, 2.4]} />
                    <meshBasicMaterial color={COLORS.receiver} />
                  </mesh>
                  <Hole x={x} y={y} z={seat} r={1.3} />
                </group>
              )
            }),
          )}
          <Line
            points={[
              [hw + 6, 5, 0.5],
              [hw + 6, -5, 0.5],
            ]}
            color={COLORS.accent}
            lineWidth={2}
          />
          <mesh position={[hw + 6, -6.2, 0.5]} rotation-z={Math.PI}>
            <coneGeometry args={[1.6, 3, 12]} />
            <meshBasicMaterial color={COLORS.accent} />
          </mesh>
        </>
      )}
    </group>
  )
}
