import { useEffect, useState } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Check, Crosshair, RotateCcw, ShieldCheck } from 'lucide-react'
import { useStore } from '../store/configurationStore'
import { SITES } from '../data/siteGeometry'
import type { ReviewStatus, SiteId } from '../types/configuration'
import { activeSites } from '../lib/readiness'
import { Badge, Button, Group, Segmented, SliderField, StageHeading } from '../components/ui/primitives'
import { InfoTip } from '../components/ui/InfoTip'
import { STATUS_COLOR } from '../components/viewer/palette'

export const STATUS_LABEL: Record<ReviewStatus, string> = {
  not_reviewed: 'Not reviewed',
  pending: 'Pending clinical review',
  confirmed_demo: 'Confirmed by clinician (demo)',
}

export function StatusPill({ status }: { status: ReviewStatus }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-muted">
      <span className="size-1.5 rounded-full" style={{ background: STATUS_COLOR[status] }} />
      {STATUS_LABEL[status]}
    </span>
  )
}

function SiteCard({ site, selected, disabled }: { site: SiteId; selected: boolean; disabled: boolean }) {
  const p = useStore((s) => s.config.placement[site])
  const select = useStore((s) => s.setSelectedSite)
  const focusSite = useStore((s) => s.focusSite)
  const g = SITES[site]
  const moved = p.offsetX !== 0 || p.offsetZ !== 0
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => {
        select(site)
        focusSite(site)
      }}
      className={`w-full rounded-lg border p-3 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
        selected ? 'border-accent shadow-[inset_0_0_0_1px_#B31B1B]' : 'border-line hover:border-line-strong'
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-medium text-ink">{g.label}</span>
        <span className="text-[11px] text-subtle">{g.region}</span>
      </div>
      <div className="mt-1.5 flex items-center justify-between">
        {disabled ? (
          <span className="text-xs text-muted">Not included · enable in Stage 02</span>
        ) : (
          <>
            <StatusPill status={p.status} />
            <span className="text-[11px] tabular-nums text-subtle">{moved ? `Δ ${p.offsetX}, ${p.offsetZ} mm` : 'Preset'}</span>
          </>
        )}
      </div>
    </button>
  )
}

function Nudge({ site }: { site: SiteId }) {
  const p = useStore((s) => s.config.placement[site])
  const setOffset = useStore((s) => s.setSiteOffset)
  const [step, setStep] = useState(1)
  const move = (dx: number, dz: number) => setOffset(site, p.offsetX + dx * step, p.offsetZ + dz * step)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (t.closest('input, select, textarea')) return
      const map: Record<string, [number, number]> = {
        ArrowLeft: [-1, 0],
        ArrowRight: [1, 0],
        ArrowUp: [0, 1],
        ArrowDown: [0, -1],
      }
      const d = map[e.key]
      if (!d) return
      e.preventDefault()
      setOffset(site, p.offsetX + d[0] * step, p.offsetZ + d[1] * step)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [site, p.offsetX, p.offsetZ, step, setOffset])

  const btn =
    'grid size-8 place-items-center rounded-md border border-line bg-white text-muted transition-[scale,border-color,color,box-shadow] duration-150 ease-out hover:border-line-strong hover:text-ink hover:shadow-[0_3px_8px_-4px_rgba(42,42,42,0.25)] active:scale-[0.94]'
  return (
    <div className="flex items-center gap-4">
      <div className="grid grid-cols-3 gap-1">
        <span />
        <button type="button" aria-label="Move up" className={btn} onClick={() => move(0, 1)}>
          <ArrowUp className="size-3.5" />
        </button>
        <span />
        <button type="button" aria-label="Move left" className={btn} onClick={() => move(-1, 0)}>
          <ArrowLeft className="size-3.5" />
        </button>
        <span className="grid size-8 place-items-center">
          <span className="size-1.5 rounded-full bg-line-strong" />
        </span>
        <button type="button" aria-label="Move right" className={btn} onClick={() => move(1, 0)}>
          <ArrowRight className="size-3.5" />
        </button>
        <span />
        <button type="button" aria-label="Move down" className={btn} onClick={() => move(0, -1)}>
          <ArrowDown className="size-3.5" />
        </button>
        <span />
      </div>
      <div className="flex-1">
        <div className="mb-1.5 text-xs font-medium text-ink">Step</div>
        <Segmented<number>
          label="Nudge step"
          value={step}
          onChange={setStep}
          options={[
            { value: 1, label: '1 mm' },
            { value: 5, label: '5 mm' },
          ]}
        />
      </div>
    </div>
  )
}

function ReviewPanel({ site }: { site: SiteId }) {
  const p = useStore((s) => s.config.placement[site])
  const setStatus = useStore((s) => s.setReviewStatus)
  const reviewReset = useStore((s) => s.reviewReset)
  const [role, setRole] = useState('Clinical reviewer (demo)')
  const steps: ReviewStatus[] = ['not_reviewed', 'pending', 'confirmed_demo']
  const idx = steps.indexOf(p.status)

  return (
    <div className="rounded-lg border border-dashed border-line-strong bg-canvas/60 p-3.5">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-[13px] font-semibold text-ink">
          <ShieldCheck className="size-4 text-muted" />
          Clinical review
          <InfoTip>
            Demo workflow only. No clinician is contacted and no real sign-off is recorded. A site counts as approved only
            after this review, not when it is selected or moved.
          </InfoTip>
        </div>
        <Badge tone="warn">Simulated</Badge>
      </div>

      <ol className="mb-3 space-y-2">
        {steps.map((st, i) => (
          <li key={st} className="flex items-center gap-2.5 text-xs">
            <span
              className={`grid size-4 place-items-center rounded-full border ${
                i < idx ? 'border-accent bg-accent text-white' : i === idx ? 'border-accent' : 'border-line-strong'
              }`}
            >
              {i < idx ? <Check className="size-2.5" /> : i === idx ? <span className="size-1.5 rounded-full" style={{ background: STATUS_COLOR[st] }} /> : null}
            </span>
            <span className={i === idx ? 'font-medium text-ink' : 'text-muted'}>{STATUS_LABEL[st]}</span>
          </li>
        ))}
      </ol>

      {reviewReset === site && (
        <div className="mb-3 rounded-md bg-warn-soft px-2.5 py-1.5 text-xs text-warn-ink">
          The position changed, so the earlier review status was cleared.
        </div>
      )}

      {p.status === 'not_reviewed' && (
        <Button className="w-full" onClick={() => setStatus(site, 'pending')}>
          Send for clinical review
        </Button>
      )}
      {p.status === 'pending' && (
        <div className="space-y-2">
          <select
            aria-label="Reviewer role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="h-8 w-full rounded-md border border-line bg-white px-2 text-xs text-ink focus:border-accent focus:outline-none"
          >
            <option>Clinical reviewer (demo)</option>
            <option>Respiratory therapist (demo)</option>
            <option>Nurse educator (demo)</option>
          </select>
          <div className="flex gap-2">
            <Button className="flex-1" onClick={() => setStatus(site, 'not_reviewed')}>
              Withdraw
            </Button>
            <Button variant="primary" className="flex-1" onClick={() => setStatus(site, 'confirmed_demo', role)}>
              Mark confirmed (demo)
            </Button>
          </div>
        </div>
      )}
      {p.status === 'confirmed_demo' && (
        <div className="space-y-2">
          <div className="text-xs text-muted">
            {p.reviewerRole} · {p.confirmedAt ? new Date(p.confirmedAt).toLocaleString() : ''}
          </div>
          <Button className="w-full" onClick={() => setStatus(site, 'not_reviewed')}>
            Revoke confirmation
          </Button>
        </div>
      )}

    </div>
  )
}

export function ClinicalPlacement() {
  const config = useStore((s) => s.config)
  const selected = useStore((s) => s.selectedSite)
  const placeMode = useStore((s) => s.placeMode)
  const setPlaceMode = useStore((s) => s.setPlaceMode)
  const setOffset = useStore((s) => s.setSiteOffset)
  const resetSite = useStore((s) => s.resetSite)
  const sites = activeSites(config)
  const site = selected && sites.includes(selected) ? selected : null
  const confirmed = sites.filter((s) => config.placement[s].status === 'confirmed_demo').length

  return (
    <div>
      <StageHeading eyebrow="Stage 03" title="Confirm placement">
        Select a site on the model, adjust it, then send it for clinical review. Selecting is not approving: moving a marker
        only changes the proposed location. A site counts as approved only after clinical review, which is simulated in
        this prototype.
      </StageHeading>

      <div>
        <Group
          title="Training sites"
          aside={
            <span className="text-[11px] tabular-nums text-subtle">
              {confirmed} of {sites.length} confirmed (demo)
            </span>
          }
        >
          <div className="space-y-2">
            <SiteCard site="trach" selected={site === 'trach'} disabled={false} />
            <SiteCard site="gtube" selected={site === 'gtube'} disabled={!sites.includes('gtube')} />
          </div>
        </Group>
      </div>

      {site ? (
        <>
          <Group
            title="Position"
            info={`Coordinates are in the reference mesh frame (mm). Offsets are limited to ±${SITES[site].limit.x} mm horizontally and ±${SITES[site].limit.z} mm vertically around the preset. Arrow keys also nudge the selected site.`}
            aside={
              <Button variant="ghost" size="sm" onClick={() => resetSite(site)}>
                <RotateCcw className="size-3" />
                Reset position
              </Button>
            }
          >
            <div className="mb-4 grid grid-cols-3 gap-px overflow-hidden rounded-md border border-line bg-line text-center">
              {(
                [
                  ['X', SITES[site].panelCenterXZ[0] + config.placement[site].offsetX],
                  ['Z', SITES[site].panelCenterXZ[1] + config.placement[site].offsetZ],
                  ['Region', SITES[site].region],
                ] as const
              ).map(([k, v]) => (
                <div key={k} className="bg-white px-2 py-2">
                  <div className="text-[10.5px] text-subtle">{k}</div>
                  <div className="text-[13px] font-medium tabular-nums text-ink">{typeof v === 'number' ? `${v.toFixed(1)}` : v}</div>
                </div>
              ))}
            </div>

            <div className="space-y-4">
              <SliderField
                label="Horizontal offset"
                value={config.placement[site].offsetX}
                min={-SITES[site].limit.x}
                max={SITES[site].limit.x}
                step={0.5}
                unit="mm"
                onChange={(v) => setOffset(site, v, config.placement[site].offsetZ)}
              />
              <SliderField
                label="Vertical offset"
                value={config.placement[site].offsetZ}
                min={-SITES[site].limit.z}
                max={SITES[site].limit.z}
                step={0.5}
                unit="mm"
                onChange={(v) => setOffset(site, config.placement[site].offsetX, v)}
              />
              <Nudge site={site} />
              <Button className="w-full" variant={placeMode ? 'primary' : 'secondary'} onClick={() => setPlaceMode(!placeMode)}>
                <Crosshair className="size-3.5" />
                {placeMode ? 'Click the torso to place…' : 'Place by clicking the model'}
              </Button>
            </div>
          </Group>

          <ReviewPanel site={site} />
        </>
      ) : (
        <div className="rounded-lg border border-dashed border-line p-4 text-center text-xs text-muted">
          Select a site above or click a marker in the viewer.
        </div>
      )}
    </div>
  )
}
