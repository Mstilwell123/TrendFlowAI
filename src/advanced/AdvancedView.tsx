import { useState } from 'react'
import { useDemo } from '../demo/DemoProvider'
import { formatClock } from '../demo/format'
import type { SeriesKey } from '../demo/data'
import { HooksTable } from './HooksTable'
import { Pipeline } from './Pipeline'
import { PlatformCharts } from './PlatformCharts'
import { RetentionChart } from './RetentionChart'

export function AdvancedView() {
  const demo = useDemo()
  const [highlight, setHighlight] = useState<SeriesKey | null>(null)

  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-6">
      <div
        data-testid="demo-banner"
        className="flex items-start gap-3 rounded-2xl border border-[#3dcec2]/35 bg-[#142420] px-4 py-3"
      >
        <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-[#3dcec2]" aria-hidden="true" />
        <div>
          <p className="font-semibold text-studio-text">Demo Mode · Simulated Data</p>
          <p className="text-sm text-studio-muted">
            Charts, hooks, and the pipeline use a sample run. Approvals and the demo share follow Simple.
          </p>
        </div>
      </div>

      <section className="mt-4 rounded-[24px] border border-white/10 bg-studio-card px-4 py-4" data-testid="session-strip">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#3dcec2]">This session</p>
        <h1 className="mt-1 font-serif text-3xl text-studio-text">{sessionTitle(demo.phase, demo.approvedCount, demo.recordingSeconds)}</h1>
        <p className="mt-1 text-sm text-studio-muted">{sessionDetail(demo)}</p>
      </section>

      <nav aria-label="Dashboard sections" className="mt-4 flex flex-wrap gap-2">
        <Jump href="#retention">Retention curves</Jump>
        <Jump href="#hooks">Best-performing hooks</Jump>
        <Jump href="#platforms">Platform breakdown</Jump>
        <Jump href="#pipeline">Pipeline status</Jump>
      </nav>

      <div className="mt-8 space-y-12">
        <RetentionChart highlight={highlight} onHighlight={setHighlight} />
        <HooksTable highlight={highlight} onHighlight={setHighlight} />
        <PlatformCharts />
        <Pipeline />
      </div>
    </div>
  )
}

function Jump({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} className="rounded-full border border-white/10 px-3 py-1.5 text-sm text-studio-muted hover:text-studio-text">
      {children}
    </a>
  )
}

function sessionTitle(phase: string, approved: number, seconds: number) {
  if (phase === 'recording') return `Recording · ${formatClock(seconds)}`
  if (phase === 'processing') return 'Picking the best moments'
  if (phase === 'review') return approved > 0 ? `${approved} approved` : 'Waiting for an approval'
  if (phase === 'published') return 'Queued in demo mode'
  return 'Sample run is ready'
}

function sessionDetail(demo: ReturnType<typeof useDemo>) {
  if (demo.phase === 'recording') return 'Capture is live. Finish the take in Simple whenever you want.'
  if (demo.phase === 'processing') return 'The take is in. Short clips are being marked.'
  if (demo.phase === 'review') {
    return demo.approvedTitles.length
      ? demo.approvedTitles.join(' · ')
      : 'Approve a clip in Simple and the queue updates here.'
  }
  if (demo.phase === 'published') {
    return `${demo.approvedTitles.join(' · ')} · ${demo.stamps.published ?? ''} · Nothing was posted publicly.`
  }
  return 'No session yet. Retention, hooks, platforms, and the pipeline below are filled with this morning’s sample.'
}
