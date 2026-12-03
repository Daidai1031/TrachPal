import { useId, useMemo, useState } from 'react'
import { History } from 'lucide-react'
import { useStore } from '../store/configurationStore'
import { SAMPLE_PROJECTS } from '../data/mockConfigurations'
import { Button, FieldLabel, Group, OptionCard, StageHeading } from '../components/ui/primitives'
import { TorsoUpload } from '../components/TorsoUpload'

function formatTime(iso: string) {
  return new Date(iso).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export function ProjectSetup() {
  const id = useId()
  const config = useStore((s) => s.config)
  const setProjectName = useStore((s) => s.setProjectName)
  const loadSample = useStore((s) => s.loadSample)
  const restoreDraft = useStore((s) => s.restoreDraft)
  const setTorsoSource = useStore((s) => s.setTorsoSource)
  const hasDraft = useStore((s) => s.hasDraft)
  const savedAt = useStore((s) => s.draftSavedAt)
  const draft = useMemo(() => (savedAt ? hasDraft() : null), [savedAt, hasDraft])
  const [start, setStart] = useState<'sample' | 'upload'>(config.torso.source === 'upload' ? 'upload' : 'sample')

  return (
    <div>
      <StageHeading eyebrow="Stage 01" title="Create project">
        Name the configuration, then start from a sample kit or a local torso STL. No sign-in: drafts are kept in this
        browser’s local storage only.
      </StageHeading>

      {draft && (
        <div className="mb-6 flex items-center gap-3 rounded-lg border border-line p-3">
          <History className="size-4 shrink-0 text-muted" />
          <div className="min-w-0 flex-1">
            <div className="truncate text-[13px] font-medium text-ink">{draft.config.projectName}</div>
            <div className="text-xs text-muted">Saved draft · {formatTime(draft.savedAt)}</div>
          </div>
          <Button size="sm" onClick={restoreDraft}>
            Restore
          </Button>
        </div>
      )}

      <Group title="Project">
        <FieldLabel htmlFor={id} info="Avoid patient names or other identifying details.">
          Configuration name
        </FieldLabel>
        <input
          id={id}
          value={config.projectName}
          onChange={(e) => setProjectName(e.target.value)}
          maxLength={80}
          className="h-9 w-full rounded-md border border-line px-3 text-[13px] text-ink transition-colors hover:border-line-strong focus:border-accent focus:outline-none"
        />
      </Group>

      <Group title="Start from">
        <div className="mb-3 grid grid-cols-2 gap-2">
          <OptionCard
            name="start"
            title="Sample model"
            description="Demo torso with preset sites"
            selected={start === 'sample'}
            onSelect={() => {
              setStart('sample')
              setTorsoSource('demo')
            }}
          />
          <OptionCard
            name="start"
            title="Local STL"
            description="Your own torso mesh"
            selected={start === 'upload'}
            onSelect={() => setStart('upload')}
          />
        </div>

        {start === 'sample' ? (
          <div className="space-y-2">
            {SAMPLE_PROJECTS.map((p) => (
              <OptionCard
                key={p.id}
                name="sample"
                title={p.title}
                description={p.summary}
                selected={config.sampleId === p.id}
                onSelect={() => loadSample(p.id)}
              />
            ))}
            <OptionCard
              name="sample"
              title="Blank configuration"
              description="Demo defaults, nothing reviewed"
              selected={config.sampleId === null && config.torso.source === 'demo'}
              onSelect={() => loadSample('blank')}
            />
          </div>
        ) : (
          <TorsoUpload />
        )}
      </Group>

    </div>
  )
}
