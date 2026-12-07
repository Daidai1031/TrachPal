import { Suspense, useEffect, useMemo, useRef, type ReactNode } from 'react'
import { useLoader } from '@react-three/fiber'
import { CameraControls, ContactShadows, Line } from '@react-three/drei'
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js'
import { Group, Vector3 } from 'three'
import { useStore } from '../../store/configurationStore'
import { MM, SITES, TORSO_FRAME, presetCenterXZ, waistSeamZ } from '../../data/siteGeometry'
import type { SiteId, ViewPreset } from '../../types/configuration'
import { prepareDisplayGeometry } from '../../lib/stl'
import { activeSites } from '../../lib/readiness'
import { NO_PLANES, TorsoPiece, useCropPlanes, usePiecePlanes } from './TorsoModel'
import { fourPieceProfiles, planeSection, profileY, scaleTorsoGeometry, sideSplitY, surfaceSection, type Tuple3 } from '../../lib/seams'
import { SiteAssembly } from './SiteAssembly'
import { MoldTray } from './MoldTray'
import { siteWorldPositions, useEasedPosition, useSitePoses } from './hooks'
import { COLORS, modelUrl } from './palette'

const VIEWS: Record<ViewPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
  iso: { pos: [4.6, 1.5, 8.1], target: [0.45, -0.18, 0] },
  front: { pos: [0, 0.1, 9.4], target: [0, -0.1, 0] },
  side: { pos: [9.4, 0.1, 0], target: [0, -0.1, 0] },
  back: { pos: [0, 0.1, -9.4], target: [0, -0.1, 0] },
}

export const INITIAL_CAMERA = VIEWS.iso.pos

function CameraRig({ scale }: { scale: number }) {
  const ref = useRef<CameraControls>(null)
  const command = useStore((s) => s.camera)

  useEffect(() => {
    const c = ref.current
    if (!c) return
    if (command.type === 'view') {
      const v = VIEWS[command.view]
      const p = v.pos.map((n) => n * scale) as [number, number, number]
      c.setLookAt(...p, ...v.target, true)
    } else if (command.type === 'zoom') {
      c.dolly(command.factor, true)
    } else {
      const t = siteWorldPositions[command.site]
      if (!t) return
      const d = (command.angle === 'oblique' ? 3.1 : command.angle === 'side' ? 4.4 : 3.3) * scale
      const [ox, oy, oz] =
        command.angle === 'oblique' ? [0.85, 0.3, 0.75] : command.angle === 'side' ? [0.82, 0.12, 0.56] : [0.38, 0.16, 1]
      // The side view looks a little below the stoma, where the airway runs.
      const ty = command.angle === 'side' ? t.y - 0.35 * scale : t.y
      c.setLookAt(t.x + d * ox, ty + d * oy, t.z + d * oz, t.x, ty, t.z, true)
    }
  }, [command, scale])

  return (
    <CameraControls
      ref={ref}
      makeDefault
      minDistance={1.2}
      maxDistance={18}
      smoothTime={0.35}
      dollySpeed={0.6}
      minPolarAngle={0.15}
      maxPolarAngle={Math.PI - 0.35}
    />
  )
}

type PieceId = 'lower' | 'upper' | 'upperFront' | 'upperBack' | 'lowerFront' | 'lowerBack'

function SeamLine({ points, emphasized }: { points: Tuple3[]; emphasized: boolean }) {
  if (points.length < 2) return null
  return (
    <Line
      points={points}
      segments
      color={COLORS.accent}
      lineWidth={emphasized ? 3.2 : 1.8}
      transparent
      opacity={emphasized ? 1 : 0.75}
      depthTest
    />
  )
}

