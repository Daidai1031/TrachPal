import { Suspense, useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Html, useProgress } from '@react-three/drei'
import { Scene, INITIAL_CAMERA } from './viewer/Scene'
import { ModelControls } from './ModelControls'
import { useStore } from '../store/configurationStore'
import { connectionOption } from '../data/connectionOptions'
import { TRACH_DISPLAY_DIMENSIONS, TRACH_PRESET_LABEL } from '../data/tubeOptions'
import { COLORS } from './viewer/palette'
import { MousePointerClick } from 'lucide-react'

function Loader() {
  const { progress } = useProgress()
  return (
    <Html center>
      <div className="w-48 text-center text-xs text-muted">
        <div className="mb-2">Loading reference meshes…</div>
        <div className="h-0.5 w-full overflow-hidden rounded bg-line">
          <div className="h-full bg-accent transition-[width]" style={{ width: `${progress}%` }} />
        </div>
      </div>
    </Html>
  )
}

/** A chip that briefly tints when its value changes. */
function Chip({ label, value, tone = 'neutral' }: { label: string; value: string; tone?: 'neutral' | 'warn' }) {
  return (
    <div
      key={value}
      className={`chip-pulse flex items-center gap-1.5 rounded-md border bg-white/90 px-2 py-1 text-[11px] leading-none ${
        tone === 'warn' ? 'border-warn/30' : 'border-line'
      }`}
    >
      <span className="text-subtle">{label}</span>
      <span className={`font-medium ${tone === 'warn' ? 'text-warn-ink' : 'text-ink'}`}>{value}</span>
    </div>
  )
}

function ConfigChips() {
  const c = useStore((s) => s.config)
  const g = c.trainingModule === 'trach_gtube'
  const conn = connectionOption(c.connection)
  return (
    <div className="pointer-events-none absolute left-4 top-4 flex max-w-[60%] flex-wrap gap-1.5">
      <Chip label="Module" value={g ? 'Trach + G-tube' : 'Trach only'} />
      <Chip label="Trach" value={`${TRACH_PRESET_LABEL[c.trachTube.size]} · OD ${TRACH_DISPLAY_DIMENSIONS[c.trachTube.size].odMm} mm`} />
      {g && <Chip label="G-tube" value={`${c.gtube.sizeFr} Fr × ${c.gtube.stomaLengthCm.toFixed(1)} cm`} />}
      <Chip label="Torso" value={`${c.torso.overallScale.toFixed(2)}× · depth ${c.torso.chestDepthScale.toFixed(2)}`} />
      {c.insertInterface === 'panel' ? (
        <Chip label="Panel" value={conn.label.replace(' (experimental)', '')} tone="warn" />
      ) : (
        <Chip label="Insert" value="Direct (V5)" />
      )}
      <Chip
        label="Build"
        value={`${c.fabrication.method === 'fdm' ? 'FDM' : 'Resin'} · ${c.fabrication.scope === 'full' ? (c.fabrication.pieces === 1 ? 'Full torso' : `${c.fabrication.pieces}-piece`) : 'Cropped'}`}
      />
    </div>
  )
}

function Flash() {
  const flash = useStore((s) => s.flash)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    if (!flash) return
    setVisible(true)
    const t = setTimeout(() => setVisible(false), 1800)
    return () => clearTimeout(t)
  }, [flash])
  if (!flash) return null
  return (
    <div
      aria-live="polite"
      className={`pointer-events-none absolute bottom-16 left-1/2 -translate-x-1/2 rounded-md bg-ink px-3 py-1.5 text-xs text-white transition-[opacity,transform] duration-200 ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-0'
      }`}
    >
      {flash.text}
    </div>
  )
}

function PlaceHint() {
  const placeMode = useStore((s) => s.placeMode)
  const stage = useStore((s) => s.stage)
  const site = useStore((s) => s.selectedSite)
  const setPlaceMode = useStore((s) => s.setPlaceMode)
  if (!placeMode || stage !== 3 || !site) return null
  return (
    <div className="absolute left-1/2 top-14 flex -translate-x-1/2 items-center gap-2 rounded-md border border-accent/40 bg-white px-3 py-1.5 text-xs text-ink">
      <MousePointerClick className="size-3.5 text-accent" />
      Click the torso to place the {site === 'trach' ? 'tracheostomy' : 'G-tube'} site. Drag still orbits.
      <button className="ml-1 font-medium text-accent hover:underline" onClick={() => setPlaceMode(false)}>
        Done
      </button>
    </div>
  )
}

export function ModelViewer() {
  const c = useStore((s) => s.config)
  const hasUpload = useStore((s) => s.uploadedGeometry !== null)
  const uploadMissing = c.torso.source === 'upload' && !hasUpload

  return (
    <section className="relative h-full min-h-[420px] w-full overflow-hidden bg-viewer" aria-label="3D model viewer">
      <Canvas
        camera={{ position: INITIAL_CAMERA, fov: 30, near: 0.05, far: 100 }}
        dpr={[1, 2]}
        gl={{ antialias: true }}
        onCreated={({ gl }) => {
          gl.localClippingEnabled = true
        }}
      >
        <color attach="background" args={[COLORS.background]} />
        <Suspense fallback={<Loader />}>
          <Scene />
        </Suspense>
      </Canvas>

      <ConfigChips />
      <Flash />
      <PlaceHint />

      {uploadMissing && (
        <div className="absolute left-4 top-14 rounded-md border border-warn/30 bg-warn-soft px-3 py-1.5 text-xs text-warn-ink">
          Uploaded STL isn’t stored with drafts. Showing the demo torso until you re-select the file.
        </div>
      )}

      <div className="pointer-events-none absolute bottom-4 left-4 max-w-[240px] text-[11px] leading-snug text-subtle">
        Illustrative geometry. Not anatomically accurate and not a medical device.
      </div>
      <div className="pointer-events-none absolute bottom-4 right-4 text-right text-[11px] tabular-nums text-subtle">
        {c.torso.source === 'demo' ? 'torso_basic.stl' : (c.torso.uploadFileName ?? 'Local STL')} · {c.torso.overallScale.toFixed(2)}× · depth{' '}
        {c.torso.chestDepthScale.toFixed(2)} · mm
      </div>

      <ModelControls />
    </section>
  )
}
