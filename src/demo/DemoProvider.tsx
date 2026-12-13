import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import {
  CLIPS,
  PROCESSING_MS,
  coachCopy,
  type ClipId,
  type ClipStatus,
  type Step,
} from './data'
import { formatTime } from './format'
import { cancelSpeech } from './speech'
import type { Phase } from './pipeline'

interface Stamps {
  started: string | null
  captured: string | null
  ready: string | null
  published: string | null
}

export interface SessionClip {
  id: ClipId
  title: string
  openingLine: string
  durationSec: number
  simpleNote: string
  captions: string[]
  gradientFrom: string
  gradientTo: string
  status: ClipStatus
}

interface DemoContextValue {
  mode: 'simple' | 'advanced'
  setMode: (mode: 'simple' | 'advanced') => void
  voiceOn: boolean
  setVoiceOn: (on: boolean) => void
  replayTick: number
  replay: () => void
  step: Step
  phase: Phase
  recordingSeconds: number
  processingStartedAt: number | null
  clips: SessionClip[]
  approvedCount: number
  approvedTitles: string[]
  published: boolean
  stamps: Stamps
  coachLine: string
  startSession: () => void
  finishRecording: () => void
  skipProcessing: () => void
  setClipStatus: (id: ClipId, status: ClipStatus) => void
  publishDemo: () => void
  resetDemo: () => void
}

const DemoContext = createContext<DemoContextValue | null>(null)

const emptyStamps = (): Stamps => ({
  started: null,
  captured: null,
  ready: null,
  published: null,
})

export function DemoProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<'simple' | 'advanced'>('simple')
  const [voiceOn, setVoiceOn] = useState(false)
  const [replayTick, setReplayTick] = useState(0)
  const [step, setStep] = useState<Step>('welcome')
  const [recordingStartedAt, setRecordingStartedAt] = useState<number | null>(null)
  const [recordingSeconds, setRecordingSeconds] = useState(0)
  const [processingStartedAt, setProcessingStartedAt] = useState<number | null>(null)
  const [statuses, setStatuses] = useState<Partial<Record<ClipId, ClipStatus>>>({})
  const [published, setPublished] = useState(false)
  const [stamps, setStamps] = useState<Stamps>(emptyStamps)
  const approvedRef = useRef(0)

  useEffect(() => {
    if (step !== 'recording' || recordingStartedAt == null) return
    const tick = () => {
      setRecordingSeconds(Math.floor((Date.now() - recordingStartedAt) / 1000))
    }
    tick()
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [step, recordingStartedAt])

  useEffect(() => {
    if (step !== 'processing' || processingStartedAt == null) return
    const remaining = PROCESSING_MS - (Date.now() - processingStartedAt)
    const id = window.setTimeout(() => {
      setStamps((current) => ({ ...current, ready: current.ready ?? formatTime(new Date()) }))
      setStep('review')
    }, Math.max(0, remaining))
    return () => window.clearTimeout(id)
  }, [step, processingStartedAt])

  const clips = useMemo<SessionClip[]>(
    () =>
      CLIPS.map((clip) => ({
        id: clip.id,
        title: clip.title,
        openingLine: clip.openingLine,
        durationSec: clip.durationSec,
        simpleNote: clip.simpleNote,
        captions: clip.captions,
        gradientFrom: clip.gradientFrom,
        gradientTo: clip.gradientTo,
        status: statuses[clip.id] ?? 'pending',
      })),
    [statuses],
  )

  const approvedTitles = clips.filter((clip) => clip.status === 'approved').map((clip) => clip.title)
  const approvedCount = approvedTitles.length
  const skippedCount = clips.filter((clip) => clip.status === 'skipped').length
  approvedRef.current = approvedCount

  const phase: Phase =
    step === 'welcome' ? 'sample' : step === 'done' ? 'published' : step

  const coachLine = coachCopy(step, approvedCount, skippedCount)

  const startSession = useCallback(() => {
    const now = new Date()
    setPublished(false)
    setStatuses({})
    setRecordingSeconds(0)
    setRecordingStartedAt(now.getTime())
    setProcessingStartedAt(null)
    setStamps({ started: formatTime(now), captured: null, ready: null, published: null })
    setStep('recording')
  }, [])

  const finishRecording = useCallback(() => {
    const now = new Date()
    setProcessingStartedAt(now.getTime())
    setStamps((current) => ({ ...current, captured: formatTime(now) }))
    setStep('processing')
  }, [])

  const skipProcessing = useCallback(() => {
    setStamps((current) => ({ ...current, ready: current.ready ?? formatTime(new Date()) }))
    setStep('review')
  }, [])

  const setClipStatus = useCallback((id: ClipId, status: ClipStatus) => {
    setStatuses((current) => ({ ...current, [id]: status }))
  }, [])

  const publishDemo = useCallback(() => {
    if (approvedRef.current < 1) return
    setPublished(true)
    setStamps((current) => ({ ...current, published: formatTime(new Date()) }))
    setStep('done')
  }, [])

  const resetDemo = useCallback(() => {
    cancelSpeech()
    setMode('simple')
    setStep('welcome')
    setRecordingStartedAt(null)
    setRecordingSeconds(0)
    setProcessingStartedAt(null)
    setStatuses({})
    setPublished(false)
    setStamps(emptyStamps())
  }, [])

  const replay = useCallback(() => setReplayTick((n) => n + 1), [])

  const value = useMemo<DemoContextValue>(
    () => ({
      mode,
      setMode,
      voiceOn,
      setVoiceOn,
      replayTick,
      replay,
      step,
      phase,
      recordingSeconds,
      processingStartedAt,
      clips,
      approvedCount,
      approvedTitles,
      published,
      stamps,
      coachLine,
      startSession,
      finishRecording,
      skipProcessing,
      setClipStatus,
      publishDemo,
      resetDemo,
    }),
    [
      mode,
      voiceOn,
      replayTick,
      replay,
      step,
      phase,
      recordingSeconds,
      processingStartedAt,
      clips,
      approvedCount,
      approvedTitles,
      published,
      stamps,
      coachLine,
      startSession,
      finishRecording,
      skipProcessing,
      setClipStatus,
      publishDemo,
      resetDemo,
    ],
  )

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>
}

export function useDemo() {
  const value = useContext(DemoContext)
  if (!value) throw new Error('useDemo must be used within DemoProvider')
  return value
}
