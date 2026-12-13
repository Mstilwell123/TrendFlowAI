import { CLIPS } from './data'
import { formatClock } from './format'

export type Phase = 'sample' | 'recording' | 'processing' | 'review' | 'published'
export type StageId = 'capture' | 'opus' | 'flag' | 'publish'
export type StageStatus = 'waiting' | 'running' | 'done' | 'ready'

export interface StageDetail {
  label: string
  value: string
}

export interface StageView {
  id: StageId
  name: string
  status: StageStatus
  time: string
  metric: string
  note: string
  details: StageDetail[]
}

const NAMES: Record<StageId, string> = {
  capture: 'OBS Capture',
  opus: 'OpusClip',
  flag: 'Creative Director Flagging',
  publish: 'Bulk Publish',
}

const GREEN_TITLES = CLIPS.map((clip) => clip.title).join(' · ')

function stage(
  id: StageId,
  status: StageStatus,
  time: string,
  metric: string,
  note: string,
  details: StageDetail[],
): StageView {
  return { id, name: NAMES[id], status, time, metric, note, details }
}

function waiting(id: StageId, note = 'This stage has not started.'): StageView {
  return stage(id, 'waiting', '—', 'Waiting', note, [])
}

function captureDone(time: string, length: string): StageView {
  return stage(idCapture(), 'done', time, '1 capture', 'One vertical take is in the can.', [
    { label: 'Takes', value: '1' },
    { label: 'Length', value: length },
    { label: 'Frame', value: '1080×1920 · 30 fps' },
    { label: 'Sound', value: 'Peak −6 dB, no clipping' },
  ])
}

function idCapture(): StageId {
  return 'capture'
}

function opusDone(time: string): StageView {
  return stage('opus', 'done', time, '10 candidate clips', 'Cuts landed on pauses and topic shifts.', [
    { label: 'Candidate clips', value: '10' },
    { label: 'Average length', value: '22s' },
    { label: 'How they were cut', value: 'Pauses and topic shifts' },
  ])
}

function flagDone(time: string): StageView {
  return stage(
    'flag',
    'done',
    time,
    '3 green · 5 yellow · 2 rejected',
    'Three openings are strong enough for a one-tap approve.',
    [
      { label: 'Green', value: `3 — ${GREEN_TITLES}` },
      { label: 'Yellow', value: '5 — slow start, late point, too much setup, soft ask, repeat hook' },
      { label: 'Rejected', value: '2 — no hook in the first second; muddy audio on the back half' },
    ],
  )
}

export interface PipelineInput {
  phase: Phase
  recordingSeconds: number
  approvedCount: number
  approvedTitles: string[]
  stamps: {
    started: string | null
    captured: string | null
    ready: string | null
    published: string | null
  }
}

export function deriveStages(input: PipelineInput): StageView[] {
  if (input.phase === 'sample') return sampleStages()
  if (input.phase === 'recording') {
    const clock = formatClock(input.recordingSeconds)
    return [
      stage(
        'capture',
        'running',
        input.stamps.started ?? 'Now',
        `Recording ${clock}`,
        'Camera and sound already look good. This take stays in the demo.',
        [
          { label: 'Takes', value: '1 in progress' },
          { label: 'Elapsed', value: clock },
          { label: 'Frame', value: '1080×1920 · 30 fps' },
          { label: 'Sound', value: 'Levels look healthy' },
        ],
      ),
      waiting('opus'),
      waiting('flag'),
      waiting('publish'),
    ]
  }
  if (input.phase === 'processing') {
    return [
      captureDone(input.stamps.captured ?? 'Just now', formatClock(input.recordingSeconds)),
      stage('opus', 'running', 'Now', 'Cutting candidates', 'Splitting the take into short clips and keeping the strongest opens.', [
        { label: 'From', value: '1 capture' },
        { label: 'Target', value: '10 candidate clips' },
      ]),
      waiting('flag', 'Starts when the short clips are ready.'),
      waiting('publish'),
    ]
  }

  const queueValue =
    input.approvedCount === 0
      ? 'Empty — approve a clip on the guided screen'
      : input.approvedTitles.join(' · ')
  const publishMetric =
    input.approvedCount === 1 ? '1 in the approved queue' : `${input.approvedCount} in the approved queue`

  const upstream = [
    captureDone(input.stamps.captured ?? 'Just now', formatClock(input.recordingSeconds)),
    opusDone(input.stamps.ready ?? 'Just now'),
    flagDone(input.stamps.ready ?? 'Just now'),
  ]

  if (input.phase === 'published') {
    return [
      ...upstream,
      stage(
        'publish',
        'done',
        input.stamps.published ?? 'Just now',
        `${publishMetric} · TikTok demo`,
        'Queued in demo mode. Nothing was posted publicly.',
        [
          { label: 'Approved queue', value: queueValue },
          { label: 'Destination', value: 'TikTok (demo)' },
          { label: 'Posted publicly', value: 'No' },
        ],
      ),
    ]
  }

  const ready = input.approvedCount > 0
  return [
    ...upstream,
    stage(
      'publish',
      ready ? 'ready' : 'waiting',
      ready ? 'Ready' : '—',
      publishMetric,
      ready
        ? 'The queue is ready for the demo share button. Nothing goes public.'
        : 'Flagging is done. The queue fills when a clip is approved.',
      [
        { label: 'Approved queue', value: queueValue },
        { label: 'Destination', value: 'TikTok (demo), after you share' },
        { label: 'Posted publicly', value: 'No' },
      ],
    ),
  ]
}

export function sampleStages(): StageView[] {
  return [
    captureDone('Today · 9:14 AM', '4:12'),
    opusDone('Today · 9:15 AM'),
    flagDone('Today · 9:16 AM'),
    stage(
      'publish',
      'done',
      'Today · 9:17 AM',
      '2 in the sample queue',
      'Sample only. Nothing was posted publicly.',
      [
        { label: 'Approved queue', value: '2 clips from an earlier practice take' },
        { label: 'Destination', value: 'TikTok (demo)' },
        { label: 'Posted publicly', value: 'No' },
        { label: 'This session', value: 'Not started — approvals here stay at zero until you tap approve' },
      ],
    ),
  ]
}

export function simulationFrames(): StageView[][] {
  const captureRunning = stage(
    'capture',
    'running',
    'Now',
    'Recording',
    'Reading the camera and microphone. One take is in progress.',
    [
      { label: 'Takes', value: '1 in progress' },
      { label: 'Frame', value: '1080×1920 · 30 fps' },
    ],
  )
  const opusRunning = stage(
    'opus',
    'running',
    'Now',
    'Cutting candidates',
    'Splitting the take into short candidate clips.',
    [{ label: 'Target', value: '10 candidate clips' }],
  )
  const flagRunning = stage(
    'flag',
    'running',
    'Now',
    'Scoring openings',
    'Marking the strongest first three seconds.',
    [{ label: 'Reviewing', value: '10 candidate clips' }],
  )
  const publishRunning = stage(
    'publish',
    'running',
    'Now',
    'Filling the queue',
    'Lining up approved clips for a demo share.',
    [{ label: 'Destination', value: 'TikTok (demo)' }],
  )

  return [
    [captureRunning, waiting('opus'), waiting('flag'), waiting('publish')],
    [captureDone('Just now', '4:12'), opusRunning, waiting('flag'), waiting('publish')],
    [captureDone('Just now', '4:12'), opusDone('Just now'), flagRunning, waiting('publish')],
    [captureDone('Just now', '4:12'), opusDone('Just now'), flagDone('Just now'), publishRunning],
    sampleStages(),
  ]
}
