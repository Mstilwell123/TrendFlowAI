import { RefreshCw, Volume2, VolumeX } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useDemo } from '../demo/DemoProvider'
import { cn } from '../demo/format'
import { cancelSpeech, speakLine, speechSupported } from '../demo/speech'

export function VidBot() {
  const { coachLine, voiceOn, setVoiceOn, replayTick, replay } = useDemo()
  const [speaking, setSpeaking] = useState(false)
  const [alive, setAlive] = useState(true)
  const [fallback, setFallback] = useState(false)
  const voiceRef = useRef(voiceOn)
  const mounted = useRef(true)
  voiceRef.current = voiceOn

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      cancelSpeech()
    }
  }, [])

  useEffect(() => {
    setAlive(true)
    const id = window.setTimeout(() => setAlive(false), 2600)
    return () => window.clearTimeout(id)
  }, [coachLine, replayTick])

  useEffect(() => {
    if (!voiceRef.current) return
    const spoken = speakLine(coachLine, {
      onstart: () => {
        if (mounted.current) setSpeaking(true)
      },
      onend: () => {
        if (mounted.current) setSpeaking(false)
      },
    })
    if (!spoken && mounted.current) {
      setSpeaking(false)
      setFallback(true)
    }
    return () => cancelSpeech()
  }, [coachLine])

  function toggleVoice() {
    const next = !voiceOn
    setVoiceOn(next)
    if (!next) {
      cancelSpeech()
      setSpeaking(false)
      return
    }
    const spoken = speakLine(coachLine, {
      onstart: () => setSpeaking(true),
      onend: () => setSpeaking(false),
    })
    setFallback(!spoken || !speechSupported())
  }

  function onReplay() {
    replay()
    if (!voiceOn) return
    const spoken = speakLine(coachLine, {
      onstart: () => setSpeaking(true),
      onend: () => setSpeaking(false),
    })
    setFallback(!spoken)
  }

  const voiceLabel = voiceOn ? 'Voice On' : 'Voice Off'

  return (
    <section
      aria-label="VidBot voice coach"
      className="rounded-[28px] border border-black/5 bg-paper-card p-4 shadow-card sm:p-5"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3 sm:w-[148px] sm:shrink-0">
          <div
            className={cn('voice-bars flex h-12 items-end gap-1', (alive || speaking) && 'is-live')}
            aria-hidden="true"
          >
            <span className="voice-bar" />
            <span className="voice-bar" />
            <span className="voice-bar" />
            <span className="voice-bar" />
            <span className="voice-bar" />
          </div>
          <div>
            <p className="font-serif text-lg leading-none text-ink">VidBot</p>
            <p className="mt-1 text-xs font-medium text-teal">
              {speaking ? 'Speaking' : voiceOn ? 'Voice on' : 'Voice coach'}
            </p>
          </div>
        </div>
        <p
          key={`${coachLine}-${replayTick}`}
          data-testid="coach-line"
          aria-live="polite"
          className="coach-line flex-1 rounded-2xl px-1 text-lg leading-snug text-ink sm:text-xl"
        >
          {coachLine}
        </p>
        <div className="flex gap-2 sm:shrink-0">
          <button
            type="button"
            data-testid="voice-toggle"
            aria-pressed={voiceOn}
            onClick={toggleVoice}
            className={cn(
              'inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold sm:flex-none',
              voiceOn ? 'bg-teal text-white' : 'bg-paper text-ink',
            )}
          >
            {voiceOn ? <Volume2 className="h-4 w-4" aria-hidden="true" /> : <VolumeX className="h-4 w-4" aria-hidden="true" />}
            {voiceLabel}
          </button>
          <button
            type="button"
            data-testid="replay-coach"
            onClick={onReplay}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-black/10 bg-white px-4 text-sm font-semibold text-ink"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Replay
          </button>
        </div>
      </div>
      {fallback && (
        <p className="mt-3 text-sm text-ink-soft">
          This browser is showing the words instead of speaking them. You can still follow every step.
        </p>
      )}
    </section>
  )
}
