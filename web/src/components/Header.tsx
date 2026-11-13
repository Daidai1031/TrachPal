import { useEffect, useRef, useState } from 'react'
import { ArrowRight, MoreHorizontal, Pencil } from 'lucide-react'
import { useStore } from '../store/configurationStore'
import { Badge, Button } from './ui/primitives'

function Logo() {
  return (
    <svg viewBox="0 0 32 32" className="size-7" aria-hidden>
      <rect x="2" y="2" width="28" height="28" rx="7" fill="#B31B1B" />
      <rect x="9.5" y="9.5" width="13" height="13" rx="3" fill="none" stroke="#fff" strokeWidth="1.8" />
      <circle cx="16" cy="16" r="2.6" fill="#fff" />
    </svg>
  )
}

function SaveStatus() {
  const savedAt = useStore((s) => s.draftSavedAt)
  const dirty = useStore((s) => s.dirty)
  if (!savedAt) return <span className="text-xs text-subtle">Not saved</span>
  const time = new Date(savedAt).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
  return <span className="text-xs tabular-nums text-subtle">{dirty ? `Unsaved changes · last saved ${time}` : `Saved ${time}`}</span>
}

function MoreMenu() {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const restoreDraft = useStore((s) => s.restoreDraft)
  const resetToDefaults = useStore((s) => s.resetToDefaults)
  const savedAt = useStore((s) => s.draftSavedAt)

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

  const item = 'flex w-full rounded-md px-2.5 py-1.5 text-left text-xs text-ink hover:bg-canvas disabled:opacity-40 disabled:hover:bg-transparent'
  return (
    <div ref={ref} className="relative">
      <Button variant="ghost" aria-label="More actions" aria-expanded={open} className="w-9 px-0" onClick={() => setOpen((v) => !v)}>
        <MoreHorizontal className="size-4" />
      </Button>
      {open && (
        <div className="absolute right-0 top-11 z-30 w-56 rounded-lg border border-line bg-white p-1.5 shadow-[0_4px_16px_rgba(42,42,42,0.08)]">
          <button
            className={item}
            disabled={!savedAt}
            onClick={() => {
              restoreDraft()
              setOpen(false)
            }}
          >
            Restore saved draft
          </button>
          <button
            className={item}
            onClick={() => {
              resetToDefaults()
              setOpen(false)
            }}
          >
            Reset to demo defaults
          </button>
        </div>
      )}
    </div>
  )
}

export function Header() {
  const name = useStore((s) => s.config.projectName)
  const setProjectName = useStore((s) => s.setProjectName)
  const saveDraft = useStore((s) => s.saveDraft)
  const setStage = useStore((s) => s.setStage)
  const stage = useStore((s) => s.stage)

  return (
    <header className="flex h-16 shrink-0 items-center gap-4 border-b border-line bg-white px-4 md:px-5">
      <div className="flex items-center gap-2.5">
        <Logo />
        <div className="leading-tight">
          <div className="font-display text-[15px] font-bold text-ink">TrachPal</div>
          <div className="text-[11px] text-subtle">Kit configurator</div>
        </div>
      </div>

      <div className="mx-1 hidden h-7 w-px bg-line sm:block" />

      <div className="group relative hidden min-w-0 items-center sm:flex">
        <input
          aria-label="Configuration name"
          value={name}
          onChange={(e) => setProjectName(e.target.value)}
          maxLength={80}
          className="h-8 w-[min(320px,32vw)] truncate rounded-md border border-transparent bg-transparent px-2 pr-7 text-[13px] font-medium text-ink transition-colors hover:border-line focus:border-accent focus:outline-none"
        />
        <Pencil className="pointer-events-none absolute right-2 size-3 text-subtle opacity-0 transition-opacity group-hover:opacity-100" />
      </div>
      <span className="hidden lg:inline-flex">
        <Badge tone="warn">Research prototype</Badge>
      </span>

      <div className="ml-auto flex items-center gap-2">
        <span className="hidden xl:inline">
          <SaveStatus />
        </span>
        <Button onClick={saveDraft}>Save draft</Button>
        <MoreMenu />
        <Button variant="primary" onClick={() => setStage(5)} disabled={stage === 5}>
          Review &amp; print
          <ArrowRight className="size-3.5" />
        </Button>
      </div>
    </header>
  )
}
