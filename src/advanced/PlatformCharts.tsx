import { useState } from 'react'
import { PLATFORMS, type PlatformStat } from '../demo/data'
import { useDemo } from '../demo/DemoProvider'
import { cn, formatPercent, formatViews } from '../demo/format'

type PlatformId = PlatformStat['id']

export function PlatformCharts() {
  const { published, approvedCount } = useDemo()
  const [active, setActive] = useState<PlatformId | null>('tiktok')

  function select(id: PlatformId) {
    setActive((current) => (current === id ? null : id))
  }

  const focus = PLATFORMS.find((platform) => platform.id === active)

  return (
    <section id="platforms" aria-labelledby="platforms-heading" data-testid="platform-charts">
      <h2 id="platforms-heading" className="font-serif text-3xl text-studio-text">
        Platform Breakdown
      </h2>
      <p className="mt-1 max-w-3xl text-sm text-studio-muted">
        Simulated views, engagement rate, and readiness for TikTok, Instagram Reels, YouTube Shorts, and Facebook Reels.
      </p>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <BarCard
          title="Views"
          caption="Sample run"
          active={active}
          onSelect={select}
          rows={PLATFORMS.map((platform) => ({
            id: platform.id,
            name: platform.name,
            value: platform.views,
            label: formatViews(platform.views),
            color: platform.color,
          }))}
        />
        <BarCard
          title="Engagement rate"
          caption="Likes, comments, and shares"
          active={active}
          onSelect={select}
          rows={PLATFORMS.map((platform) => ({
            id: platform.id,
            name: platform.name,
            value: platform.engagement,
            label: formatPercent(platform.engagement),
            color: platform.color,
          }))}
        />
        <BarCard
          title="Readiness"
          caption="How ready a demo share is"
          scale={100}
          active={active}
          onSelect={select}
          rows={PLATFORMS.map((platform) => ({
            id: platform.id,
            name: platform.name,
            value: platform.readiness,
            label: formatPercent(platform.readiness),
            color: platform.color,
          }))}
        />
      </div>
      <p className="mt-4 text-sm text-studio-muted">
        {focus ? (
          <>
            <span className="font-semibold text-studio-text">{focus.name}.</span> {focus.note}
          </>
        ) : (
          'Select a platform to read the note.'
        )}
        {published
          ? ` This session queued ${approvedCount} clip${approvedCount === 1 ? '' : 's'} for TikTok in demo mode. The counts above stay on the sample run.`
          : ' Counts are from the sample run. A demo share does not add public views.'}
      </p>
    </section>
  )
}

interface BarRow {
  id: PlatformId
  name: string
  value: number
  label: string
  color: string
}

function BarCard({
  title,
  caption,
  rows,
  active,
  onSelect,
  scale,
}: {
  title: string
  caption: string
  rows: BarRow[]
  active: PlatformId | null
  onSelect: (id: PlatformId) => void
  scale?: number
}) {
  const max = scale ?? Math.max(...rows.map((row) => row.value))
  return (
    <div className="rounded-[24px] border border-white/10 bg-studio-card p-4">
      <h3 className="text-lg font-semibold text-studio-text">{title}</h3>
      <p className="text-xs text-studio-muted">{caption}</p>
      <ul className="mt-4 space-y-3">
        {rows.map((row) => {
          const width = Math.max(4, (row.value / max) * 100)
          const dim = active != null && active !== row.id
          return (
            <li key={row.id}>
              <button
                type="button"
                aria-pressed={active === row.id}
                onClick={() => onSelect(row.id)}
                className={cn('w-full text-left', dim && 'opacity-40')}
              >
                <span className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="text-studio-text">{row.name}</span>
                  <span className="tabular-nums font-semibold text-studio-text">{row.label}</span>
                </span>
                <span className="mt-1.5 block h-2.5 rounded-full bg-white/10">
                  <span className="block h-full rounded-full" style={{ width: `${width}%`, background: row.color }} />
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
