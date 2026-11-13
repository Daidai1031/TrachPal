import { useStore } from '../store/configurationStore'
import { AGE_RANGES, displayScale } from '../data/siteGeometry'
import type { AgeRange, TrainingModule } from '../types/configuration'
import { Group, OptionCard, Segmented, SliderField, StageHeading } from '../components/ui/primitives'
import { TrainingDiagram } from '../components/ui/diagrams'
import { TorsoUpload } from '../components/TorsoUpload'

export const TRAINING_OPTIONS: { id: TrainingModule; title: string; description: string }[] = [
  { id: 'trach', title: 'Tracheostomy only', description: 'Neck panel with a silicone stoma insert.' },
  { id: 'trach_gtube', title: 'Tracheostomy + G-tube', description: 'Adds an abdominal panel for button care practice.' },
]

export function TrainingModulePicker() {
  const module = useStore((s) => s.config.trainingModule)
  const setTraining = useStore((s) => s.setTraining)
  return (
    <div className="space-y-2">
      {TRAINING_OPTIONS.map((o) => (
        <OptionCard
          key={o.id}
          name="training"
          title={o.title}
          description={o.description}
          selected={module === o.id}
          onSelect={() => setTraining(o.id)}
          visual={<TrainingDiagram module={o.id} active={module === o.id} />}
        />
      ))}
    </div>
  )
}

export function ModelSetup() {
  const torso = useStore((s) => s.config.torso)
  const setTorsoSource = useStore((s) => s.setTorsoSource)
  const setAgeRange = useStore((s) => s.setAgeRange)
  const setCustomScale = useStore((s) => s.setCustomScale)
  const setFocusPart = useStore((s) => s.setFocusPart)
  const scale = displayScale(torso.ageRange, torso.customScale)

  return (
    <div onMouseEnter={() => setFocusPart('torso')} onMouseLeave={() => setFocusPart(null)}>
      <StageHeading eyebrow="Stage 02" title="Set up model">
        Choose the torso reference and which training modules the kit includes.
      </StageHeading>

      <Group
        title="Torso reference"
        info="The demo torso is the repository reference mesh (4,536 triangles). An uploaded STL is treated as Z-up and scaled to the demo height for preview."
      >
        <div className="space-y-2">
          <OptionCard
            name="torso"
            title="Demo torso"
            description="torso_basic.stl · 200 × 163 × 316 mm"
            selected={torso.source === 'demo'}
            onSelect={() => setTorsoSource('demo')}
          />
          <OptionCard
            name="torso"
            title="Upload STL"
            description="Your own mesh, previewed locally"
            selected={torso.source === 'upload'}
            onSelect={() => setTorsoSource('upload')}
          />
        </div>
        {torso.source === 'upload' && (
          <div className="mt-3">
            <TorsoUpload />
          </div>
        )}
      </Group>

      <Group
        title="Age range"
        info="Recorded with the configuration and shown as a uniform display scale. The geometry is illustrative and does not represent pediatric anatomy at any age."
        aside={<span className="text-[11px] tabular-nums text-subtle">Display {scale.toFixed(2)}×</span>}
      >
        <Segmented<AgeRange>
          label="Age range"
          value={torso.ageRange}
          onChange={setAgeRange}
          options={AGE_RANGES.map((a) => ({ value: a.id, label: a.label }))}
        />
        {torso.ageRange === 'custom' ? (
          <div className="mt-3">
            <SliderField
              label="Display scale"
              value={torso.customScale}
              min={0.8}
              max={1.5}
              step={0.01}
              unit="×"
              format={(v) => v.toFixed(2)}
              onChange={setCustomScale}
            />
          </div>
        ) : null}
      </Group>

      <Group title="Training configuration">
        <TrainingModulePicker />
      </Group>
    </div>
  )
}
