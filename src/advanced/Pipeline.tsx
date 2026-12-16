import { ChevronDown } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useDemo } from '../demo/DemoProvider'
import { cn } from '../demo/format'
import { deriveStages, simulationFrames, type StageId, type StageStatus, type StageView } from '../demo/pipeline'

export function Pipeline() {
  const demo = useDemo()
  const frames = useMemo(() => simulationFrames(), [])
  const [simIndex, setSimIndex] = useState<number | null>(null)
  const [openId, setOpenId] = useState<StageId | null>('flag')

  const settled = deriveStages({
    phase: demo.phase,
    recordingSeconds: demo.recordingSeconds,
    approvedCount: demo.approvedCount,
    approvedTitles: demo.approvedTitles,
    stamps: demo.stamps,
  })
  const shown = simIndex == null ? settled : frames[simIndex] ?? settled
  const running = shown.find((stage) => stage.status === 'running')

  useEffect(() => {
    if (simIndex == null) return
    const delay = simIndex >= frames.length - 1 ? 1200 : 900
    const id = window.setTimeout(() => {
      setSimIndex((current) => {
        if (current == null) return null
        if (current >= frames.length - 1) return null
        return current + 1
      })
    }, delay)
    return () => window.clearTimeout(id)
  }, [simIndex, frames.length])

  useEffect(() => {
    if (simIndex == null) return
    const live = frames[simIndex]?.find((stage) => stage.status === 'running')
    if (live) setOpenId(live.id)
  }, [simIndex, frames])

  const queueNote =
    demo.phase === 'sample'
      ? '2 in the morning sample'
      : demo.approvedCount === 1
        ? '1 this session'
        : `${demo.approvedCount} this session`

  return (
    <section id="pipeline" aria-labelledby="pipeline-heading" data-testid="pipeline">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="pipeline-heading" className="font-serif text-3xl text-studio-text">
            Pipeline Status
          </h2>
          <p className="mt-1 text-sm text-studio-muted">
            OBS Capture → OpusClip → Creative Director Flagging → Bulk Publish
          </p>
          <p className="mt-2 text-sm text-studio-text">
            1 capture → 10 candidate clips → 3 flagged green / 5 yellow / 2 rejected → approved queue ({queueNote})
          </p>
        </div>
        <button
          type="button"
          data-testid="simulate-pipeline"
          disabled={simIndex != null}
          onClick={() => setSimIndex(0)}
          className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#3dcec2] px-5 text-sm font-semibold text-[#10211e] disabled:opacity-60"
        >
          {simIndex == null ? 'Simulate Pipeline Run' : 'Simulating…'}
        </button>
      </div>
      <p className="mt-3 text-sm text-studio-muted" aria-live="polite">
        {simIndex != null
          ? `Simulating a sample run${running ? ` · ${running.name} is running` : ' · run complete'}. Your session returns when it finishes.`
          : demo.phase === 'sample'
            ? 'Showing a finished sample from 9:14 AM. Start a session in Simple and this tracker follows along.'
            : 'Showing this session. Approvals and the demo share update the last stage.'}
      </p>
      <ol className="mt-4 space-y-3">
        {shown.map((stage, index) => (
          <li key={stage.id}>
            <StageRow
              stage={stage}
              index={index}
              open={openId === stage.id}
              onToggle={() => setOpenId((current) => (current === stage.id ? null : stage.id))}
            />
          </li>
        ))}
      </ol>
    </section>
  )
}

function StageRow({
  stage,
  index,
  open,
  onToggle,
}: {
  stage: StageView
  index: number
  open: boolean
  onToggle: () => void
}) {
  return (
    <div className="rounded-[22px] border border-white/10 bg-studio-card">
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className="flex w-full flex-wrap items-center gap-3 px-4 py-4 text-left"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-sm font-semibold text-studio-text">
          {index + 1}
        </span>
        <span className="min-w-[12rem] flex-1">
          <span className="block font-semibold text-studio-text">{stage.name}</span>
          <span className="block text-xs text-studio-muted">{stage.time}</span>
        </span>
        <span className="text-sm text-studio-text">{stage.metric}</span>
        <StatusBadge status={stage.status} />
        <ChevronDown className={cn('h-4 w-4 text-studio-muted transition', open && 'rotate-180')} aria-hidden="true" />
      </button>
      {open && (
        <div className="border-t border-white/10 px-4 py-4 pl-16">
          <p className="text-sm text-studio-text">{stage.note}</p>
          {stage.details.length > 0 && (
            <dl className="mt-3 grid gap-2 sm:grid-cols-2">
              {stage.details.map((detail) => (
                <div key={detail.label}>
                  <dt className="text-xs uppercase tracking-wide text-studio-muted">{detail.label}</dt>
                  <dd className="text-sm text-studio-text">{detail.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      )}
    </div>
  )
}

function StatusBadge({ status }: { status: StageStatus }) {
  const label = { waiting: 'Waiting', running: 'Running', done: 'Done', ready: 'Ready' }[status]
  const tone = {
    waiting: 'bg-white/5 text-studio-muted',
    running: 'bg-amber-200/15 text-amber-100',
    done: 'bg-emerald-300/15 text-emerald-200',
    ready: 'bg-[#3dcec2]/15 text-[#b7fff6]',
  }[status]
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold', tone)}>
      {status === 'running' && <span className="rec-dot h-1.5 w-1.5 rounded-full bg-amber-200" aria-hidden="true" />}
      {label}
    </span>
  )
}
