import { useMemo, useState } from 'react'
import { AlertTriangle, Check, Loader2, Lock, Minus, Plus, Printer as PrinterIcon, X } from 'lucide-react'
import { useStore, type PrintJob } from '../store/configurationStore'
import { PRINTERS, fitsBuildVolume, type Printer } from '../data/printers'
import { displayScale } from '../data/siteGeometry'
import type { PlannedOutput } from '../lib/readiness'
import { Badge, Button, FieldLabel, Group, SelectField } from './ui/primitives'

const STATUS_TEXT: Record<Printer['status'], string> = { idle: 'Idle', busy: 'Busy', offline: 'Offline' }
const STATUS_DOT: Record<Printer['status'], string> = { idle: 'bg-accent', busy: 'bg-warn', offline: 'bg-line-muted' }

function PrinterCard({
  printer,
  selected,
  disabledReason,
  onSelect,
}: {
  printer: Printer
  selected: boolean
  disabledReason: string | null
  onSelect: () => void
}) {
  const disabled = disabledReason !== null
  return (
    <label
      className={`relative flex gap-3 rounded-lg border p-3 transition-[border-color,box-shadow] duration-150 ease-out has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent ${
        disabled
          ? 'cursor-not-allowed border-line bg-canvas/50'
          : selected
            ? 'cursor-pointer border-accent bg-accent-soft/40 shadow-[inset_0_0_0_1px_#B31B1B]'
            : 'cursor-pointer border-line hover:border-line-strong hover:shadow-[0_6px_14px_-8px_rgba(42,42,42,0.25)]'
      }`}
    >
      <input type="radio" name="printer" className="sr-only" checked={selected} disabled={disabled} onChange={onSelect} />
      <PrinterIcon className={`mt-0.5 size-4 shrink-0 ${selected ? 'text-accent' : 'text-subtle'}`} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className={`truncate text-[13px] font-medium ${disabled ? 'text-subtle' : 'text-ink'}`}>{printer.name}</span>
          <span className="flex shrink-0 items-center gap-1.5 text-[11px] text-muted">
            <span className={`size-1.5 rounded-full ${STATUS_DOT[printer.status]}`} />
            {STATUS_TEXT[printer.status]}
            {printer.status === 'busy' && ` · ${printer.queue} in queue`}
          </span>
        </div>
        <div className="mt-0.5 flex items-center gap-1.5 text-[11px] tabular-nums text-subtle">
          <span className="font-medium uppercase">{printer.technology === 'fdm' ? 'FDM' : 'Resin'}</span>·<span>{printer.location}</span>·
          <span>{printer.buildVolumeMm.join(' × ')} mm</span>
        </div>
        {disabledReason && <div className="mt-1 text-[11px] text-muted">{disabledReason}</div>}
      </div>
    </label>
  )
}

const JOB_STEPS: { id: PrintJob['status']; label: string }[] = [
  { id: 'preparing', label: 'Preparing files' },
  { id: 'queued', label: 'Queued' },
  { id: 'printing', label: 'Printing' },
]

function JobCard({ job }: { job: PrintJob }) {
  const cancel = useStore((s) => s.cancelPrintJob)
  const cancelled = job.status === 'cancelled'
  const idx = JOB_STEPS.findIndex((s) => s.id === job.status)
  return (
    <li className="rounded-lg border border-line p-3">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[13px] font-medium text-ink">
            <span className="font-mono text-[12px]">{job.id}</span>
            {cancelled ? <Badge>Cancelled</Badge> : <Badge tone="warn">Simulated</Badge>}
          </div>
          <div className="mt-0.5 truncate text-[11px] text-subtle">
            {job.printerName} · {job.material} · {job.parts.length} parts × {job.copies}
          </div>
        </div>
        {!cancelled && (
          <Button size="sm" variant="ghost" onClick={() => cancel(job.id)} aria-label={`Cancel job ${job.id}`}>
            <X className="size-3.5" />
            Cancel
          </Button>
        )}
      </div>
      {!cancelled && (
        <ol className="mt-3 grid grid-cols-3 gap-1.5">
          {JOB_STEPS.map((s, i) => {
            const done = i < idx
            const current = i === idx
            return (
              <li key={s.id}>
                <div className={`h-1 rounded-full ${done || current ? 'bg-accent' : 'bg-line'} ${current ? 'animate-pulse' : ''}`} />
                <div className={`mt-1.5 flex items-center gap-1 text-[11px] ${current ? 'font-medium text-ink' : 'text-subtle'}`}>
                  {current && s.id === 'preparing' && <Loader2 className="size-3 animate-spin" />}
                  {done && <Check className="size-3 text-accent" />}
                  {s.label}
                  {current && s.id === 'queued' && job.queuePosition > 1 && ` · #${job.queuePosition}`}
                </div>
              </li>
            )
          })}
        </ol>
      )}
    </li>
  )
}

