import { HOOKS, type SeriesKey } from '../demo/data'
import { useDemo } from '../demo/DemoProvider'
import { cn, formatPercent, formatWatch } from '../demo/format'

interface HooksTableProps {
  highlight: SeriesKey | null
  onHighlight: (key: SeriesKey | null) => void
}

export function HooksTable({ highlight, onHighlight }: HooksTableProps) {
  const { clips } = useDemo()

  return (
    <section id="hooks" aria-labelledby="hooks-heading" data-testid="hooks-table">
      <h2 id="hooks-heading" className="font-serif text-3xl text-studio-text">
        Best-Performing Hooks
      </h2>
      <p className="mt-1 max-w-3xl text-sm text-studio-muted">
        Ranked by how many people are still watching at 3 seconds. The first three rows are today's sample clips, and their status follows Simple.
      </p>
      <div className="mt-4 overflow-x-auto rounded-[24px] border border-white/10 bg-studio-card">
        <table className="w-full min-w-[820px] text-left text-sm">
          <caption className="sr-only">Top opening hooks by 3-second hold</caption>
          <thead className="text-xs uppercase tracking-wide text-studio-muted">
            <tr className="border-b border-white/10">
              <th className="px-4 py-3 font-medium">Rank</th>
              <th className="px-4 py-3 font-medium">Opening hook</th>
              <th className="px-4 py-3 font-medium">3s hold</th>
              <th className="px-4 py-3 font-medium">Avg watch</th>
              <th className="px-4 py-3 font-medium">Completion</th>
              <th className="px-4 py-3 font-medium">Why it works</th>
              <th className="px-4 py-3 font-medium">This session</th>
            </tr>
          </thead>
          <tbody>
            {HOOKS.map((hook, index) => {
              const status = hook.clipId ? clips.find((clip) => clip.id === hook.clipId)?.status ?? 'pending' : 'archived'
              const selected = hook.clipId != null && highlight === hook.clipId
              return (
                <tr
                  key={hook.id}
                  className={cn('border-b border-white/5 last:border-0', selected && 'bg-white/5')}
                >
                  <td className="px-4 py-4 font-semibold tabular-nums text-studio-text">{index + 1}</td>
                  <td className="px-4 py-4">
                    {hook.clipId ? (
                      <button
                        type="button"
                        aria-pressed={selected}
                        onClick={() => onHighlight(selected ? null : hook.clipId)}
                        className="text-left font-medium text-studio-text underline-offset-4 hover:underline"
                      >
                        “{hook.opening}”
                      </button>
                    ) : (
                      <p className="font-medium text-studio-text">“{hook.opening}”</p>
                    )}
                    <p className="mt-1 text-xs text-studio-muted">{hook.title}</p>
                  </td>
                  <td className="px-4 py-4 font-semibold tabular-nums text-[#3dcec2]">{formatPercent(hook.hold3)}</td>
                  <td className="px-4 py-4 tabular-nums text-studio-text">{formatWatch(hook.avgWatchSec)}</td>
                  <td className="px-4 py-4 tabular-nums text-studio-text">{formatPercent(hook.completion)}</td>
                  <td className="max-w-xs px-4 py-4 text-studio-muted">{hook.why}</td>
                  <td className="px-4 py-4">
                    <Status status={status} />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function Status({ status }: { status: 'pending' | 'approved' | 'skipped' | 'archived' }) {
  const label = {
    pending: 'Not reviewed',
    approved: 'Approved',
    skipped: 'Skipped',
    archived: 'Earlier demo',
  }[status]
  const tone = {
    pending: 'bg-white/5 text-studio-muted',
    approved: 'bg-emerald-300/15 text-emerald-200',
    skipped: 'bg-white/5 text-studio-muted',
    archived: 'bg-white/5 text-studio-muted',
  }[status]
  return <span className={cn('inline-flex rounded-full px-2.5 py-1 text-xs font-semibold', tone)}>{label}</span>
}
