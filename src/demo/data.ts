export type ClipId = 'morning' | 'mistakes' | 'quiet'
export type ClipStatus = 'pending' | 'approved' | 'skipped'
export type Step = 'welcome' | 'recording' | 'processing' | 'review' | 'done'
export type SeriesKey = 'benchmark' | ClipId

export const PROCESSING_MS = 2600

export interface SampleClip {
  id: ClipId
  title: string
  openingLine: string
  durationSec: number
  simpleNote: string
  hookNote: string
  avgWatchSec: number
  completion: number
  captions: string[]
  gradientFrom: string
  gradientTo: string
  knots: ReadonlyArray<readonly [number, number]>
}

export const CLIPS: SampleClip[] = [
  {
    id: 'morning',
    title: 'The 8-second morning',
    openingLine: 'Stop scrolling — your morning already decided your day.',
    durationSec: 24,
    simpleNote: 'It starts with a promise people feel right away.',
    hookNote: 'It names a feeling before the tip, so more people stay past the opening.',
    avgWatchSec: 16.4,
    completion: 41,
    captions: [
      'Stop scrolling.',
      'Your morning decided the day.',
      'One small change first.',
      "That's the whole idea.",
    ],
    gradientFrom: '#f6d7bf',
    gradientTo: '#c4553a',
    knots: [
      [0, 100],
      [3, 78],
      [8, 67],
      [12, 49],
      [20, 38],
      [35, 25],
      [60, 13],
    ],
  },
  {
    id: 'mistakes',
    title: 'Three mistakes, one fix',
    openingLine: 'Most people mess this up in the first three seconds.',
    durationSec: 31,
    simpleNote: 'A clear list makes people stay to hear the last one.',
    hookNote: 'A numbered promise in the first line makes people wait for the last item.',
    avgWatchSec: 19.2,
    completion: 48,
    captions: [
      'They mess this up.',
      'Right at the start.',
      'Three mistakes.',
      'And one fix.',
    ],
    gradientFrom: '#d7f0ea',
    gradientTo: '#0e6e68',
    knots: [
      [0, 100],
      [3, 84],
      [12, 74],
      [20, 66],
      [26, 47],
      [40, 33],
      [60, 18],
    ],
  },
  {
    id: 'quiet',
    title: 'The quiet win',
    openingLine: "Nobody clapped. That's how I knew it worked.",
    durationSec: 18,
    simpleNote: 'A small surprise at the start makes people lean in.',
    hookNote: 'The surprise in the first line makes people lean in to hear why.',
    avgWatchSec: 12.1,
    completion: 36,
    captions: [
      'Nobody clapped.',
      "That's how I knew it worked.",
      'Quiet wins still count.',
      'Tell someone yours.',
    ],
    gradientFrom: '#f8e7c4',
    gradientTo: '#8d6232',
    knots: [
      [0, 100],
      [3, 71],
      [7, 60],
      [11, 41],
      [18, 30],
      [30, 20],
      [60, 9],
    ],
  },
]

const BENCHMARK_KNOTS: ReadonlyArray<readonly [number, number]> = [
  [0, 100],
  [3, 62],
  [8, 51],
  [15, 40],
  [30, 28],
  [45, 20],
  [60, 14],
]

function round1(n: number) {
  return Math.round(n * 10) / 10
}

export function sampleKnots(knots: ReadonlyArray<readonly [number, number]>): number[] {
  const values: number[] = []
  for (let t = 0; t <= 60; t += 1) {
    let y = knots[0][1]
    for (let i = 0; i < knots.length - 1; i += 1) {
      const [t0, y0] = knots[i]
      const [t1, y1] = knots[i + 1]
      if (t >= t0 && t <= t1) {
        const u = t1 === t0 ? 0 : (t - t0) / (t1 - t0)
        const s = u * u * (3 - 2 * u)
        y = y0 + (y1 - y0) * s
        break
      }
    }
    values.push(round1(y))
  }
  return values
}

export function steepestDrop(values: number[], startT = 6, window = 4) {
  let worstT = startT + window
  let worstDelta = 0
  for (let t = startT + window; t < values.length; t += 1) {
    const delta = values[t] - values[t - window]
    if (delta < worstDelta) {
      worstDelta = delta
      worstT = t
    }
  }
  return { t: worstT, y: values[worstT], delta: worstDelta }
}

export interface RetentionSeries {
  key: SeriesKey
  name: string
  color: string
  dashed?: boolean
  values: number[]
  hold3: number
  drop: { t: number; y: number; delta: number }
}