function ModelRoot() {
  const config = useStore((s) => s.config)
  const stage = useStore((s) => s.stage)
  const focusPart = useStore((s) => s.focusPart)
  const selectedSite = useStore((s) => s.selectedSite)
  const layers = useStore((s) => s.layers)
  const xray = useStore((s) => s.xray)
  const explode = useStore((s) => s.explode)
  const placeMode = useStore((s) => s.placeMode)
  const uploaded = useStore((s) => s.uploadedGeometry)
  const setSelectedSite = useStore((s) => s.setSelectedSite)
  const setSiteOffset = useStore((s) => s.setSiteOffset)

  const [demoRaw, trachPanel, gtubePanel] = useLoader(STLLoader, [
    modelUrl('torso_basic.stl'),
    modelUrl('trach_panel_v1_2.stl'),
    modelUrl('gtube_panel_v1_2.stl'),
  ])
  const demo = useMemo(() => prepareDisplayGeometry(demoRaw.clone()), [demoRaw])
  const panels = useMemo(() => {
    trachPanel.computeVertexNormals()
    gtubePanel.computeVertexNormals()
    return { trach: trachPanel, gtube: gtubePanel }
  }, [trachPanel, gtubePanel])

  const isDemo = !(config.torso.source === 'upload' && uploaded)
  const source = isDemo ? demo : uploaded!
  const { overallScale, chestDepthScale } = config.torso
  // Torso V4 stage 1: X = overall, Y = overall × chest depth, Z = overall, about the bottom centre.
  const torso = useMemo(
    () => scaleTorsoGeometry(source, [overallScale, overallScale * chestDepthScale, overallScale]),
    [source, overallScale, chestDepthScale],
  )
  useEffect(() => () => torso.dispose(), [torso])

  const iface = config.insertInterface
  const poses = useSitePoses(torso, config.placement, config.torso, iface, isDemo)

  const s = MM
  const centerZ = TORSO_FRAME.bottomZ + (TORSO_FRAME.centerZ - TORSO_FRAME.bottomZ) * overallScale
  const sites = activeSites(config)
  const fab = config.fabrication
  const cropped = fab.scope === 'cropped'
  // Three-piece splits the upper torso front/back; four-piece splits the lower torso the same way.
  const one = !cropped && fab.pieces === 1
  const three = !cropped && fab.pieces >= 3
  const four = !cropped && fab.pieces === 4
  const connectionFocus = stage === 4 && focusPart === 'connection' && iface === 'panel'
  const seamFocus = stage === 4 && focusPart === 'seams'
  const airwayFocus = focusPart === 'airway' && config.airway.enabled && sites.includes('trach')
  const exploded = explode || connectionFocus
  const lift = !cropped && !one && explode ? 40 : 0
  const spread = three && explode ? 34 : 0
  const upperRef = useEasedPosition<Group>(0, 0, lift)
  const frontRef = useEasedPosition<Group>(0, -spread, lift)
  const backRef = useEasedPosition<Group>(0, spread, lift)
  const lowerFrontRef = useEasedPosition<Group>(0, four ? -spread : 0, 0)
  const lowerBackRef = useEasedPosition<Group>(0, four ? spread : 0, 0)

  const waistZ = waistSeamZ(config)
  const sideY = useMemo(() => sideSplitY(torso, waistZ, config.seam.sideSplitRatio), [torso, waistZ, config.seam.sideSplitRatio])
  const piecePlanes = usePiecePlanes(waistZ, sideY)
  const waistLine = useMemo(() => (cropped || one ? [] : planeSection(torso, 2, waistZ)), [torso, waistZ, cropped, one])
  // Four-piece: contour-balanced side seams from the packaging GHX instead of the flat three-piece plane.
  const trachSurface = poses.trach.surface ?? poses.trach.panelFront
  const profiles = useMemo(
    () => (four ? fourPieceProfiles(torso, waistZ, sideY, { y: trachSurface.y, z: trachSurface.z }) : null),
    [four, torso, waistZ, sideY, trachSurface.y, trachSurface.z],
  )
  const cuts = useMemo(
    () =>
      profiles && {
        upperFront: { knots: profiles.upper, keep: 'front' as const },
        upperBack: { knots: profiles.upper, keep: 'back' as const },
        lowerFront: { knots: profiles.lower, keep: 'front' as const },
        lowerBack: { knots: profiles.lower, keep: 'back' as const },
      },
    [profiles],
  )
  const sideLine = useMemo(() => {
    if (!three) return []
    if (!profiles) return planeSection(torso, 1, sideY, (p) => p[2] > waistZ)
    return surfaceSection(torso, (p) => p[1] - profileY(profiles.upper, p[2]), (p) => p[2] > waistZ)
  }, [torso, sideY, waistZ, three, profiles])
  const lowerSideLine = useMemo(
    () => (profiles ? surfaceSection(torso, (p) => p[1] - profileY(profiles.lower, p[2]), (p) => p[2] <= waistZ) : []),
    [torso, waistZ, profiles],
  )
  const sideAt = (z: number) => (profiles ? profileY(z > waistZ ? profiles.upper : profiles.lower, z) : sideY)
  const trachCrop = useCropPlanes(poses.trach.panelFront.x, poses.trach.panelFront.z, poses.trach.panelFront.y, SITES.trach.cropHalf)
  const gtubeCrop = useCropPlanes(poses.gtube.panelFront.x, poses.gtube.panelFront.z, poses.gtube.panelFront.y, SITES.gtube.cropHalf)

  const pickable = stage === 3 && placeMode && selectedSite !== null
  const onPick = (p: Vector3) => {
    if (!selectedSite) return
    const c = presetCenterXZ(selectedSite, config.torso)
    setSiteOffset(selectedSite, p.x - c[0], p.z - c[1])
  }

  const torsoCommon = {
    geometry: torso,
    method: fab.method,
    xray,
    highlighted: focusPart === 'torso' || seamFocus,
    pickable,
    onPick,
  }

  const renderSite = (id: SiteId) => (
    <SiteAssembly
      key={id}
      site={id}
      iface={iface}
      openingMm={id === 'trach' ? config.advanced.trachOpeningMm : config.advanced.gtubeOpeningMm}
      panelGeometry={panels[id]}
      panelFront={poses[id].panelFront}
      method={fab.method}
      connection={config.connection}
      trachSize={config.trachTube.size}
      gtubeFr={config.gtube.sizeFr}
      stomaLengthCm={config.gtube.stomaLengthCm}
      show={layers}
      exploded={exploded}
      showMechanism={iface === 'panel' && (exploded || xray)}
      airway={id === 'trach' ? config.airway : undefined}
      airwayFocus={airwayFocus}
      emphasizeConnection={connectionFocus}
      highlighted={focusPart === id || (stage === 3 && selectedSite === id)}
      selected={selectedSite === id}
      placement={config.placement[id]}
      markerProminent={stage === 3}
      onSelect={() => setSelectedSite(id)}
    />
  )

  const pieceOf = (id: SiteId): PieceId => {
    const p = poses[id].panelFront
    if (!cropped && p.z <= waistZ && four) return p.y < sideAt(p.z) ? 'lowerFront' : 'lowerBack'
    if (cropped || one || p.z <= waistZ) return 'lower'
    if (!three) return 'upper'
    return p.y < sideAt(p.z) ? 'upperFront' : 'upperBack'
  }
  // Explode offset of each piece. Sites stay under one parent and follow their piece's offset, so changing
  // the piece count moves an insert instead of remounting it (and its HTML labels).
  const pieceOffset = (piece: PieceId): Tuple3 => {
    const lower = piece === 'lower' || piece === 'lowerFront' || piece === 'lowerBack'
    const y = piece === 'upperFront' || (four && piece === 'lowerFront') ? -spread : piece === 'upperBack' || (four && piece === 'lowerBack') ? spread : 0
    return [0, y, lower ? 0 : lift]
  }
  // While the airway is in focus, the piece holding the trach site turns semi-transparent.
  const fadedPiece: PieceId | null = airwayFocus ? pieceOf('trach') : null
  const fade = (piece: PieceId) => fadedPiece === piece
  const showLines = layers.torso && !xray

  return (
    <>
      <group position={[0, -centerZ * s, 0]} rotation-x={-Math.PI / 2} scale={s}>
        {/* Lower torso (or the cropped test sections) */}
        <group>
          {layers.torso && one && <TorsoPiece {...torsoCommon} localPlanes={NO_PLANES} faded={fade('lower')} />}
          {layers.torso && !cropped && !one && !four && <TorsoPiece {...torsoCommon} localPlanes={piecePlanes.lower} faded={fade('lower')} />}
          {layers.torso && cropped && (
            <>
              <TorsoPiece {...torsoCommon} localPlanes={trachCrop} faded={airwayFocus} />
              {sites.includes('gtube') && <TorsoPiece {...torsoCommon} localPlanes={gtubeCrop} />}
              <TorsoPiece {...torsoCommon} localPlanes={NO_PLANES} ghost pickable={false} />
            </>
          )}
          {showLines && <SeamLine points={waistLine} emphasized={seamFocus} />}
        </group>

        {/* Four-piece: lower front and lower back shells, split along both sides */}
        {four && (
          <>
            <group ref={lowerFrontRef}>
              {layers.torso && <TorsoPiece {...torsoCommon} localPlanes={piecePlanes.lower} sideCut={cuts?.lowerFront} faded={fade('lowerFront')} />}
              {showLines && <SeamLine points={lowerSideLine} emphasized={seamFocus} />}
            </group>
            <group ref={lowerBackRef}>
              {layers.torso && <TorsoPiece {...torsoCommon} localPlanes={piecePlanes.lower} sideCut={cuts?.lowerBack} faded={fade('lowerBack')} />}
            </group>
          </>
        )}

        {/* Two-piece: one upper shell (none for the one-piece torso) */}
        {!cropped && !one && !three && (
          <group ref={upperRef}>
            {layers.torso && <TorsoPiece {...torsoCommon} localPlanes={piecePlanes.upper} faded={fade('upper')} />}
          </group>
        )}

        {/* Three- and four-piece: upper front and upper back shells, split along both sides */}
        {three && (
          <>
            <group ref={frontRef}>
              {layers.torso && <TorsoPiece
                  {...torsoCommon}
                  localPlanes={cuts ? piecePlanes.upper : piecePlanes.upperFront}
                  sideCut={cuts?.upperFront}
                  faded={fade('upperFront')}
                />}
              {showLines && <SeamLine points={sideLine} emphasized={seamFocus} />}
            </group>
            <group ref={backRef}>
              {layers.torso && <TorsoPiece
                  {...torsoCommon}
                  localPlanes={cuts ? piecePlanes.upper : piecePlanes.upperBack}
                  sideCut={cuts?.upperBack}
                  faded={fade('upperBack')}
                />}
            </group>
          </>
        )}

        {sites.map((id) => (
          <PieceFollower key={id} offset={pieceOffset(pieceOf(id))}>
            {renderSite(id)}
          </PieceFollower>
        ))}

        {fab.includeMolds && layers.molds && (
          <Suspense fallback={null}>
            <MoldTray
              method={fab.method}
              gtube={sites.includes('gtube')}
              trachSize={config.trachTube.size}
              gtubeFr={config.gtube.sizeFr}
              offsetX={Math.max(0, overallScale - 1) * 105}
              highlighted={stage === 4 && (focusPart === 'fabrication' || focusPart === 'molds')}
            />
          </Suspense>
        )}
      </group>

      <ContactShadows
        position={[0, (TORSO_FRAME.bottomZ - centerZ) * s - 0.004, 0]}
        scale={9}
        blur={2.6}
        far={3.5}
        opacity={0.32}
        resolution={512}
        color="#3A2F28"
      />
      <CameraRig scale={overallScale} />
    </>
  )
}

export function Scene() {
  return (
    <>
      <hemisphereLight args={['#ffffff', '#D8D1C7', 1.25]} />
      <directionalLight position={[4, 6, 5]} intensity={1.7} />
      <directionalLight position={[-5, 2.5, -2]} intensity={0.55} />
      <directionalLight position={[0, 3, -6]} intensity={0.45} />
      <ModelRoot />
    </>
  )
}

/** Eases its children to a piece's explode offset. */
function PieceFollower({ offset, children }: { offset: Tuple3; children: ReactNode }) {
  const ref = useEasedPosition<Group>(offset[0], offset[1], offset[2])
  return <group ref={ref}>{children}</group>
}
