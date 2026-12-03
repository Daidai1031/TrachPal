import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Info } from 'lucide-react'

const WIDTH = 264

/**
 * Info icon that reveals supporting text on hover or focus; a click pins it open (for touch).
 * Rendered in a portal so scrolling containers never clip it.
 */
export function InfoTip({ children, label = 'More information' }: { children: ReactNode; label?: string }) {
  const id = useId()
  const btn = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const [pinned, setPinned] = useState(false)
  const [pos, setPos] = useState<{ x: number; y: number; above: boolean } | null>(null)

  const show = () => {
    const r = btn.current?.getBoundingClientRect()
    if (!r) return
    const x = Math.min(Math.max(8, r.left + r.width / 2 - WIDTH / 2), window.innerWidth - WIDTH - 8)
    const above = r.bottom + 180 > window.innerHeight
    setPos({ x, y: above ? r.top - 6 : r.bottom + 6, above })
    setOpen(true)
  }
  const close = () => {
    setOpen(false)
    setPinned(false)
  }

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    const onDown = (e: MouseEvent) => !btn.current?.contains(e.target as Node) && close()
    window.addEventListener('scroll', close, true)
    window.addEventListener('resize', close)
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onDown)
    return () => {
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('resize', close)
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onDown)
    }
  }, [open])

  return (
    <>
      <button
        ref={btn}
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-describedby={open ? id : undefined}
        onMouseEnter={show}
        onMouseLeave={() => !pinned && setOpen(false)}
        onFocus={show}
        onBlur={() => !pinned && setOpen(false)}
        onClick={(e) => {
          // Stops a parent <label> from toggling its input.
          e.preventDefault()
          e.stopPropagation()
          if (pinned) close()
          else {
            show()
            setPinned(true)
          }
        }}
        className={`relative inline-grid size-4 shrink-0 place-items-center rounded-full align-middle font-sans transition-colors before:absolute before:-inset-1.5 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent ${
          open ? 'text-accent' : 'text-subtle hover:text-accent'
        }`}
      >
        <Info className="size-3.5" strokeWidth={2} />
      </button>
      {open &&
        pos &&
        createPortal(
          <div
            id={id}
            role="tooltip"
            style={{ left: pos.x, top: pos.y, width: WIDTH, transform: pos.above ? 'translateY(-100%)' : undefined }}
            className="pointer-events-none fixed z-50 rounded-md border border-line bg-white px-3 py-2 text-left font-sans text-xs font-normal normal-case leading-relaxed tracking-normal text-muted shadow-[0_4px_16px_rgba(42,42,42,0.10)]"
          >
            {children}
          </div>,
          document.body,
        )}
    </>
  )
}
