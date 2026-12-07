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
import { ConnectionDiagram, InterfaceDiagram, PiecesDiagram } from '../components/ui/diagrams'
import { TorsoSizeControls, TrainingModulePicker } from './ModelSetup'
import {
  GTUBE_BRANDS,
  GTUBE_FR_RANGE,
  GTUBE_STOMA_LENGTHS_CM,
  TRACH_BRANDS,
  TRACH_DISPLAY_DIMENSIONS,
  TRACH_PRESET_LABEL,
  TRACH_SIZES,
  gtubeBrand,
  trachBrand,
} from '../data/tubeOptions'
import { CONNECTION_OPTIONS, connectionOption } from '../data/connectionOptions'
import { TORSO_FRAME, TORSO_LIMITS, hoseDropMm, siteCenterXZ, trachTipInHoseMm, waistSeamZ } from '../data/siteGeometry'
import { moldReference } from '../components/viewer/MoldTray'

/** Bambu Studio estimates recorded in docs/TORSO_V4_3PIECES.md (H2S, PLA Basic, 0.20 mm, tree supports). */
const PIECE_OPTIONS = [
  {
    pieces: 1 as const,
    title: 'Full torso (one piece)',
    description: 'Uncut torso, no seams or latches. The default until you choose a split',
    estimate: 'Single print · scale and chest depth only',
    ghx: 'TrachPal_Torso_Customization_V1.ghx',
  },
  {
    pieces: 2 as const,
    title: 'Two-piece',
    description: 'Upper + lower, joined at the waist',
    estimate: '2 plates · 450.6 g · 14h42m',
    ghx: 'TrachPal_Torso_V4.ghx',
  },
  {
    pieces: 3 as const,
    title: 'Three-piece',
    description: 'Upper front + upper back + lower',
    estimate: '2–3 plates · 482.3 g · 16h45m',
    ghx: 'TrachPal_Torso_V4_3Pieces.ghx',
  },
  {
    pieces: 4 as const,
    title: 'Four-piece',
    description: 'Upper and lower torso each split front / back, for boxed packaging',
    estimate: 'Packaging study · no print estimate yet',
    ghx: 'TrachPal_Torso_V4_4Pieces_Packaging.ghx',
  },
]

type SectionId = 'modules' | 'trach' | 'airway' | 'gtube' | 'torso' | 'interface' | 'fabrication' | 'advanced'

