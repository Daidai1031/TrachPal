import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Layers as LayersIcon, RotateCcw, ScanEye, SeparatorHorizontal, ZoomIn, ZoomOut } from 'lucide-react'
import { useStore } from '../store/configurationStore'
import type { Layers, ViewPreset } from '../types/configuration'

function IconButton({
  label,
  active,
  onClick,
  children,
}: {
  label: string
  active?: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active}
      title={label}
      onClick={onClick}
      className={`grid size-8 place-items-center rounded-md transition-[scale,background-color,color] duration-150 ease-out active:scale-[0.94] ${
        active ? 'bg-accent-soft text-accent' : 'text-muted hover:bg-canvas hover:text-ink'
      }`}
    >
      {children}
    </button>
  )
}

const LAYER_LABELS: { key: keyof Layers; label: string }[] = [
  { key: 'torso', label: 'Torso' },
  { key: 'panels', label: 'Panels (legacy)' },
  { key: 'inserts', label: 'Silicone inserts' },
  { key: 'devices', label: 'Tubes (illustrative)' },
  { key: 'airway', label: 'Clear hose (airway)' },
  { key: 'molds', label: 'Mold tray' },
  { key: 'markers', label: 'Site markers' },
]

function LayersMenu() {
  const [open, setOpen] = useState(false)
  const layers = useStore((s) => s.layers)
  const toggle = useStore((s) => s.toggleLayer)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', esc)
    }
  }, [open])

  return (
    <div ref={ref} className="relative">
      <IconButton label="Visibility" active={open} onClick={() => setOpen((v) => !v)}>
        <LayersIcon className="size-4" />
      </IconButton>
      {open && (
        <div className="absolute bottom-10 right-0 w-52 rounded-lg border border-line bg-white p-1.5 shadow-[0_4px_16px_rgba(42,42,42,0.08)]">
          <div className="px-2 pb-1 pt-1 text-[11px] font-medium text-subtle">Show in viewer</div>
          {LAYER_LABELS.map(({ key, label }) => (
            <label
              key={key}
              className="flex cursor-pointer items-center justify-between rounded-md px-2 py-1.5 text-xs text-ink hover:bg-canvas"
            >
              {label}
              <input
                type="checkbox"
                className="size-3.5 accent-[#B31B1B]"
                checked={layers[key]}
                onChange={() => toggle(key)}
              />
            </label>
          ))}
        </div>
      )}
    </div>
  )
}

const VIEWS: { id: ViewPreset; label: string }[] = [
  { id: 'front', label: 'Front' },
  { id: 'side', label: 'Side' },
  { id: 'back', label: 'Back' },
]

export function ModelControls() {
  const requestView = useStore((s) => s.requestView)
  const zoom = useStore((s) => s.zoom)
  const xray = useStore((s) => s.xray)
  const setXray = useStore((s) => s.setXray)
  const explode = useStore((s) => s.explode)
  const setExplode = useStore((s) => s.setExplode)
  const [view, setView] = useState<ViewPreset>('iso')

  const go = (v: ViewPreset) => {
    setView(v)
    requestView(v)
  }

  return (
    <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-lg border border-line bg-white/95 p-1">
      <div className="flex rounded-md bg-canvas p-0.5" role="group" aria-label="Camera view">
        {VIEWS.map((v) => (
          <button
            key={v.id}
            type="button"
            onClick={() => go(v.id)}
            className={`h-7 rounded px-2.5 text-xs transition-colors ${
              view === v.id ? 'bg-white font-medium text-ink shadow-[0_0_0_1px_#E1DCD5]' : 'text-muted hover:text-ink'
            }`}
          >
            {v.label}
          </button>
        ))}
      </div>
      <div className="mx-1 h-5 w-px bg-line" />
      <IconButton label="Zoom in" onClick={() => zoom(1.2)}>
        <ZoomIn className="size-4" />
      </IconButton>
      <IconButton label="Zoom out" onClick={() => zoom(-1.2)}>
        <ZoomOut className="size-4" />
      </IconButton>
      <IconButton label="Reset camera" onClick={() => go('iso')}>
        <RotateCcw className="size-4" />
      </IconButton>
      <div className="mx-1 h-5 w-px bg-line" />
      <IconButton label="Explode parts" active={explode} onClick={() => setExplode(!explode)}>
        <SeparatorHorizontal className="size-4" />
      </IconButton>
      <IconButton label="X-ray torso" active={xray} onClick={() => setXray(!xray)}>
        <ScanEye className="size-4" />
      </IconButton>
      <LayersMenu />
    </div>
  )
}
