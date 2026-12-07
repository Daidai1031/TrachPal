import type { ReactNode } from 'react'
import type { Configuration, StageId } from '../types/configuration'
import { useStore } from '../store/configurationStore'
import { gtubeLabel, trachLabel, TRACH_DISPLAY_DIMENSIONS } from '../data/tubeOptions'
import { connectionOption } from '../data/connectionOptions'
import { TRACH_PRESET_LABEL } from '../data/tubeOptions'
import { torsoSizeMm } from '../data/siteGeometry'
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
  const panel = c.insertInterface === 'panel'
  const parts = [
    f.scope === 'full'
      ? f.pieces === 4
        ? 'Torso: upper front + upper back + lower front + lower back'
        : f.pieces === 3
          ? 'Torso: upper front + upper back + lower'
          : f.pieces === 1
            ? 'Torso: one piece (uncut)'
            : 'Torso: upper + lower'
      : g
        ? 'Cropped test sections (2)'
        : 'Cropped test section',
    panel ? 'Trach panel + silicone insert (legacy)' : 'Trach silicone insert (direct)',
  ]
  if (c.airway.enabled) parts.push(`Soft clear hose on the trach insert, ID ${c.airway.innerDiameterMm} mm × ${c.airway.lengthMm} mm`)
  if (g) parts.push(panel ? 'G-tube panel + silicone insert (legacy)' : 'G-tube silicone insert (direct)')
  if (f.includeMolds) parts.push(g ? 'V5.3 molds, core pins, funnels and bridges (trach, G-tube)' : 'V5.3 mold, core pin, funnel and bridge (trach)')
  return parts
}

export function ConfigurationSummary({ config: c }: { config: Configuration }) {
  const g = c.trainingModule === 'trach_gtube'
  const [w, d, h] = torsoSizeMm(c.torso)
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
          Overall {c.torso.overallScale.toFixed(2)}× · chest depth {c.torso.chestDepthScale.toFixed(2)}
          {c.torso.source === 'demo' && ` · ≈ ${Math.round(w)} × ${Math.round(d)} × ${Math.round(h)} mm`}
        </div>
      </Row>
      <Row label="Training" stage={2}>
        {g ? 'Tracheostomy + G-tube' : 'Tracheostomy only'}
      </Row>
      <Row label="Trach tube" stage={4}>
        {trachLabel(c.trachTube)} ({TRACH_PRESET_LABEL[c.trachTube.size]})
        <div className="text-muted">
          OD {dims.odMm} mm · {dims.lengthMm} mm (preset, unverified)
        </div>
      </Row>
      <Row label="Transparent airway" stage={4}>
        {c.airway.enabled ? `Soft hose from the insert · ${c.airway.lengthMm} mm · ID ${c.airway.innerDiameterMm} mm` : 'Not included'}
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
      <Row label="Insert interface" stage={4}>
        {c.insertInterface === 'direct' ? 'Direct silicone insert (V5)' : `Legacy removable panel · ${conn.label}`}
        {c.insertInterface === 'panel' && <div className="text-warn-ink">Demo sample · not validated</div>}
        <div className="text-muted">
          Openings {c.advanced.trachOpeningMm} / {c.advanced.gtubeOpeningMm} mm
        </div>
      </Row>
      <Row label="Torso split" stage={4}>
        {c.fabrication.scope === 'full' ? (
          <>
            {c.fabrication.pieces === 4
              ? 'Four-piece (Torso V4 4Pieces packaging study)'
              : c.fabrication.pieces === 3
                ? 'Three-piece (Torso V4 3Pieces)'
                : c.fabrication.pieces === 1
                  ? 'One piece (uncut torso)'
                  : 'Two-piece (Torso V4)'}
            <div className="text-muted">
              {c.fabrication.pieces === 1 ? 'No seams or latches' : `Waist ${c.seam.waistOffsetMm} mm above G-tube opening`}
              {c.fabrication.pieces >= 3 && ` · side split ${c.seam.sideSplitRatio.toFixed(2)}`}
              {c.fabrication.pieces >= 2 && ` · guides ${c.advanced.latchGuides ? 'on' : 'off'}`}
            </div>
          </>
        ) : (
          'Cropped test sections'
        )}
      </Row>
      <Row label="Fabrication" stage={4}>
        {c.fabrication.method === 'fdm' ? 'FDM' : 'Resin'}
        {c.fabrication.includeMolds ? ' · V5.3 molds' : ' · no molds'}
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