const FOCUS: Record<SectionId, FocusPart | null> = {
  modules: null,
  trach: 'trach',
  airway: 'airway',
  gtube: 'gtube',
  torso: 'seams',
  interface: 'connection',
  fabrication: 'fabrication',
  advanced: 'seams',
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
  const setInsertInterface = useStore((s) => s.setInsertInterface)
  const setSeam = useStore((s) => s.setSeam)
  const setAirway = useStore((s) => s.setAirway)
  const setFabrication = useStore((s) => s.setFabrication)
  const setAdvanced = useStore((s) => s.setAdvanced)
  const [open, setOpen] = useState<SectionId | null>('trach')
  useEffect(() => setFocusPart('trach'), [setFocusPart])

  const toggle = (id: SectionId) => {
    const next = open === id ? null : id
    setOpen(next)
    setFocusPart(next ? FOCUS[next] : null)
    if (next === 'interface') focusSite('trach', 'oblique')
    else if (next === 'airway') focusSite('trach', 'side')
    else if (open === 'interface' || open === 'airway') requestView('iso')
  }

  const gEnabled = c.trainingModule === 'trach_gtube'
  const tBrand = trachBrand(c.trachTube.brandId)
  const tModel = tBrand.models.find((m) => m.id === c.trachTube.modelId) ?? tBrand.models[0]
  const dims = TRACH_DISPLAY_DIMENSIONS[c.trachTube.size]
  const gBrand = gtubeBrand(c.gtube.brandId)
  const gModel = gBrand.models.find((m) => m.id === c.gtube.modelId) ?? gBrand.models[0]
  const fab = c.fabrication
  const panel = c.insertInterface === 'panel'
  const full = fab.scope === 'full'
  const seamZ = waistSeamZ(c)
  const molds = moldReference(c.trachTube.size, c.gtube.sizeFr)
  const tipInHose = trachTipInHoseMm(dims.lengthMm)
  const airwayShort = tipInHose > c.airway.lengthMm
  const airwayNarrow = c.airway.innerDiameterMm < dims.odMm + 1
  const trachZ = siteCenterXZ('trach', c)[1]
  const airwayCrossesWaist = full && trachZ - hoseDropMm(c.airway.lengthMm) < seamZ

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
            <FieldLabel info="Shiley presets from the V5.3 GHX dropdown. Outer diameter and length are values entered in the definition and have not been checked against manufacturer instructions for use.">
              Size (ID, mm)
            </FieldLabel>
            <Segmented
              label="Tube size"
              value={c.trachTube.size}
              onChange={(size) => setTrachTube({ size })}
              options={TRACH_SIZES.map((s) => ({ value: s, label: TRACH_PRESET_LABEL[s] }))}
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
          title="Transparent airway"
          summary={
            c.airway.enabled
              ? `${c.airway.lengthMm} mm · ID ${c.airway.innerDiameterMm} mm${airwayShort || airwayNarrow ? ' · check fit' : ''}`
              : 'Not included'
          }
          open={open === 'airway'}
          onToggle={() => toggle('airway')}
          badge={c.airway.enabled && (airwayShort || airwayNarrow) ? <Badge tone="warn">Check</Badge> : undefined}
        >
          <Toggle
            label="Clear hose on the trach insert"
            info="A soft transparent hose attached to the body-side (inner) face of the trach insert, so learners can see where the trach tube goes and how far it reaches. Training aid only; not an anatomical airway. While this section is open, the torso piece in front turns semi-transparent."
            checked={c.airway.enabled}
            onChange={(enabled) => setAirway({ enabled })}
          />
          {c.airway.enabled && (
            <>
              <SliderField
                label="Hose length"
                info="Measured along the hose from the inner face of the trach insert: a short run inward, a bend, then straight down. Rings on the model mark every 10 mm."
                value={c.airway.lengthMm}
                min={TORSO_LIMITS.airwayLengthMm.min}
                max={TORSO_LIMITS.airwayLengthMm.max}
                step={5}
                unit="mm"
                hint={`Trach tube ${TRACH_PRESET_LABEL[c.trachTube.size]} reaches ≈ ${Math.round(tipInHose)} mm into the hose (red ring) · hose ends ${Math.round(hoseDropMm(c.airway.lengthMm))} mm below the stoma`}
                onChange={(lengthMm) => setAirway({ lengthMm })}
              />
              <SliderField
                label="Inner diameter"
                value={c.airway.innerDiameterMm}
                min={TORSO_LIMITS.airwayInnerDiameterMm.min}
                max={TORSO_LIMITS.airwayInnerDiameterMm.max}
                step={0.5}
                unit="mm"
                format={(v) => v.toFixed(1)}
                hint={`Trach tube OD ${dims.odMm} mm`}
                onChange={(innerDiameterMm) => setAirway({ innerDiameterMm })}
              />
              {(airwayShort || airwayNarrow || airwayCrossesWaist) && (
                <ul className="space-y-1 text-[11px] text-warn-ink">
                  {airwayShort && (
                    <li className="flex gap-1.5">
                      <AlertTriangle className="mt-px size-3 shrink-0 text-warn" />
                      The tube tip goes past the end of the hose. Lengthen it to at least {Math.ceil(tipInHose / 5) * 5 + 5} mm.
                    </li>
                  )}
                  {airwayNarrow && (
                    <li className="flex gap-1.5">
                      <AlertTriangle className="mt-px size-3 shrink-0 text-warn" />
                      Inner diameter leaves less than 1 mm around the tube.
                    </li>
                  )}
                  {airwayCrossesWaist && (
                    <li className="flex gap-1.5">
                      <AlertTriangle className="mt-px size-3 shrink-0 text-warn" />
                      The hose reaches below the waist seam; it must pass between the upper and lower torso.
                    </li>
                  )}
                </ul>
              )}
            </>
          )}
        </ConfigSection>

        <ConfigSection
          index="D"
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
              <SliderField
                label="French size"
                info="GH G Tube Fr slider, 12–24 Fr. The repository holds V5.3 G-tube mold meshes for 12 and 14 Fr; the GHX generates the others."
                value={c.gtube.sizeFr}
                min={GTUBE_FR_RANGE.min}
                max={GTUBE_FR_RANGE.max}
                step={GTUBE_FR_RANGE.step}
                unit="Fr"
                hint={`≈ ${(c.gtube.sizeFr / 3).toFixed(1)} mm OD`}
                onChange={(sizeFr) => setGtube({ sizeFr })}
              />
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
          index="E"
          title="Torso split & seams"
          summary={
            full
              ? `${fab.pieces === 1 ? 'Full torso' : `${fab.pieces}-piece · waist +${c.seam.waistOffsetMm} mm`}${fab.pieces >= 3 ? ` · side ${c.seam.sideSplitRatio.toFixed(2)}` : ''} · ${c.torso.overallScale.toFixed(2)}× / ${c.torso.chestDepthScale.toFixed(2)}`
              : 'Cropped test sections (legacy)'
          }
          open={open === 'torso'}
          onToggle={() => toggle('torso')}
        >
          <div>
            <FieldLabel info="Same transform as stage 02. The red lines on the model are the seams; they follow the sliders below.">
              Torso size
            </FieldLabel>
            <TorsoSizeControls />
          </div>

          {!full ? (
            <p className="text-xs text-muted">
              Cropped test sections have no torso seams. Switch to a full torso under Insert interface.
            </p>
          ) : (
            <>
              <div>
                <FieldLabel info="Torso V4 joins at the waist with four R2 FIX1 latches. Three-piece also splits the upper torso along both sides; assemble the upper shells first, then press onto the lower torso. Four-piece (packaging study) splits the lower torso at the same depth, blending to the hem, with snaps on every seam.">
                  Torso pieces
                </FieldLabel>
                <div className="space-y-2">
                  {PIECE_OPTIONS.map((o) => (
                    <OptionCard
                      key={o.pieces}
                      name="pieces"
                      title={o.title}
                      description={
                        <>
                          {o.description}
                          <span className="block text-[11px] text-subtle">{o.estimate}</span>
                        </>
                      }
                      selected={fab.pieces === o.pieces}
                      onSelect={() => setFabrication({ pieces: o.pieces })}
                      visual={<PiecesDiagram pieces={o.pieces} active={fab.pieces === o.pieces} />}
                    />
                  ))}
                </div>
              </div>

              {fab.pieces >= 2 && (
              <>
              <SliderField
                label="Waist seam above G-tube opening"
                info="GHX Seam Offset ABOVE GTUBE TOP, measured along +Z from the upper edge of the outer G-tube opening. The GHX finds that edge on the mesh; the preview approximates it as centre + radius."
                value={c.seam.waistOffsetMm}
                min={TORSO_LIMITS.waistOffsetMm.min}
                max={TORSO_LIMITS.waistOffsetMm.max}
                step={1}
                unit="mm"
                hint={`Seam ≈ ${Math.round(seamZ - TORSO_FRAME.bottomZ)} mm above the base`}
                onChange={(waistOffsetMm) => setSeam({ waistOffsetMm })}
              />

              {fab.pieces >= 3 && (
                <div className="space-y-2">
                  <SliderField
                    label={fab.pieces === 4 ? 'Side split (upper + lower)' : 'Upper side split'}
                    info={
                      fab.pieces === 4
                        ? 'GHX Waist SIDE Split Ratio: one ratio of the upper torso depth, measured from the front, splits both the upper and the lower torso. Above the waist strip the seam follows the body front/back centre (and stays 12 mm behind the trach); below, it blends to the body centre at the hem with a smoothstep. The GHX also searches strength and bias for the best volume balance; the preview shows its first candidate.'
                        : 'GHX Upper SIDE Split Ratio: position of the side plane across the upper torso depth, measured from the front. The trach opening must stay entirely in the front shell, and the GHX rejects planes without safe latch surfaces.'
                    }
                    value={c.seam.sideSplitRatio}
                    min={TORSO_LIMITS.sideSplitRatio.min}
                    max={TORSO_LIMITS.sideSplitRatio.max}
                    step={0.01}
                    format={(v) => v.toFixed(2)}
                    hint={`Front shell ${Math.round(c.seam.sideSplitRatio * 100)}% · back shell ${Math.round((1 - c.seam.sideSplitRatio) * 100)}% of the depth`}
                    onChange={(sideSplitRatio) => setSeam({ sideSplitRatio })}
                  />
                  {c.seam.sideSplitRatio !== TORSO_LIMITS.sideSplitRatio.default && (
                    <div className="flex items-start gap-1.5 text-[11px] text-warn-ink">
                      <AlertTriangle className="mt-px size-3 shrink-0 text-warn" />
                      Only 0.50 has been geometry-checked. Other ratios need a separate run in Rhino.
                    </div>
                  )}
                  {fab.pieces === 4 && (
                    <div className="flex items-start gap-1.5 text-[11px] text-warn-ink">
                      <AlertTriangle className="mt-px size-3 shrink-0 text-warn" />
                      Packaging study: junction coupons are still being printed and the four-piece interface is not adopted yet.
                    </div>
                  )}
                </div>
              )}

              <Button
                variant="ghost"
                size="sm"
                disabled={
                  c.seam.waistOffsetMm === TORSO_LIMITS.waistOffsetMm.default &&
                  c.seam.sideSplitRatio === TORSO_LIMITS.sideSplitRatio.default
                }
                onClick={() =>
                  setSeam({
                    waistOffsetMm: TORSO_LIMITS.waistOffsetMm.default,
                    sideSplitRatio: TORSO_LIMITS.sideSplitRatio.default,
                  })
                }
              >
                Reset seams to 25 mm / 0.50
              </Button>
              </>
              )}
            </>
          )}
        </ConfigSection>

        <ConfigSection
          index="F"
          title="Insert interface"
          summary={panel ? `Legacy panel · ${connectionOption(c.connection).label}` : 'Direct silicone insert (V5)'}
          open={open === 'interface'}
          onToggle={() => toggle('interface')}
          badge={panel ? <Badge tone="warn">Legacy</Badge> : undefined}
        >
          <div className="space-y-2">
            <OptionCard
              name="interface"
              title="Direct insert"
              description="Silicone inserts seat in round openings cut into the torso. Current V5 design."
              selected={!panel}
              onSelect={() => setInsertInterface('direct')}
              visual={<InterfaceDiagram type="direct" active={!panel} />}
              aside={<Badge tone="accent">Current</Badge>}
            />
            <OptionCard
              name="interface"
              title="Removable panel"
              description="V1.2 panels with connection features. Kept as demonstration and selection samples only."
              selected={panel}
              onSelect={() => setInsertInterface('panel')}
              visual={<InterfaceDiagram type="panel" active={panel} />}
              aside={<Badge tone="outline">Legacy demo sample</Badge>}
            />
          </div>

          {panel && (
            <>
              <div className="flex items-center gap-1.5 text-xs font-medium text-warn-ink">
                <AlertTriangle className="size-3.5 text-warn" />
                Panel connection · not validated
                <InfoTip>
                  Experimental connection designs from docs/PANEL_CONNECTION_TESTS.md. The viewer separates the panels to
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
              <Toggle
                label="Cropped test sections"
                info="Prints only the torso around each panel, for connection fit tests."
                checked={fab.scope === 'cropped'}
                onChange={(v) => setFabrication({ scope: v ? 'cropped' : 'full' })}
              />
            </>
          )}
        </ConfigSection>

        <ConfigSection
          index="G"
          title="Fabrication"
          summary={`${fab.method === 'fdm' ? 'FDM' : 'Resin'}${fab.includeMolds ? ' · V5.3 molds' : ''}`}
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
          <Toggle
            label="Include V5.3 silicone molds"
            info="Per insert: two mold halves with external collar, core pin, funnel and bridge. Molds keep fixed mm and do not scale with the torso."
            checked={fab.includeMolds}
            onChange={(includeMolds) => setFabrication({ includeMolds })}
          />
          {fab.includeMolds && (!molds.exact.trach || (gEnabled && !molds.exact.gtube)) && (
            <p className="text-[11px] leading-relaxed text-subtle">
              Preview shows the nearest repository mesh (trach {molds.halves}.0
              {gEnabled ? `, G${molds.g}` : ''}). The V5.3 GHX generates the selected size.
            </p>
          )}
          <Toggle
            label="Engrave date and tube size"
            info="Size and date engraving on the V5.3 mold halves."
            checked={c.advanced.engraveStamp}
            onChange={(engraveStamp) => setAdvanced({ engraveStamp })}
          />
        </ConfigSection>

        <ConfigSection
          index="+"
          title="Advanced settings"
          summary={`Openings ${c.advanced.trachOpeningMm} / ${c.advanced.gtubeOpeningMm} mm · guides ${c.advanced.latchGuides ? 'on' : 'off'}`}
          open={open === 'advanced'}
          onToggle={() => toggle('advanced')}
        >
          <div className="flex items-center gap-1 text-xs text-muted">
            Torso V4 GHX inputs
            <InfoTip>
              Final mm, applied after scaling. Opening diameters come from historical R2 tests, not from tube sizes or
              validated insert fit; check them against the cast inserts. The preview resizes the openings and inserts.
            </InfoTip>
          </div>
          <SliderField
            label="Trach opening diameter"
            value={c.advanced.trachOpeningMm}
            min={TORSO_LIMITS.trachOpeningMm.min}
            max={TORSO_LIMITS.trachOpeningMm.max}
            step={0.1}
            unit="mm"
            format={(v) => v.toFixed(1)}
            onChange={(trachOpeningMm) => setAdvanced({ trachOpeningMm })}
          />
          <SliderField
            label="G-tube opening diameter"
            value={c.advanced.gtubeOpeningMm}
            min={TORSO_LIMITS.gtubeOpeningMm.min}
            max={TORSO_LIMITS.gtubeOpeningMm.max}
            step={0.1}
            unit="mm"
            format={(v) => v.toFixed(1)}
            hint="Also moves the waist seam, which is measured from this opening's upper edge."
            onChange={(gtubeOpeningMm) => setAdvanced({ gtubeOpeningMm })}
          />
          <Toggle
            label="Short latch guides"
            info="Four waist guides (6 mm); three- and four-piece variants add side guides."
            checked={c.advanced.latchGuides}
            onChange={(latchGuides) => setAdvanced({ latchGuides })}
          />
        </ConfigSection>
      </div>
    </div>
  )
}