export function PrintDispatch({ outputs, ready }: { outputs: PlannedOutput[]; ready: boolean }) {
  const config = useStore((s) => s.config)
  const jobs = useStore((s) => s.printJobs)
  const sendToPrinter = useStore((s) => s.sendToPrinter)
  const setStage = useStore((s) => s.setStage)
  const method = config.fabrication.method
  const scale = displayScale(config.torso.ageRange, config.torso.customScale)

  const parts = useMemo(() => outputs.filter((o) => o.kind === 'stl'), [outputs])

  const reasonFor = (p: Printer) =>
    p.status === 'offline'
      ? 'Offline'
      : p.technology !== method
        ? `${p.technology === 'fdm' ? 'FDM' : 'Resin'} printer · kit is set to ${method === 'fdm' ? 'FDM' : 'resin'}`
        : null

  const [printerId, setPrinterId] = useState<string | null>(null)
  const [materialChoice, setMaterial] = useState('')
  const [copies, setCopies] = useState(1)
  const [excluded, setExcluded] = useState<Set<string>>(new Set())
  const [confirming, setConfirming] = useState(false)

  // Fall back to the first available printer when the choice becomes invalid (e.g. FDM ↔ resin switch).
  const chosen = PRINTERS.find((p) => p.id === printerId)
  const printer = chosen && reasonFor(chosen) === null ? chosen : (PRINTERS.find((p) => reasonFor(p) === null) ?? null)
  const material = printer?.materials.includes(materialChoice) ? materialChoice : (printer?.materials[0] ?? '')

  const fit = (p: PlannedOutput) =>
    !printer || !p.approxSizeMm || fitsBuildVolume(p.approxSizeMm.map((v) => v * scale) as [number, number, number], printer.buildVolumeMm)
  const selectedParts = parts.filter((p) => !excluded.has(p.file))
  const oversized = selectedParts.filter((p) => !fit(p))

  const blockers: string[] = []
  if (!ready) blockers.push('Confirm clinical placement for every active site first.')
  if (!printer) blockers.push('Choose an available printer.')
  if (selectedParts.length === 0) blockers.push('Select at least one part.')
  if (oversized.length) blockers.push(`${oversized.length} selected part${oversized.length > 1 ? 's exceed' : ' exceeds'} the build volume.`)

  const toggle = (file: string) =>
    setExcluded((prev) => {
      const next = new Set(prev)
      if (next.has(file)) next.delete(file)
      else next.add(file)
      return next
    })

  const send = () => {
    if (!printer) return
    sendToPrinter(
      { printerId: printer.id, printerName: `${printer.name} (${printer.location})`, material, copies, parts: selectedParts.map((p) => p.file) },
      printer.status === 'busy' ? printer.queue : 0,
    )
    setConfirming(false)
  }

  return (
    <Group
      title="Send to printer"
      info="Simulated. No printer is contacted and no file is transmitted. In the full workflow, STL files would be generated from Grasshopper and sliced before a job is queued."
      aside={<Badge tone="warn">Simulated</Badge>}
    >
      <div className="space-y-4">
        <div>
          <FieldLabel info="Demo printer fleet. Status and queue lengths are placeholders.">Printer</FieldLabel>
          <div className="space-y-2" role="radiogroup" aria-label="Printer">
            {PRINTERS.map((p) => (
              <PrinterCard
                key={p.id}
                printer={p}
                selected={p.id === printer?.id}
                disabledReason={reasonFor(p)}
                onSelect={() => {
                  setPrinterId(p.id)
                  setConfirming(false)
                }}
              />
            ))}
          </div>
        </div>

        {printer && (
          <SelectField
            label="Material"
            value={material}
            options={printer.materials.map((m) => ({ value: m, label: m }))}
            onChange={setMaterial}
          />
        )}

        <div>
          <FieldLabel
            hint={`${selectedParts.length} of ${parts.length}`}
            info="Fit is checked against approximate part sizes at the current display scale. Real dimensions come from the generated STL."
          >
            Parts
          </FieldLabel>
          <ul className="divide-y divide-line rounded-lg border border-line">
            {parts.map((p) => {
              const ok = fit(p)
              const checked = !excluded.has(p.file)
              return (
                <li key={p.file}>
                  <label className="flex cursor-pointer items-center gap-2.5 px-3 py-2 hover:bg-canvas/60">
                    <input
                      type="checkbox"
                      className="size-3.5 accent-[#B31B1B]"
                      checked={checked}
                      onChange={() => toggle(p.file)}
                    />
                    <span className={`min-w-0 flex-1 truncate text-xs ${checked ? 'text-ink' : 'text-subtle'}`}>{p.description}</span>
                    {ok ? (
                      <span className="text-[11px] text-subtle">Fits</span>
                    ) : (
                      <span className="flex items-center gap-1 text-[11px] font-medium text-warn-ink">
                        <AlertTriangle className="size-3 text-warn" />
                        Too large
                      </span>
                    )}
                  </label>
                </li>
              )
            })}
          </ul>
          {oversized.some((p) => p.file.endsWith('_torso.stl')) && (
            <div className="mt-1.5 text-[11px] text-warn-ink">Enable “Split torso” in Stage 04 so the torso fits this printer.</div>
          )}
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-ink">Copies</span>
          <div className="flex items-center rounded-md border border-line">
            <button
              type="button"
              aria-label="Fewer copies"
              disabled={copies <= 1}
              onClick={() => setCopies((c) => c - 1)}
              className="grid size-8 place-items-center text-muted transition-[scale,color] duration-150 ease-out hover:text-ink active:scale-[0.94] disabled:opacity-40"
            >
              <Minus className="size-3.5" />
            </button>
            <span className="w-8 text-center text-[13px] tabular-nums text-ink">{copies}</span>
            <button
              type="button"
              aria-label="More copies"
              disabled={copies >= 5}
              onClick={() => setCopies((c) => c + 1)}
              className="grid size-8 place-items-center text-muted transition-[scale,color] duration-150 ease-out hover:text-ink active:scale-[0.94] disabled:opacity-40"
            >
              <Plus className="size-3.5" />
            </button>
          </div>
        </div>

        {confirming && printer ? (
          <div className="rounded-lg border border-accent/30 bg-accent-soft p-3">
            <div className="text-[13px] font-medium text-ink">
              Send {selectedParts.length} parts × {copies} to {printer.name}?
            </div>
            <div className="mt-0.5 text-xs text-muted">
              {printer.location} · {material}
              {printer.status === 'busy' && ` · ${printer.queue} jobs ahead`}
            </div>
            <div className="mt-3 flex gap-2">
              <Button className="flex-1" onClick={() => setConfirming(false)}>
                Back
              </Button>
              <Button variant="primary" className="flex-1" onClick={send}>
                Confirm &amp; send
              </Button>
            </div>
          </div>
        ) : (
          <div>
            <Button variant="primary" className="w-full" disabled={blockers.length > 0} onClick={() => setConfirming(true)}>
              <PrinterIcon className="size-3.5" />
              Send to printer
            </Button>
            {blockers.length > 0 && (
              <ul className="mt-2 space-y-1">
                {blockers.map((b) => (
                  <li key={b} className="flex items-start gap-1.5 text-[11px] text-muted">
                    <Lock className="mt-px size-3 shrink-0 text-subtle" />
                    {b}
                  </li>
                ))}
              </ul>
            )}
            {!ready && (
              <button type="button" onClick={() => setStage(3)} className="mt-1.5 text-[11px] font-medium text-accent hover:underline">
                Go to placement review
              </button>
            )}
          </div>
        )}

        {jobs.length > 0 && (
          <div>
            <FieldLabel>Print jobs</FieldLabel>
            <ul className="space-y-2">
              {jobs.map((j) => (
                <JobCard key={j.id} job={j} />
              ))}
            </ul>
          </div>
        )}
      </div>
    </Group>
  )
}
