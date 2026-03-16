// =============================================================================
// useAudioRecorder — src/hooks/useAudioRecorder.ts
// Custom hook wrapping Web Audio API + MediaRecorder for microphone capture.
// Provides audio level sampling for visualizers and auto-save checkpoints.
// =============================================================================

import { useState, useRef, useCallback, useEffect } from 'react'
import type { AudioCheckpoint } from '@/types'

interface UseAudioRecorderReturn {
  /** Whether the recorder is currently capturing audio. */
  isRecording: boolean
  /** Whether recording is paused (still in a session but not capturing). */
  isPaused: boolean
  /** Current audio level in the 0–1 range, sampled at ~60 fps. */
  audioLevel: number
  /** Elapsed duration in seconds (ticks every second while recording). */
  duration: number
  /** Begin a new recording session. Requests mic permission. */
  start: (sessionId: string) => Promise<void>
  /** Stop the recording session and release all resources. Returns the recorded audio blob. */
  stop: () => Blob | null
  /** Pause recording without ending the session. */
  pause: () => void
  /** Resume a paused recording. */
  resume: () => void
  /** Current error message, if any. */
  error: string | null
  /** Get the recorded audio blob (available after stop). */
  getAudioBlob: () => Blob | null
}

const CHECKPOINT_INTERVAL_MS = 30_000 // 30 seconds

export function useAudioRecorder(
  onCheckpoint?: (checkpoint: AudioCheckpoint) => void,
): UseAudioRecorderReturn {
  const [isRecording, setIsRecording] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [audioLevel, setAudioLevel] = useState(0)
  const [duration, setDuration] = useState(0)
  const [error, setError] = useState<string | null>(null)

  // Refs to hold mutable objects that survive re-renders
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const animationFrameRef = useRef<number | null>(null)
  const durationIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const checkpointIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const sessionIdRef = useRef<string>('')
  const transcriptIndexRef = useRef(0)
  const chunksRef = useRef<Blob[]>([])
  const audioBlobRef = useRef<Blob | null>(null)

  // ── Audio level sampling (~60 fps) ──────────────────────────────────────

  const sampleAudioLevel = useCallback(() => {
    if (!analyserRef.current) return

    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount)
    analyserRef.current.getByteFrequencyData(dataArray)

    // Compute RMS-like average, normalise to 0–1
    let sum = 0
    for (let i = 0; i < dataArray.length; i++) {
      sum += dataArray[i]
    }
    const avg = sum / dataArray.length / 255
    setAudioLevel(avg)

    animationFrameRef.current = requestAnimationFrame(sampleAudioLevel)
  }, [])

  const stopAudioLevelSampling = useCallback(() => {
    if (animationFrameRef.current !== null) {
      cancelAnimationFrame(animationFrameRef.current)
      animationFrameRef.current = null
    }
  }, [])

  // ── Duration tick ───────────────────────────────────────────────────────

  const startDurationTick = useCallback(() => {
    if (durationIntervalRef.current !== null) return
    durationIntervalRef.current = setInterval(() => {
      setDuration((prev) => prev + 1)
    }, 1000)
  }, [])

  const stopDurationTick = useCallback(() => {
    if (durationIntervalRef.current !== null) {
      clearInterval(durationIntervalRef.current)
      durationIntervalRef.current = null
    }
  }, [])

  // ── Checkpoints ─────────────────────────────────────────────────────────

  const startCheckpoints = useCallback(
    (sessionId: string) => {
      if (checkpointIntervalRef.current !== null) return
      checkpointIntervalRef.current = setInterval(() => {
        if (onCheckpoint) {
          const checkpoint: AudioCheckpoint = {
            id: `checkpoint-${crypto.randomUUID()}`,
            sessionId,
            timestamp: new Date().toISOString(),
            transcriptIndex: transcriptIndexRef.current,
          }
          onCheckpoint(checkpoint)
        }
      }, CHECKPOINT_INTERVAL_MS)
    },
    [onCheckpoint],
  )

  const stopCheckpoints = useCallback(() => {
    if (checkpointIntervalRef.current !== null) {
      clearInterval(checkpointIntervalRef.current)
      checkpointIntervalRef.current = null
    }
  }, [])

  // ── Cleanup helper ──────────────────────────────────────────────────────

  const releaseResources = useCallback(() => {
    stopAudioLevelSampling()
    stopDurationTick()
    stopCheckpoints()

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
    }
    mediaRecorderRef.current = null

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }

    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close()
    }
    audioContextRef.current = null
    analyserRef.current = null

    setAudioLevel(0)
  }, [stopAudioLevelSampling, stopDurationTick, stopCheckpoints])

  // ── Public API ──────────────────────────────────────────────────────────

  const start = useCallback(
    async (sessionId: string) => {
      setError(null)
      sessionIdRef.current = sessionId
      transcriptIndexRef.current = 0

      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
        streamRef.current = stream

        // Set up Web Audio analyser for level metering
        const audioContext = new AudioContext()
        audioContextRef.current = audioContext

        const source = audioContext.createMediaStreamSource(stream)
        const analyser = audioContext.createAnalyser()
        analyser.fftSize = 256
        source.connect(analyser)
        analyserRef.current = analyser

        // Set up MediaRecorder — collect chunks for STT
        chunksRef.current = []
        audioBlobRef.current = null
        const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' })
        mediaRecorderRef.current = mediaRecorder

        mediaRecorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            chunksRef.current.push(event.data)
          }
        }

        mediaRecorder.onstop = () => {
          audioBlobRef.current = new Blob(chunksRef.current, { type: 'audio/webm' })
        }

        // Record in 1-second chunks so data is available progressively
        mediaRecorder.start(1000)

        setIsRecording(true)
        setIsPaused(false)
        setDuration(0)

        // Start auxiliary loops
        sampleAudioLevel()
        startDurationTick()
        startCheckpoints(sessionId)
      } catch (err) {
        const message =
          err instanceof DOMException && err.name === 'NotAllowedError'
            ? 'Microphone permission denied. Please allow access in your browser settings.'
            : err instanceof DOMException && err.name === 'NotFoundError'
              ? 'No microphone found. Please connect a recording device.'
              : 'An unexpected error occurred while accessing the microphone.'
        setError(message)
      }
    },
    [sampleAudioLevel, startDurationTick, startCheckpoints],
  )

  const stop = useCallback(() => {
    // Build the blob from collected chunks before releasing resources
    if (chunksRef.current.length > 0) {
      audioBlobRef.current = new Blob(chunksRef.current, { type: 'audio/webm' })
    }
    releaseResources()
    setIsRecording(false)
    setIsPaused(false)
    return audioBlobRef.current
  }, [releaseResources])

  const getAudioBlob = useCallback(() => {
    return audioBlobRef.current
  }, [])

  const pause = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.pause()
    }
    stopAudioLevelSampling()
    stopDurationTick()
    setIsPaused(true)
    setAudioLevel(0)
  }, [stopAudioLevelSampling, stopDurationTick])

  const resume = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'paused') {
      mediaRecorderRef.current.resume()
    }
    sampleAudioLevel()
    startDurationTick()
    setIsPaused(false)
  }, [sampleAudioLevel, startDurationTick])

  // Expose a way to sync transcript index for checkpoints
  useEffect(() => {
    return () => releaseResources()
  }, [releaseResources])

  return {
    isRecording,
    isPaused,
    audioLevel,
    duration,
    start,
    stop,
    pause,
    resume,
    error,
    getAudioBlob,
  }
}
