import { useMemo, useState } from 'react'
import { AlertTriangle, Check, CircleSlash, Download, FileBox, FileJson } from 'lucide-react'
import { useStore } from '../store/configurationStore'
import { getReadiness, plannedOutputs, type CheckState } from '../lib/readiness'
import { buildExport, downloadConfigurationJson } from '../lib/exportJson'
import { ConfigurationSummary } from '../components/ConfigurationSummary'
import { PrintDispatch } from '../components/PrintDispatch'
import { Badge, Button, Group, StageHeading } from '../components/ui/primitives'
import { InfoTip } from '../components/ui/InfoTip'

const CHECK_ICON: Record<CheckState, typeof Check> = { ok: Check, blocked: CircleSlash, warn: AlertTriangle }
const CHECK_COLOR: Record<CheckState, string> = { ok: 'text-accent', blocked: 'text-accent-strong', warn: 'text-warn' }

export function ReviewExport() {
  const config = useStore((s) => s.config)
  const uploadAvailable = useStore((s) => s.uploadedGeometry !== null)
  const setStage = useStore((s) => s.setStage)
  const readiness = useMemo(() => getReadiness(config, uploadAvailable), [config, uploadAvailable])
  const outputs = useMemo(() => plannedOutputs(config), [config])
  const [showJson, setShowJson] = useState(false)
  const json = useMemo(() => (showJson ? JSON.stringify(buildExport(config, uploadAvailable), null, 2) : ''), [showJson, config, uploadAvailable])

  return (
    <div>
      <StageHeading eyebrow="Stage 05" title="Review & print">
        Check the configuration, download it as JSON, then send the parts to a printer. Printing is simulated, and CAD/STL
        generation is not part of this prototype.
      </StageHeading>

      <div
        className={`mb-5 rounded-lg border p-3.5 ${
          readiness.ready ? 'border-accent/30 bg-accent-soft' : 'border-warn/40 bg-orange-soft'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div
            className={`flex items-center gap-1 text-[13px] font-semibold ${readiness.ready ? 'text-accent-strong' : 'text-warn-ink'}`}
          >
            {readiness.ready ? 'Ready for fabrication (simulated)' : 'Not ready for fabrication'}
            <InfoTip>
              {readiness.ready
                ? 'All active sites have a demo confirmation. This is not a clinical approval.'
                : 'Clinical placement must be confirmed for every active site before the kit can be marked ready.'}
            </InfoTip>
          </div>
          <span className="inline-flex h-5 items-center rounded border border-current/30 bg-white/70 px-1.5 text-[10.5px] font-medium text-warn-ink">
            Simulated
          </span>
        </div>
        <ul className="mt-2.5 space-y-1.5">
          {readiness.checks.map((ch) => {
            const Icon = CHECK_ICON[ch.state]
            return (
              <li key={ch.id} className="flex gap-2 text-xs">
                <Icon className={`mt-0.5 size-3.5 shrink-0 ${CHECK_COLOR[ch.state]}`} />
                <div>
                  <span className="font-medium text-ink">{ch.label}</span>
                  <span className="text-muted"> · {ch.detail}</span>
                </div>
              </li>
            )
          })}
        </ul>
        {!readiness.ready && (
          <Button size="sm" className="mt-3" onClick={() => setStage(3)}>
            Go to placement review
          </Button>
        )}
      </div>

      <Group title="Configuration summary">
        <ConfigurationSummary config={config} />
      </Group>

      <Group
        title="Export package"
        info="STL files are listed as planned outputs. True CAD/STL generation from Grasshopper is coming soon and is not simulated here. Only the configuration JSON is available."
        aside={<span className="text-[11px] text-subtle">{outputs.length} files</span>}>
        <ul className="divide-y divide-line rounded-lg border border-line">
          {outputs.map((o) => (
            <li key={o.file} className="flex items-center gap-3 px-3.5 py-2.5">
              {o.kind === 'json' ? (
                <FileJson className="size-4 shrink-0 text-accent" />
              ) : (
                <FileBox className="size-4 shrink-0 text-subtle" />
              )}
              <div className="min-w-0 flex-1">
                <div className={`truncate font-mono text-[11.5px] ${o.kind === 'json' ? 'text-ink' : 'text-muted'}`}>{o.file}</div>
                <div className="text-[11px] text-subtle">{o.description}</div>
              </div>
              {o.kind === 'json' ? <Badge tone="accent">Available</Badge> : <Badge>Coming soon</Badge>}
            </li>
          ))}
        </ul>
        <div className="mt-3 flex gap-2">
          <Button className="flex-1" onClick={() => downloadConfigurationJson(config, uploadAvailable)}>
            <Download className="size-3.5" />
            Download JSON
          </Button>
          <Button variant="ghost" onClick={() => setShowJson((v) => !v)}>
            {showJson ? 'Hide preview' : 'Preview'}
          </Button>
        </div>
        {showJson && (
          <pre className="mt-2 max-h-72 overflow-auto rounded-md border border-line bg-canvas p-3 font-mono text-[10.5px] leading-relaxed text-ink">
            {json}
          </pre>
        )}
      </Group>

      <PrintDispatch outputs={outputs} ready={readiness.ready} />
    </div>
  )
}
