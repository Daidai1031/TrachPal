import { useEffect, useRef } from 'react'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { useStore } from '../store/configurationStore'
import type { StageId } from '../types/configuration'
import { Button } from './ui/primitives'
import { ProjectSetup } from '../pages/ProjectSetup'
import { ModelSetup } from '../pages/ModelSetup'
import { ClinicalPlacement } from '../pages/ClinicalPlacement'
import { KitCustomization } from '../pages/KitCustomization'
import { ReviewExport } from '../pages/ReviewExport'
import { activeSites } from '../lib/readiness'

const STAGES: { id: StageId; short: string; title: string }[] = [
  { id: 1, short: 'Project', title: 'Create project' },
  { id: 2, short: 'Model', title: 'Set up model' },
  { id: 3, short: 'Placement', title: 'Confirm placement' },
  { id: 4, short: 'Kit', title: 'Customize kit' },
  { id: 5, short: 'Review', title: 'Review & print' },
]

function useStageComplete() {
  const c = useStore((s) => s.config)
  return (id: StageId) => {
    if (id === 1) return c.projectName.trim().length > 0
    if (id === 3) return activeSites(c).every((s) => c.placement[s].status === 'confirmed_demo')
    return false
  }
}

function StageNav() {
  const stage = useStore((s) => s.stage)
  const setStage = useStore((s) => s.setStage)
  const complete = useStageComplete()
  return (
    <nav aria-label="Workflow stages" className="border-b border-line px-3 pt-3">
      <ol className="flex">
        {STAGES.map((s) => {
          const active = s.id === stage
          const done = !active && complete(s.id)
          return (
            <li key={s.id} className="flex-1">
              <button
                type="button"
                onClick={() => setStage(s.id)}
                aria-current={active ? 'step' : undefined}
                title={s.title}
                className={`relative flex w-full flex-col items-start gap-0.5 px-1.5 pb-2.5 pt-1 text-left transition-colors ${
                  active ? 'text-ink' : 'text-subtle hover:text-ink'
                }`}
              >
                <span className={`flex items-center gap-1 text-[10.5px] font-semibold tabular-nums ${active ? 'text-accent' : ''}`}>
                  {String(s.id).padStart(2, '0')}
                  {done && <Check className="size-3 text-accent" />}
                </span>
                <span className="text-xs font-medium">{s.short}</span>
                <span
                  className={`absolute inset-x-1.5 -bottom-px h-0.5 rounded-full transition-colors ${active ? 'bg-accent' : 'bg-transparent'}`}
                />
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

export function ConfiguratorSidebar() {
  const stage = useStore((s) => s.stage)
  const setStage = useStore((s) => s.setStage)
  const scroller = useRef<HTMLDivElement>(null)

  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 })
  }, [stage])

  const prev = stage > 1 ? STAGES[stage - 2] : null
  const next = stage < 5 ? STAGES[stage] : null

  return (
    <aside className="flex min-h-0 w-full flex-col border-line bg-white lg:w-[420px] lg:shrink-0 lg:border-l xl:w-[440px]">
      <StageNav />
      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
        {stage === 1 && <ProjectSetup />}
        {stage === 2 && <ModelSetup />}
        {stage === 3 && <ClinicalPlacement />}
        {stage === 4 && <KitCustomization />}
        {stage === 5 && <ReviewExport />}
      </div>
      <footer className="flex items-center justify-between gap-2 border-t border-line px-5 py-3">
        {prev ? (
          <Button variant="ghost" onClick={() => setStage(prev.id)}>
            <ArrowLeft className="size-3.5" />
            {prev.short}
          </Button>
        ) : (
          <span />
        )}
        {next && (
          <Button variant="primary" onClick={() => setStage(next.id)}>
            Continue to {next.title.toLowerCase()}
            <ArrowRight className="size-3.5" />
          </Button>
        )}
      </footer>
    </aside>
  )
}
