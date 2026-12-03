import { useRef, useState } from 'react'
import { FileUp, Loader2 } from 'lucide-react'
import { parseLocalStl } from '../lib/stl'
import { useStore } from '../store/configurationStore'

/** Reads an STL in the browser. The file is never sent anywhere. */
export function TorsoUpload() {
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)
  const [drag, setDrag] = useState(false)
  const setUploadedTorso = useStore((s) => s.setUploadedTorso)
  const fileName = useStore((s) => s.config.torso.uploadFileName)
  const loaded = useStore((s) => s.uploadedGeometry !== null)

  const handle = async (file: File | undefined) => {
    if (!file) return
    setBusy(true)
    setError(null)
    try {
      const r = await parseLocalStl(file)
      setUploadedTorso(r.geometry, file.name)
      setInfo(
        `${r.triangles.toLocaleString()} triangles · original ${r.originalSize.map((n) => n.toFixed(0)).join(' × ')} units, fitted to 316 mm height`,
      )
    } catch (e) {
      setError(e instanceof Error ? e.message : 'The file could not be read.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => input.current?.click()}
        onDragOver={(e) => (e.preventDefault(), setDrag(true))}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDrag(false)
          handle(e.dataTransfer.files[0])
        }}
        className={`flex w-full flex-col items-center gap-1.5 rounded-lg border border-dashed px-4 py-5 text-center transition-colors ${
          drag ? 'border-accent bg-accent-soft/50' : 'border-line-strong hover:border-accent hover:bg-canvas'
        }`}
      >
        {busy ? <Loader2 className="size-4 animate-spin text-accent" /> : <FileUp className="size-4 text-muted" />}
        <span className="text-[13px] font-medium text-ink">
          {loaded && fileName ? `Replace ${fileName}` : 'Choose or drop an STL file'}
        </span>
        <span className="text-[11px] text-subtle">Processed locally, never uploaded</span>
      </button>
      <input
        ref={input}
        type="file"
        accept=".stl,model/stl"
        className="hidden"
        onChange={(e) => {
          handle(e.target.files?.[0])
          e.target.value = ''
        }}
      />
      {info && loaded && <div className="mt-2 text-[11px] text-muted">{info}</div>}
      {error && <div className="mt-2 text-xs text-warn-ink">{error}</div>}
    </div>
  )
}
