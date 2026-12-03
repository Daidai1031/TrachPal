import { useEffect, useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import { useStore } from '../store/configurationStore'
import type { FocusPart } from '../types/configuration'
import { ConfigSection } from '../components/ConfigSection'
import {
  Badge,
  Button,
  FieldLabel,
  OptionCard,
  Segmented,
  SelectField,
  SliderField,
  StageHeading,
  Toggle,
} from '../components/ui/primitives'
import { InfoTip } from '../components/ui/InfoTip'
import { ConnectionDiagram } from '../components/ui/diagrams'
import { TrainingModulePicker } from './ModelSetup'
import {
  GTUBE_BRANDS,
  GTUBE_FR_SIZES,
  GTUBE_STOMA_LENGTHS_CM,
  TRACH_BRANDS,
  TRACH_DISPLAY_DIMENSIONS,
  TRACH_SIZES,
  gtubeBrand,
  trachBrand,
} from '../data/tubeOptions'
import { CONNECTION_OPTIONS, connectionOption } from '../data/connectionOptions'

type SectionId = 'modules' | 'trach' | 'gtube' | 'connection' | 'fabrication' | 'advanced'

const FOCUS: Record<SectionId, FocusPart | null> = {
  modules: null,
  trach: 'trach',
  gtube: 'gtube',
  connection: 'connection',
  fabrication: 'fabrication',
  advanced: 'trach',
}

export function KitCustomization() {
  const c = useStore((s) => s.config)
  const setFocusPart = useStore((s) => s.setFocusPart)
  const focusSite = useStore((s) => s.focusSite)
  const requestView = useStore((s) => s.requestView)
  const setTraining = useStore((s) => s.setTraining)
  const setTrachTube = useStore((s) => s.setTrachTube)
  const setGtube = useStore((s) => s.setGtube)
  const setConnection = useStore((s) => s.setConnection)
  const setFabrication = useStore((s) => s.setFabrication)
  const setAdvanced = useStore((s) => s.setAdvanced)
  const [open, setOpen] = useState<SectionId | null>('trach')
  useEffect(() => setFocusPart('trach'), [setFocusPart])

  const toggle = (id: SectionId) => {
    const next = open === id ? null : id
    setOpen(next)
    setFocusPart(next ? FOCUS[next] : null)
    if (next === 'connection') focusSite('trach', 'oblique')
    else if (open === 'connection') requestView('iso')
  }

  const gEnabled = c.trainingModule === 'trach_gtube'
  const tBrand = trachBrand(c.trachTube.brandId)
  const tModel = tBrand.models.find((m) => m.id === c.trachTube.modelId) ?? tBrand.models[0]
  const dims = TRACH_DISPLAY_DIMENSIONS[c.trachTube.size]
  const gBrand = gtubeBrand(c.gtube.brandId)
  const gModel = gBrand.models.find((m) => m.id === c.gtube.modelId) ?? gBrand.models[0]
  const fab = c.fabrication

  return (
    <div>
      <StageHeading eyebrow="Stage 04" title="Customize kit">
        Every change updates the preview. Open a category to highlight its part.
      </StageHeading>

      <div className="space-y-2">
        <ConfigSection
          index="A"
          title="Training modules"
          summary={gEnabled ? 'Tracheostomy + G-tube' : 'Tracheostomy only'}
          open={open === 'modules'}
          onToggle={() => toggle('modules')}
        >
          <TrainingModulePicker />
        </ConfigSection>

        <ConfigSection
          index="B"
          title="Tracheostomy tube"
          summary={`${tBrand.label} · ${tModel.label} · ${c.trachTube.size}`}
          open={open === 'trach'}
          onToggle={() => toggle('trach')}
        >
          <SelectField
            label="Brand"
            value={c.trachTube.brandId}
            options={TRACH_BRANDS.map((b) => ({ value: b.id, label: b.label }))}
            onChange={(brandId) => setTrachTube({ brandId, modelId: trachBrand(brandId).models[0].id })}
          />
          <SelectField
            label="Model"
            value={tModel.id}
            options={tBrand.models.map((m) => ({ value: m.id, label: m.label }))}
            onChange={(modelId) => setTrachTube({ modelId })}
            info={tModel.note}
          />
          <div>
            <FieldLabel info="Illustrative size options. The outer diameter and length below come from the TrachPal Grasshopper preset and have not been checked against manufacturer instructions for use.">
              Size (ID, mm)
            </FieldLabel>
            <Segmented
              label="Tube size"
              value={c.trachTube.size}
              onChange={(size) => setTrachTube({ size })}
              options={TRACH_SIZES.map((s) => ({ value: s, label: s }))}
            />
          </div>
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-md border border-line bg-line text-xs">
            <div className="bg-white px-3 py-2">
              <dt className="text-[10.5px] text-subtle">Outer diameter</dt>
              <dd className="font-medium tabular-nums text-ink">{dims.odMm.toFixed(1)} mm</dd>
            </div>
            <div className="bg-white px-3 py-2">
              <dt className="text-[10.5px] text-subtle">Length</dt>
              <dd className="font-medium tabular-nums text-ink">{dims.lengthMm} mm</dd>
            </div>
          </dl>
        </ConfigSection>

        <ConfigSection
          index="C"
          title="G-tube configuration"
          summary={gEnabled ? `${gBrand.label} · ${c.gtube.sizeFr} Fr × ${c.gtube.stomaLengthCm.toFixed(1)} cm` : 'Not included'}
          open={open === 'gtube'}
          onToggle={() => toggle('gtube')}
          disabled={!gEnabled}
          badge={!gEnabled ? <Badge>Off</Badge> : undefined}
        >
          {!gEnabled ? (
            <div className="space-y-3">
              <p className="text-xs text-muted">Not included in this kit.</p>
              <Button size="sm" onClick={() => setTraining('trach_gtube')}>
                Add G-tube training
              </Button>
            </div>
          ) : (
            <>
              <SelectField
                label="Brand"
                value={c.gtube.brandId}
                options={GTUBE_BRANDS.map((b) => ({ value: b.id, label: b.label }))}
                onChange={(brandId) => setGtube({ brandId, modelId: gtubeBrand(brandId).models[0].id })}
              />
              <SelectField
                label="Model"
                value={gModel.id}
                options={gBrand.models.map((m) => ({ value: m.id, label: m.label }))}
                onChange={(modelId) => setGtube({ modelId })}
              />
              <div>
                <div className="mb-1.5 flex items-baseline justify-between">
                  <span className="text-xs font-medium text-ink">French size</span>
                  <span className="text-[11px] tabular-nums text-subtle">≈ {(c.gtube.sizeFr / 3).toFixed(1)} mm OD</span>
                </div>
                <Segmented
                  label="French size"
                  value={c.gtube.sizeFr}
                  onChange={(sizeFr) => setGtube({ sizeFr })}
                  options={GTUBE_FR_SIZES.map((s) => ({ value: s, label: `${s} Fr` }))}
                />
              </div>
              <div>
                <FieldLabel info="Illustrative options.">Stoma length (cm)</FieldLabel>
                <Segmented
                  label="Stoma length"
                  value={c.gtube.stomaLengthCm}
                  onChange={(stomaLengthCm) => setGtube({ stomaLengthCm })}
                  options={GTUBE_STOMA_LENGTHS_CM.map((s) => ({ value: s, label: s.toFixed(1) }))}
                />
              </div>
            </>
          )}
        </ConfigSection>

        <ConfigSection
          index="D"
          title="Panel connection"
          summary={connectionOption(c.connection).label}
          open={open === 'connection'}
          onToggle={() => toggle('connection')}
          badge={<Badge tone="warn">Prototype</Badge>}
        >
          <div className="flex items-center gap-1.5 text-xs font-medium text-warn-ink">
            <AlertTriangle className="size-3.5 text-warn" />
            Prototype · not validated
            <InfoTip>
              These are experimental connection designs still under physical testing. The viewer separates the panels to
              show where each mechanism acts.
            </InfoTip>
          </div>
          <div className="space-y-2">
            {CONNECTION_OPTIONS.map((o) => (
              <OptionCard
                key={o.id}
                name="connection"
                title={o.label}
                description={o.description}
                selected={c.connection === o.id}
                onSelect={() => setConnection(o.id)}
                visual={<ConnectionDiagram type={o.id} active={c.connection === o.id} />}
                aside={<Badge tone={o.statusTone === 'warn' ? 'warn' : 'outline'}>{o.status}</Badge>}
              />
            ))}
          </div>
        </ConfigSection>

        <ConfigSection
          index="E"
          title="Fabrication"
          summary={`${fab.method === 'fdm' ? 'FDM' : 'Resin'} · ${fab.scope === 'full' ? 'Full torso' : 'Cropped section'}${fab.includeMolds ? ' · molds' : ''}`}
          open={open === 'fabrication'}
          onToggle={() => toggle('fabrication')}
        >
          <div>
            <FieldLabel info="FDM: PLA, sliced in Bambu Studio. Resin: Formlabs PreForm; sand and coat the parts before casting.">
              Print method
            </FieldLabel>
            <Segmented
              label="Print method"
              value={fab.method}
              onChange={(method) => setFabrication({ method })}
              options={[
                { value: 'fdm', label: 'FDM' },
                { value: 'resin', label: 'Resin' },
              ]}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <OptionCard
              name="scope"
              title="Full torso"
              description="For hand placement during care"
              selected={fab.scope === 'full'}
              onSelect={() => setFabrication({ scope: 'full' })}
            />
            <OptionCard
              name="scope"
              title="Cropped section"
              description="Panel fit tests"
              selected={fab.scope === 'cropped'}
              onSelect={() => setFabrication({ scope: 'cropped' })}
            />
          </div>
          <Toggle
            label="Include silicone molds"
            info="Two-part insert molds with a pour funnel."
            checked={fab.includeMolds}
            onChange={(includeMolds) => setFabrication({ includeMolds })}
          />
          <Toggle
            label="Split torso"
            info="Prints the full torso as upper and lower sections to fit the printer."
            disabledReason="Full torso only"
            checked={fab.splitTorso && fab.scope === 'full'}
            disabled={fab.scope === 'cropped'}
            onChange={(splitTorso) => setFabrication({ splitTorso })}
          />
        </ConfigSection>

        <ConfigSection
          index="+"
          title="Advanced settings"
          summary="Module size, insert depth, clearances"
          open={open === 'advanced'}
          onToggle={() => toggle('advanced')}
        >
          <div className="flex items-center gap-1 text-xs text-muted">
            Saved to the export only
            <InfoTip>
              These values are recorded in the exported configuration. Module size rescales the trach panel preview; the
              other values are not applied to geometry in this prototype.
            </InfoTip>
          </div>
          <SliderField
            label="Trach module width"
            value={c.advanced.moduleWidth}
            min={28}
            max={44}
            step={1}
            unit="mm"
            onChange={(moduleWidth) => setAdvanced({ moduleWidth })}
          />
          <SliderField
            label="Trach module height"
            value={c.advanced.moduleHeight}
            min={28}
            max={44}
            step={1}
            unit="mm"
            onChange={(moduleHeight) => setAdvanced({ moduleHeight })}
          />
          <SliderField
            label="Insert depth"
            value={c.advanced.insertDepth}
            min={6}
            max={20}
            step={0.5}
            unit="mm"
            onChange={(insertDepth) => setAdvanced({ insertDepth })}
          />
          <SliderField
            label="Panel fit clearance"
            value={c.advanced.fitClearance}
            min={0}
            max={0.6}
            step={0.05}
            unit="mm"
            format={(v) => v.toFixed(2)}
            onChange={(fitClearance) => setAdvanced({ fitClearance })}
          />
          <SliderField
            label="Mold wall thickness"
            value={c.advanced.moldWallThickness}
            min={2}
            max={6}
            step={0.5}
            unit="mm"
            onChange={(moldWallThickness) => setAdvanced({ moldWallThickness })}
          />
          <Toggle
            label="Engrave date and tube size"
            info="Identification stamp on molds and panels."
            checked={c.advanced.engraveStamp}
            onChange={(engraveStamp) => setAdvanced({ engraveStamp })}
          />
        </ConfigSection>
      </div>
    </div>
  )
}