function makeSeries(
  key: SeriesKey,
  name: string,
  color: string,
  knots: ReadonlyArray<readonly [number, number]>,
  dashed = false,
): RetentionSeries {
  const values = sampleKnots(knots)
  return {
    key,
    name,
    color,
    dashed,
    values,
    hold3: values[3],
    drop: steepestDrop(values),
  }
}

export const SERIES: RetentionSeries[] = [
  makeSeries('benchmark', 'Benchmark', '#9eb0a8', BENCHMARK_KNOTS, true),
  makeSeries('mistakes', 'Three mistakes', '#3dcec2', CLIPS[1].knots),
  makeSeries('morning', 'The morning', '#f0a48f', CLIPS[0].knots),
  makeSeries('quiet', 'The quiet win', '#e6c57a', CLIPS[2].knots),
]

export function seriesByKey(key: SeriesKey) {
  const found = SERIES.find((series) => series.key === key)
  if (!found) throw new Error(`Missing series ${key}`)
  return found
}

export interface HookRow {
  id: string
  clipId: ClipId | null
  title: string
  opening: string
  hold3: number
  avgWatchSec: number
  completion: number
  why: string
  archived: boolean
}

const clipHooks: HookRow[] = CLIPS.map((clip) => {
  const series = seriesByKey(clip.id)
  return {
    id: clip.id,
    clipId: clip.id,
    title: clip.title,
    opening: clip.openingLine,
    hold3: series.hold3,
    avgWatchSec: clip.avgWatchSec,
    completion: clip.completion,
    why: clip.hookNote,
    archived: false,
  }
})

const archivedHooks: HookRow[] = [
  {
    id: 'seven-days',
    clipId: null,
    title: 'Earlier demo',
    opening: 'I tried this for 7 days and threw the rest out.',
    hold3: 69,
    avgWatchSec: 14.8,
    completion: 33,
    why: 'A short time-box makes the promise feel easy to try.',
    archived: true,
  },
  {
    id: 'phone',
    clipId: null,
    title: 'Earlier demo',
    opening: 'Your phone is not the problem.',
    hold3: 64,
    avgWatchSec: 11.6,
    completion: 29,
    why: 'A gentle contradiction stops the scroll without shouting.',
    archived: true,
  },
]

export const HOOKS: HookRow[] = [...clipHooks, ...archivedHooks].sort((a, b) => b.hold3 - a.hold3)

export interface PlatformStat {
  id: 'tiktok' | 'instagram' | 'youtube' | 'facebook'
  name: string
  views: number
  engagement: number
  readiness: number
  note: string
  color: string
}

export const PLATFORMS: PlatformStat[] = [
  {
    id: 'tiktok',
    name: 'TikTok',
    views: 48200,
    engagement: 6.8,
    readiness: 92,
    note: 'Fastest open. This is the share button on the guided screen.',
    color: '#3dcec2',
  },
  {
    id: 'instagram',
    name: 'Instagram Reels',
    views: 21400,
    engagement: 4.9,
    readiness: 78,
    note: 'Steady saves. The opening still lands.',
    color: '#f0a48f',
  },
  {
    id: 'youtube',
    name: 'YouTube Shorts',
    views: 33100,
    engagement: 5.4,
    readiness: 81,
    note: 'People stay a little longer after the hook.',
    color: '#e6c57a',
  },
  {
    id: 'facebook',
    name: 'Facebook Reels',
    views: 9600,
    engagement: 3.1,
    readiness: 64,
    note: 'Softer response. Fine for a later share.',
    color: '#9eb6f2',
  },
]

export function coachCopy(step: Step, approved: number, skipped = 0) {
  switch (step) {
    case 'welcome':
      return "Hi, I'm VidBot. When you're ready, tap the big button and we'll make today's clips together. Just talk like you talk to a friend."
    case 'recording':
      return "You're recording. Look at the camera and talk naturally. When you feel done, tap Finish Recording."
    case 'processing':
      return "I'm looking through what you said and picking the 3 best moments. This only takes a moment."
    case 'review':
      if (approved === 0 && skipped > 0) {
        return 'None are approved yet. Tap the big button on one you like.'
      }
      if (approved === 0) {
        return 'Here are three short clips. Tap the big button on any you like. You can skip the rest.'
      }
      if (approved === 1) {
        return 'Nice — that one is approved. Approve another if you like, or share the one you picked.'
      }
      return `You've approved ${approved} clips. When you're happy, share them. Nothing goes public in this practice run.`
    case 'done':
      return 'All set. Those clips are queued in demo mode. Nothing was posted. You can start another session whenever you want.'
    default: {
      const unreachable: never = step
      return unreachable
    }
  }
}
