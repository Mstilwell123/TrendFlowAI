import { useState, type MouseEvent } from 'react'
import { SERIES, seriesByKey, type SeriesKey } from '../demo/data'
import { cn, formatPercent } from '../demo/format'

const VB_W = 720
const VB_H = 320
const PAD = { l: 44, r: 14, t: 22, b: 32 }
const INNER_W = VB_W - PAD.l - PAD.r
const INNER_H = VB_H - PAD.t - PAD.b

function xAt(second: number) {
  return PAD.l + (second / 60) * INNER_W
}

function yAt(value: number) {
  return PAD.t + (1 - value / 100) * INNER_H
}

function linePath(values: number[]) {
  return values
    .map((value, second) => `${second === 0 ? 'M' : 'L'}${xAt(second).toFixed(1)},${yAt(value).toFixed(1)}`)
    .join(' ')
}

interface RetentionChartProps {
  highlight: SeriesKey | null
  onHighlight: (key: SeriesKey | null) => void
}

export function RetentionChart({ highlight, onHighlight }: RetentionChartProps) {
  const [hidden, setHidden] = useState<Partial<Record<SeriesKey, boolean>>>({})
  const [hover, setHover] = useState<number | null>(3)
  const benchmarkHold = seriesByKey('benchmark').hold3

  function timeFromEvent(event: MouseEvent<SVGSVGElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    if (rect.width === 0) return 3
    const px = ((event.clientX - rect.left) / rect.width) * VB_W
    const second = Math.round(((px - PAD.l) / INNER_W) * 60)
    return Math.max(0, Math.min(60, second))
  }

  function opacityFor(key: SeriesKey) {
    if (hidden[key]) return 0
    if (!highlight || highlight === key) return 1
    return key === 'benchmark' ? 0.45 : 0.18
  }

  const activeSecond = hover ?? 3

  return (
    <section id="retention" aria-labelledby="retention-heading" data-testid="retention-chart">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="retention-heading" className="font-serif text-3xl text-studio-text">
            Retention Curves
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-studio-muted">
            0s–60s for the three sample clips against a benchmark. The gold line is the 3-second hook. Dots mark the steepest drop after that.
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {SERIES.map((series) => {
          const delta = Math.round(series.hold3 - benchmarkHold)
          const selected = highlight === series.key
          return (
            <button
              key={series.key}
              type="button"
              aria-pressed={selected}
              onClick={() => onHighlight(selected ? null : series.key)}
              className={cn(
                'rounded-2xl border px-3 py-3 text-left',
                selected ? 'border-white/40 bg-white/10' : 'border-white/10 bg-studio-card',
              )}
            >
              <span className="flex items-center gap-2 text-xs text-studio-muted">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: series.color }} />
                {series.name}
              </span>
              <span className="mt-1 block text-2xl font-semibold tabular-nums text-studio-text">
                {formatPercent(series.hold3)}
              </span>
              <span className="text-xs text-studio-muted">
                {series.key === 'benchmark' ? '3-second hook · baseline' : `3-second hook · ${delta > 0 ? '+' : ''}${delta} pts`}
              </span>
            </button>
          )
        })}
      </div>

      <div className="mt-4 rounded-[24px] border border-white/10 bg-studio-card p-3 sm:p-4">
        <div className="aspect-[720/320] w-full">
          <svg
            viewBox={`0 0 ${VB_W} ${VB_H}`}
            preserveAspectRatio="none"
            className="h-full w-full"
            role="img"
            aria-label="Retention from 0 to 60 seconds. Benchmark, Three mistakes, The morning, and The quiet win."
            tabIndex={0}
            onMouseMove={(event) => setHover(timeFromEvent(event))}
            onMouseLeave={() => setHover(3)}
            onKeyDown={(event) => {
              if (event.key === 'ArrowRight') setHover((current) => Math.min(60, (current ?? 3) + 1))
              if (event.key === 'ArrowLeft') setHover((current) => Math.max(0, (current ?? 3) - 1))
            }}
          >
            {[0, 25, 50, 75, 100].map((tick) => (
              <g key={tick}>
                <line
                  x1={PAD.l}
                  x2={VB_W - PAD.r}
                  y1={yAt(tick)}
                  y2={yAt(tick)}
                  stroke="#2c3c37"
                />
                <text x="0" y={yAt(tick) + 4} fill="#c5d4ce" fontSize="11">
                  {tick}%
                </text>
              </g>
            ))}
            {[0, 15, 30, 45, 60].map((second) => (
              <text key={second} x={xAt(second) - 8} y={VB_H - 8} fill="#c5d4ce" fontSize="11">
                {second}s
              </text>
            ))}
            <line x1={xAt(3)} x2={xAt(3)} y1={PAD.t} y2={PAD.t + INNER_H} stroke="#e6c57a" strokeDasharray="4 4" />
            <text x={xAt(3) + 6} y={PAD.t + 12} fill="#e6c57a" fontSize="12">
              3s hook
            </text>
            {SERIES.map((series) => (
              <path
                key={series.key}
                d={linePath(series.values)}
                fill="none"
                stroke={series.color}
                strokeWidth={highlight === series.key ? 3.5 : 2.25}
                strokeDasharray={series.dashed ? '6 5' : undefined}
                strokeLinejoin="round"
                strokeLinecap="round"
                opacity={opacityFor(series.key)}
              />
            ))}
            {SERIES.map((series) =>
              hidden[series.key] ? null : (
                <circle
                  key={`${series.key}-drop`}
                  cx={xAt(series.drop.t)}
                  cy={yAt(series.drop.y)}
                  r={highlight === series.key ? 6 : 4.5}
                  fill={series.color}
                  stroke="#101614"
                  strokeWidth="2"
                  opacity={opacityFor(series.key)}
                />
              ),
            )}
            <line
              x1={xAt(activeSecond)}
              x2={xAt(activeSecond)}
              y1={PAD.t}
              y2={PAD.t + INNER_H}
              stroke="#f4f1ea"
              strokeOpacity="0.35"
            />
            {SERIES.map((series) =>
              hidden[series.key] ? null : (
                <circle
                  key={`${series.key}-hover`}
                  cx={xAt(activeSecond)}
                  cy={yAt(series.values[activeSecond] ?? 0)}
                  r="3.5"
                  fill={series.color}
                  opacity={opacityFor(series.key)}
                />
              ),
            )}
          </svg>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {SERIES.map((series) => {
            const visible = !hidden[series.key]
            return (
              <button
                key={series.key}
                type="button"
                aria-pressed={visible}
                onClick={() => setHidden((current) => ({ ...current, [series.key]: visible }))}
                className={cn(
                  'inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold',
                  visible ? 'border-white/15 text-studio-text' : 'border-white/5 text-studio-muted line-through',
                )}
              >
                <span className="h-2 w-2 rounded-full" style={{ background: series.color }} />
                {series.name}
              </button>
            )
          })}
          <p className="ml-auto self-center text-sm tabular-nums text-studio-muted">{activeSecond}s</p>
        </div>
        <dl className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {SERIES.map((series) => (
            <div key={series.key} className="flex items-baseline justify-between gap-3 text-sm">
              <dt className="text-studio-muted">{series.name}</dt>
              <dd className="font-semibold tabular-nums text-studio-text">
                {formatPercent(series.values[activeSecond] ?? 0)}
              </dd>
            </div>
          ))}
        </dl>
        <ul className="mt-4 grid gap-2 text-sm text-studio-muted sm:grid-cols-3">
          {SERIES.filter((series) => series.key !== 'benchmark').map((series) => (
            <li key={series.key}>
              <span className="text-studio-text">{series.name}</span> drops fastest at {series.drop.t}s, down to{' '}
              {formatPercent(series.drop.y)}.
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
