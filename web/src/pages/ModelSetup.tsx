import { useStore } from '../store/configurationStore'
import { RotateCcw } from 'lucide-react'
import { TORSO_LIMITS, torsoSizeMm } from '../data/siteGeometry'
import type { TrainingModule } from '../types/configuration'
import { Button, Group, OptionCard, SliderField, StageHeading } from '../components/ui/primitives'
import { TrainingDiagram } from '../components/ui/diagrams'
import { TorsoUpload } from '../components/TorsoUpload'

export const TRAINING_OPTIONS: { id: TrainingModule; title: string; description: string }[] = [
  { id: 'trach', title: 'Tracheostomy only', description: 'Neck opening with a direct silicone stoma insert.' },
  { id: 'trach_gtube', title: 'Tracheostomy + G-tube', description: 'Adds an abdominal G-tube insert for button care practice.' },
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

/** Overall and chest-depth sliders, matching Torso V4 stage 1. Shared by stages 02 and 04. */
export function TorsoSizeControls() {
  const torso = useStore((s) => s.config.torso)
  const setTorsoScale = useStore((s) => s.setTorsoScale)
  const [w, d, h] = torsoSizeMm(torso)
  const isDefault =
    torso.overallScale === TORSO_LIMITS.overallScale.default && torso.chestDepthScale === TORSO_LIMITS.chestDepthScale.default
  return (
    <div className="space-y-4">
      <SliderField
        label="Overall scale"
        info="Uniform X, Y and Z scale about the torso's bottom centre (GHX Overall Scale). Openings, seams and latches keep their final mm size."
        value={torso.overallScale}
        min={TORSO_LIMITS.overallScale.min}
        max={TORSO_LIMITS.overallScale.max}
        step={0.01}
        unit="×"
        format={(v) => v.toFixed(2)}
        onChange={(overallScale) => setTorsoScale({ overallScale })}
      />
      <SliderField
        label="Chest depth"
        info="Front-to-back (Y) only, on top of the overall scale (GHX Chest Depth Scale). Not chest height or width. Affects the whole torso, including the neck. 0.88 was chosen by visual testing, not clinical validation."
        value={torso.chestDepthScale}
        min={TORSO_LIMITS.chestDepthScale.min}
        max={TORSO_LIMITS.chestDepthScale.max}
        step={0.01}
        unit="×"
        format={(v) => v.toFixed(2)}
        onChange={(chestDepthScale) => setTorsoScale({ chestDepthScale })}
      />
      <div className="flex items-center justify-between gap-2">
        <dl className="grid flex-1 grid-cols-3 gap-px overflow-hidden rounded-md border border-line bg-line text-center">
          {(
            [
              ['Width', w],
              ['Depth', d],
              ['Height', h],
            ] as const
          ).map(([k, v]) => (
            <div key={k} className="bg-white px-2 py-1.5">
              <dt className="text-[10.5px] text-subtle">{k}</dt>
              <dd className="text-xs font-medium tabular-nums text-ink">{torso.source === 'demo' ? `${Math.round(v)} mm` : '—'}</dd>
            </div>
          ))}
        </dl>
        <Button
          variant="ghost"
          size="sm"
          disabled={isDefault}
          onClick={() =>
            setTorsoScale({
              overallScale: TORSO_LIMITS.overallScale.default,
              chestDepthScale: TORSO_LIMITS.chestDepthScale.default,
            })
          }
        >
          <RotateCcw className="size-3" />
          1.00 / 0.88
        </Button>
      </div>
    </div>
  )
}

export function ModelSetup() {
  const torso = useStore((s) => s.config.torso)
  const setTorsoSource = useStore((s) => s.setTorsoSource)
  const setFocusPart = useStore((s) => s.setFocusPart)

  return (
    <div onMouseEnter={() => setFocusPart('torso')} onMouseLeave={() => setFocusPart(null)}>
      <StageHeading eyebrow="Stage 02" title="Set up model">
        Choose the torso reference, customize its size and depth, and pick the training modules.
      </StageHeading>

      <Group
        title="Torso reference"
        info="The demo torso is the repository reference mesh (4,536 triangles). An uploaded STL is treated as Z-up and scaled to the demo height for preview."
      >
        <div className="space-y-2">
          <OptionCard
            name="torso"
            title="Demo torso"
            description="torso_basic.stl · 199 × 164 × 316 mm"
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
        title="Torso customization"
        info="Same transform as the Torso V4 GHX: X = overall, Y = overall × chest depth, Z = overall. Site presets move with the torso. Geometry checks covered overall 0.90–1.10 and depth 0.86–1.00."
      >
        <TorsoSizeControls />
      </Group>

      <Group title="Training configuration">
        <TrainingModulePicker />
      </Group>
    </div>
  )
}
