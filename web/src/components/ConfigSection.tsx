import type { ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'

/** Expandable configuration category, in the style of product configurators. */
export function ConfigSection({
  index,
  title,
  summary,
  open,
  onToggle,
  disabled,
  badge,
  children,
}: {
  index: string
  title: string
  summary: ReactNode
  open: boolean
  onToggle: () => void
  disabled?: boolean
  badge?: ReactNode
  children: ReactNode
}) {
  return (
    <div
      className={`rounded-lg border bg-white transition-colors ${open ? 'border-line-strong' : 'border-line'} ${
        disabled ? 'bg-canvas/60' : ''
      }`}
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className="flex w-full items-center gap-3 px-3.5 py-3 text-left"
      >
        <span
          className={`grid size-6 shrink-0 place-items-center rounded text-[11px] font-semibold tabular-nums ${
            open ? 'bg-accent text-white' : 'bg-canvas text-muted'
          }`}
        >
          {index}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className={`font-display text-[13px] font-semibold ${disabled ? 'text-muted' : 'text-ink'}`}>{title}</span>
            {badge}
          </span>
          <span className="block truncate text-xs text-muted">{summary}</span>
        </span>
        <ChevronDown className={`size-4 shrink-0 text-subtle transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>
      <div className={`grid transition-[grid-template-rows] duration-200 ease-out ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
        <div className="overflow-hidden">
          <div className="space-y-4 border-t border-line px-3.5 pb-4 pt-3.5">{children}</div>
        </div>
      </div>
    </div>
  )
}
