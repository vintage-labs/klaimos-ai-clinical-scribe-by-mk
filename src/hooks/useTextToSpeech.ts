import { useState, useRef, useCallback } from 'react'

type TTSState = 'idle' | 'loading' | 'playing'

interface UseTextToSpeechReturn {
  state: TTSState
  speak: (text: string) => Promise<void>
  stop: () => void
}

export function useTextToSpeech(): UseTextToSpeechReturn {
  const [state, setState] = useState<TTSState>('idle')
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const urlRef = useRef<string | null>(null)

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
      audioRef.current = null
    }
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current)
      urlRef.current = null
    }
    setState('idle')
  }, [])

  const speak = useCallback(async (text: string) => {
    // Stop any current playback
    stop()

    if (!text.trim()) return

    setState('loading')

    try {
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      })

      if (!response.ok) {
        throw new Error(`TTS API error: ${response.status}`)
      }

      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      urlRef.current = url

      const audio = new Audio(url)
      audioRef.current = audio

      audio.onended = () => {
        setState('idle')
        URL.revokeObjectURL(url)
        urlRef.current = null
        audioRef.current = null
      }

      audio.onerror = () => {
        console.error('Audio playback error')
        setState('idle')
      }

      setState('playing')
      await audio.play()
    } catch (error) {
      console.error('TTS error:', error)
      setState('idle')
    }
  }, [stop])

  return { state, speak, stop }
}
