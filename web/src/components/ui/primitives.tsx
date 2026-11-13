import { useId, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { InfoTip } from './InfoTip'

type ButtonVariant = 'primary' | 'secondary' | 'ghost'

export function Button({
  variant = 'secondary',
  size = 'md',
  className = '',
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; size?: 'sm' | 'md' }) {
  // Hover lifts 1px with a soft shadow; press settles back with a slight scale. Disabled buttons stay still.
  const base =
    'inline-flex items-center justify-center gap-1.5 rounded-md font-medium transition-[translate,scale,box-shadow,background-color,border-color,color] duration-150 ease-out will-change-transform disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent enabled:active:scale-[0.97] enabled:active:translate-y-0'
  const sizes = size === 'sm' ? 'h-7 px-2.5 text-xs' : 'h-9 px-3.5 text-[13px]'
  const variants: Record<ButtonVariant, string> = {
    primary:
      'bg-accent text-white shadow-[0_1px_2px_rgba(140,21,21,0.25)] enabled:hover:-translate-y-px enabled:hover:bg-accent-strong enabled:hover:shadow-[0_6px_14px_-4px_rgba(179,27,27,0.45)] enabled:active:shadow-[0_1px_2px_rgba(140,21,21,0.25)]',
    secondary:
      'border border-line bg-white text-ink enabled:hover:-translate-y-px enabled:hover:border-line-strong enabled:hover:shadow-[0_6px_14px_-6px_rgba(42,42,42,0.22)] enabled:active:shadow-none',
    ghost: 'text-muted enabled:hover:bg-canvas enabled:hover:text-ink',
  }
  return <button type="button" className={`${base} ${sizes} ${variants[variant]} ${className}`} {...rest} />
}

export function Badge({ tone = 'neutral', children }: { tone?: 'neutral' | 'accent' | 'warn' | 'outline'; children: ReactNode }) {
  const tones = {
    neutral: 'bg-canvas text-muted',
    accent: 'bg-accent-soft text-accent',
    warn: 'bg-warn-soft text-warn-ink',
    outline: 'border border-line text-muted',
  }
  return (
    <span className={`inline-flex h-5 items-center whitespace-nowrap rounded px-1.5 text-[10.5px] font-medium ${tones[tone]}`}>
      {children}
    </span>
  )
}

export function FieldLabel({
  children,
  hint,
  info,
  htmlFor,
}: {
  children: ReactNode
  hint?: ReactNode
  info?: ReactNode
  htmlFor?: string
}) {
  return (
    <div className="mb-1.5 flex items-center justify-between gap-2">
      <span className="flex items-center gap-1">
        <label htmlFor={htmlFor} className="text-xs font-medium text-ink">
          {children}
        </label>
        {info && <InfoTip>{info}</InfoTip>}
      </span>
      {hint && <span className="text-[11px] text-subtle">{hint}</span>}
    </div>
  )
}

export function OptionCard({
  title,
  description,
  selected,
  disabled,
  onSelect,
  aside,
  visual,
  name,
}: {
  title: string
  description?: ReactNode
  selected: boolean
  disabled?: boolean
  onSelect: () => void
  aside?: ReactNode
  visual?: ReactNode
  name: string
}) {
  return (
    <label
      className={`group relative flex gap-3 rounded-lg border p-3 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent ${
        disabled
          ? 'cursor-not-allowed border-line opacity-50'
          : selected
            ? 'cursor-pointer border-accent bg-accent-soft/40 shadow-[inset_0_0_0_1px_#B31B1B]'
            : 'cursor-pointer border-line hover:border-line-strong'
      }`}
    >
      <input type="radio" name={name} className="sr-only" checked={selected} disabled={disabled} onChange={onSelect} />
      {visual && <div className="shrink-0">{visual}</div>}
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <span className="text-[13px] font-medium leading-snug text-ink">{title}</span>
          <span
            className={`mt-0.5 grid size-3.5 shrink-0 place-items-center rounded-full border ${
              selected ? 'border-accent' : 'border-line-strong'
            }`}
          >
            {selected && <span className="size-1.5 rounded-full bg-accent" />}
          </span>
        </div>
        {description && <div className="mt-0.5 text-xs leading-relaxed text-muted">{description}</div>}
        {aside && <div className="mt-2">{aside}</div>}
      </div>
    </label>
  )
}

export function Segmented<T extends string | number>({
  options,
  value,
  onChange,
  label,
  disabled,
}: {
  options: { value: T; label: string; disabled?: boolean }[]
  value: T
  onChange: (v: T) => void
  label: string
  disabled?: boolean
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex rounded-md border border-line bg-canvas p-0.5">
      {options.map((o) => {
        const active = o.value === value
        return (
          <button
            key={String(o.value)}
            type="button"
            role="radio"
            aria-checked={active}
            disabled={disabled || o.disabled}
            onClick={() => onChange(o.value)}
            className={`h-7 flex-1 rounded px-2 text-xs tabular-nums transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
              active ? 'bg-white font-medium text-ink shadow-[0_0_0_1px_#E1DCD5]' : 'text-muted hover:text-ink'
            }`}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

export function SelectField({
  label,
  value,
  options,
  onChange,
  info,
  disabled,
}: {
  label: string
  value: string
  options: { value: string; label: string }[]
  onChange: (v: string) => void
  info?: ReactNode
  disabled?: boolean
}) {
  const id = useId()
  return (
    <div>
      <FieldLabel htmlFor={id} info={info}>
        {label}
      </FieldLabel>
      <div className="relative">
        <select
          id={id}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          className="h-9 w-full appearance-none rounded-md border border-line bg-white pl-3 pr-8 text-[13px] text-ink transition-colors hover:border-line-strong focus:border-accent focus:outline-none disabled:opacity-50"
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <svg className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 text-subtle" viewBox="0 0 16 16" fill="none">
          <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  )
}

export function Toggle({
  label,
  info,
  disabledReason,
  checked,
  onChange,
  disabled,
}: {
  label: string
  info?: ReactNode
  /** Shown under the label while the toggle is disabled. */
  disabledReason?: string
  checked: boolean
  onChange: (v: boolean) => void
  disabled?: boolean
}) {
  return (
    <label className={`flex items-start justify-between gap-4 py-1 ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}>
      <div>
        <div className="flex items-center gap-1">
          <span className={`text-[13px] font-medium ${disabled ? 'text-subtle' : 'text-ink'}`}>{label}</span>
          {info && <InfoTip>{info}</InfoTip>}
        </div>
        {disabled && disabledReason && <div className="mt-0.5 text-xs text-subtle">{disabledReason}</div>}
      </div>
      <span className="relative mt-0.5 inline-flex shrink-0">
        <input
          type="checkbox"
          role="switch"
          className="peer sr-only"
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span className="h-5 w-9 rounded-full bg-line-strong transition-colors peer-disabled:opacity-50 peer-checked:bg-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent" />
        <span className="absolute left-0.5 top-0.5 size-4 rounded-full bg-white transition-transform peer-checked:translate-x-4" />
      </span>
    </label>
  )
}

export function SliderField({
  label,
  value,
  min,
  max,
  step,
  unit,
  onChange,
  hint,
  info,
  format,
}: {
  label: string
  value: number
  min: number
  max: number
  step: number
  unit?: string
  onChange: (v: number) => void
  hint?: ReactNode
  info?: ReactNode
  format?: (v: number) => string
}) {
  const id = useId()
  const pct = ((value - min) / (max - min)) * 100
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <span className="flex items-center gap-1">
          <label htmlFor={id} className="text-xs font-medium text-ink">
            {label}
          </label>
          {info && <InfoTip>{info}</InfoTip>}
        </span>
        <span className="text-xs tabular-nums text-ink">
          {format ? format(value) : value}
          {unit && <span className="ml-0.5 text-subtle">{unit}</span>}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="range w-full"
        style={{ ['--pct' as string]: `${pct}%` }}
      />
      {hint && <div className="mt-1 text-[11px] text-subtle">{hint}</div>}
    </div>
  )
}

/** Stage title; the explanation sits behind an info icon to keep the panel compact. */
export function StageHeading({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <div className="mb-5">
      <div className="text-[11px] font-medium tabular-nums text-accent">{eyebrow}</div>
      <h2 className="mt-1 flex items-center gap-1.5 text-lg font-semibold tracking-[-0.01em] text-ink">
        {title}
        {children && <InfoTip label={`About ${title}`}>{children}</InfoTip>}
      </h2>
    </div>
  )
}

export function Group({
  title,
  children,
  aside,
  info,
}: {
  title: string
  children: ReactNode
  aside?: ReactNode
  info?: ReactNode
}) {
  return (
    <section className="mb-6">
      <div className="mb-2.5 flex items-center justify-between">
        <h3 className="flex items-center gap-1 text-xs font-semibold text-ink">
          {title}
          {info && <InfoTip label={`About ${title}`}>{info}</InfoTip>}
        </h3>
        {aside}
      </div>
      {children}
    </section>
  )
}
