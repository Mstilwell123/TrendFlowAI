import { Check, Pause, Play, Share2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { PROCESSING_MS, type ClipStatus } from '../demo/data'
import { useDemo, type SessionClip } from '../demo/DemoProvider'
import { cn, formatClock, formatDuration } from '../demo/format'
import { VidBot } from '../ui/VidBot'

export function SimpleView() {
  const { step } = useDemo()
  const wide = step === 'recording' || step === 'review'

  return (
    <div className={cn('mx-auto px-4 pb-20 pt-6', wide ? 'max-w-6xl' : 'max-w-3xl')}>
      <VidBot />
      <div className="mt-8">
        {step === 'welcome' && <Welcome />}
        {step === 'recording' && <Recording />}
        {step === 'processing' && <Processing />}
        {step === 'review' && <Review />}
        {step === 'done' && <Done />}
      </div>
    </div>
  )
}

function Welcome() {
  const { startSession } = useDemo()
  return (
    <div className="mx-auto max-w-xl py-6 text-center sm:py-10">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal">Today's session</p>
      <h1 className="mt-4 font-serif text-4xl leading-tight text-ink sm:text-5xl">Let's make today's clips.</h1>
      <p className="mx-auto mt-4 max-w-md text-lg leading-relaxed text-ink-soft">
        One calm take. I'll help you pick the best moments. Nothing is posted.
      </p>
      <button
        type="button"
        data-testid="start-session"
        onClick={startSession}
        className="mt-8 inline-flex min-h-[4.75rem] w-full items-center justify-center rounded-[24px] bg-teal px-8 text-xl font-semibold text-white shadow-[0_18px_40px_-18px_rgba(14,110,104,0.9)] hover:bg-teal-deep sm:w-auto sm:min-w-[320px]"
      >
        Start Today's Session
      </button>
    </div>
  )
}

function Recording() {
  const { recordingSeconds, finishRecording } = useDemo()
  return (
    <div className="grid items-center gap-6 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] lg:gap-10">
      <CameraFrame seconds={recordingSeconds} />
      <div className="rounded-[28px] border border-black/5 bg-paper-card p-6 shadow-card sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#fde8e4] px-3 py-1 text-sm font-semibold text-[#8d2e22]">
            <span className="rec-dot h-2.5 w-2.5 rounded-full bg-[#e2554f]" aria-hidden="true" />
            Demo Recording
          </span>
          <p className="font-serif text-4xl tabular-nums text-ink" data-testid="record-timer">
            {formatClock(recordingSeconds)}
          </p>
        </div>
        <div className="mt-6 flex h-14 items-end gap-1" aria-hidden="true">
          {Array.from({ length: 16 }, (_, index) => (
            <span
              key={index}
              className="mic-bar"
              style={{
                height: `${16 + ((index * 13) % 28)}px`,
                animationDelay: `${(index % 8) * 0.07}s`,
              }}
            />
          ))}
        </div>
        <p className="sr-only">Sound levels are moving. This is a practice recording.</p>
        <p className="mt-6 text-xl font-medium leading-snug text-ink">
          Camera & sound look great — just talk naturally
        </p>
        <button
          type="button"
          data-testid="finish-recording"
          onClick={finishRecording}
          className="mt-8 inline-flex min-h-16 w-full items-center justify-center rounded-[22px] bg-ink text-lg font-semibold text-white hover:bg-black"
        >
          Finish Recording
        </button>
      </div>
    </div>
  )
}

function CameraFrame({ seconds }: { seconds: number }) {
  return (
    <div className="relative mx-auto aspect-[3/4] w-full max-w-[340px] overflow-hidden rounded-[28px] bg-[#161311] shadow-card">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_28%,rgba(240,199,168,0.35),transparent_36%),linear-gradient(180deg,#4a3d34_0%,#14110f_72%)]" />
      <div className="absolute right-5 top-5 h-24 w-16 rounded-md bg-[#f6e2b8]/85 shadow-[0_0_48px_rgba(246,226,184,0.55)]" aria-hidden="true" />
      <div className="absolute bottom-16 left-6 h-16 w-8 rounded-t-full bg-[#2f6a4f]" aria-hidden="true" />
      <div className="absolute bottom-12 left-4 h-6 w-12 rounded-full bg-[#6b4a2a]" aria-hidden="true" />
      <div className="talking absolute left-1/2 top-[26%] flex w-40 -translate-x-1/2 flex-col items-center" aria-hidden="true">
        <div className="h-[4.5rem] w-[4.5rem] rounded-full bg-[#f0c7a8]" />
        <div className="-mt-1 h-40 w-36 rounded-t-[48px] bg-[#1b5853]" />
      </div>
      <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-black/55 px-3 py-1 text-xs font-semibold text-white">
        <span className="rec-dot h-2 w-2 rounded-full bg-[#e2554f]" aria-hidden="true" />
        Demo Recording
      </div>
      <p className="absolute bottom-4 left-4 rounded-2xl bg-black/55 px-3 py-2 font-serif text-3xl tabular-nums text-white">
        {formatClock(seconds)}
      </p>
    </div>
  )
}

function Processing() {
  const { processingStartedAt, skipProcessing } = useDemo()
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    if (processingStartedAt == null) return
    let frame = 0
    const tick = () => {
      const next = Math.min(1, (Date.now() - processingStartedAt) / PROCESSING_MS)
      setProgress(next)
      if (next < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [processingStartedAt])

  const message =
    progress < 0.34 ? 'Listening back…' : progress < 0.67 ? 'Marking the strong parts…' : 'Choosing the best three…'

  return (
    <div className="mx-auto max-w-xl py-8 text-center">
      <h1 className="font-serif text-4xl text-ink">Finding your best moments</h1>
      <p className="mt-3 text-lg text-ink-soft" data-testid="processing-message">
        {message}
      </p>
      <div
        className="mx-auto mt-8 h-2 max-w-md overflow-hidden rounded-full bg-paper-deep"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
        aria-label="Choosing clips"
      >
        <div className="h-full rounded-full bg-teal" style={{ width: `${progress * 100}%` }} />
      </div>
      <button
        type="button"
        data-testid="skip-processing"
        onClick={skipProcessing}
        className="mt-8 inline-flex min-h-12 items-center justify-center rounded-full px-5 text-base font-semibold text-teal underline-offset-4 hover:underline"
      >
        Skip the wait
      </button>
    </div>
  )
}

function Review() {
  const { clips, approvedCount, publishDemo } = useDemo()
  return (
    <div>
      <div className="max-w-2xl">
        <p className="text-sm font-semibold text-teal">Demo Clips</p>
        <h1 className="mt-2 font-serif text-4xl text-ink">Three clips for you</h1>
        <p className="mt-2 text-lg text-ink-soft">Tap the big button on the ones you like.</p>
      </div>
      <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {clips.map((clip) => (
          <ClipCard key={clip.id} clip={clip} />
        ))}
      </div>
      {approvedCount >= 1 && (
        <div className="mt-8 rounded-[28px] bg-teal-soft p-6 sm:p-8">
          <p className="text-lg text-ink">
            {approvedCount === 1 ? '1 clip is ready to share.' : `${approvedCount} clips are ready to share.`}
          </p>
          <button
            type="button"
            data-testid="publish-demo"
            onClick={publishDemo}
            className="mt-4 inline-flex min-h-16 w-full items-center justify-center gap-2 rounded-[22px] bg-teal px-6 text-lg font-semibold text-white hover:bg-teal-deep sm:w-auto"
          >
            <Share2 className="h-5 w-5" aria-hidden="true" />
            Share Approved Clips to TikTok (Demo)
          </button>
          <p className="mt-3 text-sm text-ink-soft">This is a practice share. Nothing is posted.</p>
        </div>
      )}
    </div>
  )
}

function ClipCard({ clip }: { clip: SessionClip }) {
  const { setClipStatus } = useDemo()
  const approved = clip.status === 'approved'
  const skipped = clip.status === 'skipped'

  function setStatus(status: ClipStatus) {
    setClipStatus(clip.id, clip.status === status ? 'pending' : status)
  }

  return (
    <article
      className={cn(
        'flex flex-col rounded-[28px] border border-black/5 bg-paper-card p-4 shadow-card',
        skipped && 'opacity-70',
      )}
    >
      <ClipPreview clip={clip} />
      <div className="mt-4 flex items-start justify-between gap-3">
        <h2 className="font-serif text-2xl leading-tight text-ink">{clip.title}</h2>
        <span className="shrink-0 rounded-full bg-paper px-2.5 py-1 text-sm font-semibold text-ink">
          {formatDuration(clip.durationSec)}
        </span>
      </div>
      <p className="mt-3 text-base leading-relaxed text-ink">“{clip.openingLine}”</p>
      <p className="mt-3 text-sm leading-relaxed text-ink-soft">
        <span className="font-semibold text-teal">VidBot · </span>
        {clip.simpleNote}
      </p>
      <button
        type="button"
        data-testid={`approve-${clip.id}`}
        aria-pressed={approved}
        onClick={() => setStatus('approved')}
        className={cn(
          'mt-5 inline-flex min-h-14 w-full items-center justify-center rounded-[18px] text-lg font-semibold',
          approved ? 'bg-good text-white' : 'bg-ink text-white hover:bg-black',
        )}
      >
        {approved ? 'Approved ✓' : 'One-Tap Approve'}
      </button>
      <button
        type="button"
        data-testid={`skip-${clip.id}`}
        onClick={() => setStatus('skipped')}
        className="mt-3 text-sm font-medium text-ink-soft underline-offset-4 hover:underline"
      >
        {skipped ? 'Skipped' : 'Skip'}
      </button>
    </article>
  )
}

function ClipPreview({ clip }: { clip: SessionClip }) {
  const [playing, setPlaying] = useState(false)
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    if (!playing) return
    let frame = 0
    let last = performance.now()
    const tick = (now: number) => {
      const delta = (now - last) / 1000
      last = now
      setElapsed((current) => (current + delta) % clip.durationSec)
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [playing, clip.durationSec])

  const captionIndex = Math.min(
    clip.captions.length - 1,
    Math.floor((elapsed / clip.durationSec) * clip.captions.length),
  )
  const caption = clip.captions[captionIndex] ?? clip.captions[0]
  const progress = (elapsed / clip.durationSec) * 100

  return (
    <div className="relative mx-auto aspect-[9/16] w-full max-w-[230px] overflow-hidden rounded-[24px]">
      <div
        className="absolute inset-0"
        style={{ background: `linear-gradient(165deg, ${clip.gradientFrom}, ${clip.gradientTo})` }}
      />
      <div className={cn('preview-orb', playing && 'is-playing')} aria-hidden="true" />
      <button
        type="button"
        className="absolute inset-0 z-10"
        aria-label={playing ? `Pause ${clip.title}` : `Play ${clip.title}`}
        aria-pressed={playing}
        onClick={() => setPlaying((value) => !value)}
      >
        <span
          className={cn(
            'absolute left-1/2 top-[42%] flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-ink shadow',
            playing && 'opacity-0',
          )}
        >
          <Play className="ml-0.5 h-6 w-6" fill="currentColor" aria-hidden="true" />
        </span>
        {playing && (
          <span className="absolute right-3 top-12 flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white">
            <Pause className="h-4 w-4" aria-hidden="true" />
          </span>
        )}
      </button>
      <div className="pointer-events-none absolute left-3 top-3 z-20 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-semibold text-white">
        Demo Clip
      </div>
      <div className="pointer-events-none absolute inset-x-4 bottom-20 z-20 h-1 rounded-full bg-white/35">
        <div className="h-full rounded-full bg-white" style={{ width: `${progress}%` }} />
      </div>
      <p className="pointer-events-none absolute inset-x-3 bottom-4 z-20 text-balance text-center text-[15px] font-semibold leading-snug text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.55)]">
        {caption}
      </p>
    </div>
  )
}

function Done() {
  const { approvedTitles, resetDemo } = useDemo()
  return (
    <div className="mx-auto max-w-xl py-6 text-center" data-testid="publish-confirmation">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-good text-white">
        <Check className="h-8 w-8" aria-hidden="true" />
      </div>
      <h1 className="mt-6 font-serif text-4xl leading-tight text-ink sm:text-5xl">
        All set! Queued in Demo Mode — nothing was posted publicly.
      </h1>
      {approvedTitles.length > 0 && (
        <p className="mt-4 text-lg text-ink-soft">{approvedTitles.join(' · ')}</p>
      )}
      <button
        type="button"
        data-testid="start-another"
        onClick={resetDemo}
        className="mt-8 inline-flex min-h-[4.5rem] w-full items-center justify-center rounded-[24px] bg-teal px-8 text-xl font-semibold text-white hover:bg-teal-deep sm:w-auto"
      >
        Start Another Session
      </button>
    </div>
  )
}
