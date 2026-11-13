import { Suspense, useEffect, useMemo, useRef } from 'react'
import { useLoader } from '@react-three/fiber'
import { CameraControls, ContactShadows } from '@react-three/drei'
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js'
import { Group, Vector3 } from 'three'
import { useStore } from '../../store/configurationStore'
import { MM, SITES, TORSO_FRAME, displayScale } from '../../data/siteGeometry'
import type { SiteId, ViewPreset } from '../../types/configuration'
import { prepareDisplayGeometry } from '../../lib/stl'
import { activeSites } from '../../lib/readiness'
import { NO_PLANES, TorsoPiece, useCropPlanes, useSplitPlanes } from './TorsoModel'
import { SiteAssembly } from './SiteAssembly'
import { MoldTray } from './MoldTray'
import { siteWorldPositions, useEasedPosition, useSitePoses } from './hooks'
import { modelUrl } from './palette'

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
      const d = (command.angle === 'oblique' ? 3.1 : 3.3) * scale
      const [ox, oy, oz] = command.angle === 'oblique' ? [0.85, 0.3, 0.75] : [0.38, 0.16, 1]
      c.setLookAt(t.x + d * ox, t.y + d * oy, t.z + d * oz, t.x, t.y, t.z, true)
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
  const torso = isDemo ? demo : uploaded!
  const poses = useSitePoses(torso, config.placement, isDemo)

  const scale = displayScale(config.torso.ageRange, config.torso.customScale)
  const s = MM * scale
  const sites = activeSites(config)
  const fab = config.fabrication
  const cropped = fab.scope === 'cropped'
  const split = !cropped && fab.splitTorso
  const connectionFocus = stage === 4 && focusPart === 'connection'
  const exploded = explode || connectionFocus
  const gap = split ? (explode ? 40 : 3) : 0
  const upperRef = useEasedPosition<Group>(0, 0, gap)

  const splitPlanes = useSplitPlanes(TORSO_FRAME.splitZ)
  const trachCrop = useCropPlanes(poses.trach.panelFront.x, poses.trach.panelFront.z, poses.trach.panelFront.y, SITES.trach.cropHalf)
  const gtubeCrop = useCropPlanes(poses.gtube.panelFront.x, poses.gtube.panelFront.z, poses.gtube.panelFront.y, SITES.gtube.cropHalf)

  const pickable = stage === 3 && placeMode && selectedSite !== null
  const onPick = (p: Vector3) => {
    if (!selectedSite) return
    const c = SITES[selectedSite].panelCenterXZ
    setSiteOffset(selectedSite, p.x - c[0], p.z - c[1])
  }

  const torsoCommon = {
    geometry: torso,
    method: fab.method,
    xray,
    highlighted: focusPart === 'torso',
    pickable,
    onPick,
  }

  const renderSite = (id: SiteId) => (
    <SiteAssembly
      key={id}
      site={id}
      panelGeometry={panels[id]}
      panelFront={poses[id].panelFront}
      method={fab.method}
      connection={config.connection}
      moduleSize={[config.advanced.moduleWidth, config.advanced.moduleHeight]}
      insertDepth={config.advanced.insertDepth}
      trachSize={config.trachTube.size}
      gtubeFr={config.gtube.sizeFr}
      stomaLengthCm={config.gtube.stomaLengthCm}
      show={layers}
      exploded={exploded}
      showMechanism={exploded || xray}
      emphasizeConnection={connectionFocus}
      highlighted={focusPart === id || (stage === 3 && selectedSite === id)}
      selected={selectedSite === id}
      placement={config.placement[id]}
      markerProminent={stage === 3}
      onSelect={() => setSelectedSite(id)}
    />
  )

  const inUpper = (id: SiteId) => split && poses[id].panelFront.z > TORSO_FRAME.splitZ

  return (
    <>
      <group position={[0, -TORSO_FRAME.centerZ * s, 0]} rotation-x={-Math.PI / 2} scale={s}>
        {/* Lower (or only) section */}
        <group>
          {layers.torso && !cropped && (
            <TorsoPiece {...torsoCommon} localPlanes={split ? splitPlanes.lower : NO_PLANES} />
          )}
          {layers.torso && cropped && (
            <>
              <TorsoPiece {...torsoCommon} localPlanes={trachCrop} />
              {sites.includes('gtube') && <TorsoPiece {...torsoCommon} localPlanes={gtubeCrop} />}
              <TorsoPiece {...torsoCommon} localPlanes={NO_PLANES} ghost pickable={false} />
            </>
          )}
          {sites.filter((id) => !inUpper(id)).map(renderSite)}
        </group>

        {/* Upper section, offset when the torso is split */}
        <group ref={upperRef}>
          {layers.torso && split && <TorsoPiece {...torsoCommon} localPlanes={splitPlanes.upper} />}
          {sites.filter(inUpper).map(renderSite)}
        </group>

        {fab.includeMolds && layers.molds && (
          <Suspense fallback={null}>
            <MoldTray
              method={fab.method}
              gtube={sites.includes('gtube')}
              highlighted={stage === 4 && (focusPart === 'fabrication' || focusPart === 'molds')}
            />
          </Suspense>
        )}
      </group>

      <ContactShadows
        position={[0, (TORSO_FRAME.bottomZ - TORSO_FRAME.centerZ) * s - 0.004, 0]}
        scale={9}
        blur={2.6}
        far={3.5}
        opacity={0.32}
        resolution={512}
        color="#3A2F28"
      />
      <CameraRig scale={scale} />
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
