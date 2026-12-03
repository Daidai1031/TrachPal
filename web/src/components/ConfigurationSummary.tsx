import type { ReactNode } from 'react'
import type { Configuration, StageId } from '../types/configuration'
import { useStore } from '../store/configurationStore'
import { gtubeLabel, trachLabel, TRACH_DISPLAY_DIMENSIONS } from '../data/tubeOptions'
import { connectionOption } from '../data/connectionOptions'
import { AGE_RANGES, displayScale } from '../data/siteGeometry'
import { activeSites } from '../lib/readiness'
import { StatusPill } from '../pages/ClinicalPlacement'

function Row({ label, children, stage }: { label: string; children: ReactNode; stage?: StageId }) {
  const setStage = useStore((s) => s.setStage)
  return (
    <div className="group flex gap-3 px-3.5 py-2.5">
      <dt className="w-[34%] shrink-0 text-xs text-muted">{label}</dt>
      <dd className="min-w-0 flex-1 text-xs leading-relaxed text-ink">{children}</dd>
      {stage && (
        <button
          type="button"
          onClick={() => setStage(stage)}
          className="self-start text-[11px] text-accent opacity-0 transition-opacity hover:underline focus-visible:opacity-100 group-hover:opacity-100"
        >
          Edit
        </button>
      )}
    </div>
  )
}

export function includedParts(c: Configuration) {
  const g = c.trainingModule === 'trach_gtube'
  const f = c.fabrication
  const parts = [
    f.scope === 'full' ? (f.splitTorso ? 'Torso (2 sections)' : 'Torso (1 piece)') : g ? 'Cropped test sections (2)' : 'Cropped test section',
    'Trach panel + silicone insert',
  ]
  if (g) parts.push('G-tube panel + silicone insert')
  if (f.includeMolds) parts.push(g ? 'Silicone molds (trach, G-tube) + funnel' : 'Silicone mold (trach) + funnel')
  return parts
}

export function ConfigurationSummary({ config: c }: { config: Configuration }) {
  const g = c.trainingModule === 'trach_gtube'
  const age = AGE_RANGES.find((a) => a.id === c.torso.ageRange)!
  const dims = TRACH_DISPLAY_DIMENSIONS[c.trachTube.size]
  const conn = connectionOption(c.connection)

  return (
    <dl className="divide-y divide-line rounded-lg border border-line">
      <Row label="Project" stage={1}>
        {c.projectName || 'Untitled'}
      </Row>
      <Row label="Torso reference" stage={2}>
        {c.torso.source === 'demo' ? 'Demo torso (torso_basic.stl)' : `Local STL: ${c.torso.uploadFileName ?? 'not loaded'}`}
        <div className="text-muted">
          {age.label} · display {displayScale(c.torso.ageRange, c.torso.customScale).toFixed(2)}×
        </div>
      </Row>
      <Row label="Training" stage={2}>
        {g ? 'Tracheostomy + G-tube' : 'Tracheostomy only'}
      </Row>
      <Row label="Trach tube" stage={4}>
        {trachLabel(c.trachTube)}
        <div className="text-muted">
          OD {dims.odMm} mm · {dims.lengthMm} mm (preset, unverified)
        </div>
      </Row>
      {g && (
        <Row label="G-tube" stage={4}>
          {gtubeLabel(c.gtube)}
        </Row>
      )}
      <Row label="Placement review" stage={3}>
        <div className="space-y-1">
          {activeSites(c).map((s) => (
            <div key={s} className="flex items-center justify-between gap-2">
              <span>{s === 'trach' ? 'Trach' : 'G-tube'}</span>
              <StatusPill status={c.placement[s].status} />
            </div>
          ))}
        </div>
      </Row>
      <Row label="Panel connection" stage={4}>
        {conn.label}
        <div className="text-warn-ink">Prototype · not validated</div>
      </Row>
      <Row label="Fabrication" stage={4}>
        {c.fabrication.method === 'fdm' ? 'FDM' : 'Resin'} · {c.fabrication.scope === 'full' ? 'Full torso' : 'Cropped test section'}
      </Row>
      <Row label="Included parts" stage={4}>
        <ul className="space-y-0.5">
          {includedParts(c).map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </Row>
    </dl>
  )
}
