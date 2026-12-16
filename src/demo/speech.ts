interface SpeechHooks {
  onstart?: () => void
  onend?: () => void
}

export function speechSupported() {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined'
  )
}

export function cancelSpeech() {
  if (!speechSupported()) return
  try {
    window.speechSynthesis.cancel()
  } catch {
    // The on-screen coach still shows the line.
  }
}

export function speakLine(text: string, hooks?: SpeechHooks) {
  if (!speechSupported()) {
    hooks?.onend?.()
    return false
  }
  try {
    const synth = window.speechSynthesis
    synth.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = 0.96
    utterance.pitch = 1.02
    utterance.lang = 'en-US'
    utterance.onstart = () => hooks?.onstart?.()
    utterance.onend = () => hooks?.onend?.()
    utterance.onerror = () => hooks?.onend?.()
    synth.resume()
    synth.speak(utterance)
    return true
  } catch {
    hooks?.onend?.()
    return false
  }
}
