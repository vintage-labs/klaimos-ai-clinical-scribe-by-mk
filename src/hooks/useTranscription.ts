// =============================================================================
// useTranscription — src/hooks/useTranscription.ts
// Dual-mode transcription hook:
// - Mock mode: feeds pre-scripted segments at intervals
// - Real mode: sends recorded audio to ElevenLabs STT via /api/transcribe
// =============================================================================

import { useState, useRef, useCallback, useEffect } from 'react'
import type { TranscriptSegment, Speaker } from '@/types'
import { featureFlags } from '@/config/feature-flags'

// ── Mock medical conversation about headaches & fatigue ───────────────────

const MOCK_CONVERSATION: { speaker: Speaker; text: string }[] = [
  { speaker: 'clinician', text: 'Good morning. What brings you in today?' },
  { speaker: 'patient', text: "Hi, doctor. I've been having really bad headaches for about two weeks now, and I feel exhausted all the time." },
  { speaker: 'clinician', text: 'I see. Can you describe the headaches for me? Where exactly do you feel the pain?' },
  { speaker: 'patient', text: "It's mostly in the front, behind my eyes and across my forehead. Sometimes it moves to the temples." },
  { speaker: 'clinician', text: 'And how would you rate the pain on a scale of one to ten?' },
  { speaker: 'patient', text: "It varies. Usually about a six or seven, but it can spike up to an eight." },
  { speaker: 'clinician', text: 'Are the headaches constant, or do they come and go?' },
  { speaker: 'patient', text: "They come and go, but I've been getting them almost every day. They tend to be worse in the afternoon." },
  { speaker: 'clinician', text: 'Do you notice any triggers? Things like stress, certain foods, screen time, or poor sleep?' },
  { speaker: 'patient', text: "I've been under a lot of stress at work lately. And now that you mention it, I haven't been sleeping well either. Maybe five hours a night." },
  { speaker: 'clinician', text: 'Tell me more about the fatigue. When did that start?' },
  { speaker: 'patient', text: "Around the same time as the headaches, maybe a little before. I just feel drained, even after sleeping. Getting through the workday is a struggle." },
  { speaker: 'clinician', text: 'Have you had any changes in appetite, weight, or mood?' },
  { speaker: 'patient', text: "My appetite has been low. I've lost maybe three or four pounds. My mood has been pretty flat — I just don't feel like doing anything." },
  { speaker: 'clinician', text: 'Any visual changes, nausea, or sensitivity to light or sound with the headaches?' },
  { speaker: 'patient', text: "Some light sensitivity, yes. And occasionally a bit of nausea, but I haven't actually been sick." },
  { speaker: 'clinician', text: 'Have you taken any medications for the headaches?' },
  { speaker: 'patient', text: "Just over-the-counter ibuprofen. It helps a little, but it doesn't get rid of them completely." },
  { speaker: 'clinician', text: 'How often are you taking the ibuprofen?' },
  { speaker: 'patient', text: 'Almost every day, sometimes twice a day.' },
  { speaker: 'clinician', text: "That's worth noting. Frequent use of pain relievers can actually cause rebound headaches. We should address that." },
  { speaker: 'patient', text: "Oh, I didn't know that. Should I stop taking it?" },
  { speaker: 'clinician', text: "We'll discuss a plan. First, let me ask — any history of migraines in your family?" },
  { speaker: 'patient', text: 'My mother gets migraines. She has for years.' },
  { speaker: 'clinician', text: "That's helpful context. Do you drink caffeine regularly? Alcohol?" },
  { speaker: 'patient', text: "I have about three cups of coffee a day. I drink socially on weekends, maybe a glass or two of wine." },
  { speaker: 'clinician', text: "Alright. I'd like to run some blood work to rule out things like anaemia, thyroid issues, and vitamin deficiencies, which can all cause fatigue." },
  { speaker: 'patient', text: 'That sounds good. Should I be worried about anything serious?' },
  { speaker: 'clinician', text: "Based on what you're describing, it's most likely tension-type headaches aggravated by stress and poor sleep. But the blood work will help us rule out other causes." },
  { speaker: 'patient', text: 'That sounds like a good plan. Thank you, doctor.' },
]

interface UseTranscriptionReturn {
  /** All transcript segments received so far. */
  segments: TranscriptSegment[]
  /** Whether the transcription engine is actively processing audio. */
  isProcessing: boolean
  /** The most recently added segment, or null. */
  currentSegment: TranscriptSegment | null
  /** Transcribe an audio blob via ElevenLabs STT. Returns segments. */
  transcribeAudio: (audioBlob: Blob) => Promise<TranscriptSegment[]>
}

export function useTranscription(
  sessionId: string,
  isRecording: boolean,
): UseTranscriptionReturn {
  const [segments, setSegments] = useState<TranscriptSegment[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [currentSegment, setCurrentSegment] = useState<TranscriptSegment | null>(null)

  const indexRef = useRef(0)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const startTimeRef = useRef<number>(0)

  const clearScheduled = useCallback(() => {
    if (timeoutRef.current !== null) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
  }, [])

  // ── Real STT: send audio blob to API ────────────────────────────────────

  const transcribeAudio = useCallback(async (audioBlob: Blob): Promise<TranscriptSegment[]> => {
    setIsProcessing(true)

    try {
      const formData = new FormData()
      formData.append('audio', audioBlob, 'recording.webm')

      const response = await fetch('/api/transcribe', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        console.error('Transcription failed:', errorData)
        setIsProcessing(false)
        return []
      }

      const data = await response.json()
      const newSegments: TranscriptSegment[] = data.segments ?? []

      setSegments(newSegments)
      if (newSegments.length > 0) {
        setCurrentSegment(newSegments[newSegments.length - 1])
      }
      setIsProcessing(false)
      return newSegments
    } catch (error) {
      console.error('Transcription error:', error)
      setIsProcessing(false)
      return []
    }
  }, [])

  // ── Mock mode: feed pre-scripted segments ───────────────────────────────

  const scheduleNext = useCallback(() => {
    if (indexRef.current >= MOCK_CONVERSATION.length) {
      setIsProcessing(false)
      return
    }

    const delay = 2000 + Math.random() * 2000

    timeoutRef.current = setTimeout(() => {
      const mock = MOCK_CONVERSATION[indexRef.current]
      if (!mock) {
        setIsProcessing(false)
        return
      }

      const elapsed = (Date.now() - startTimeRef.current) / 1000

      const segment: TranscriptSegment = {
        id: `seg-${sessionId}-${indexRef.current}`,
        speaker: mock.speaker,
        text: mock.text,
        startTime: Math.max(0, elapsed - 2),
        endTime: elapsed,
        confidence: 0.85 + Math.random() * 0.14,
      }

      indexRef.current += 1
      setSegments((prev) => [...prev, segment])
      setCurrentSegment(segment)
      setIsProcessing(true)

      scheduleNext()
    }, delay)
  }, [sessionId])

  // Start / stop feeding segments based on recording state (mock mode only)
  useEffect(() => {
    if (featureFlags.useRealTranscription) return // Real mode uses transcribeAudio

    if (isRecording) {
      if (indexRef.current === 0) {
        startTimeRef.current = Date.now()
        setSegments([])
        setCurrentSegment(null)
      }
      setIsProcessing(true)
      scheduleNext()
    } else {
      clearScheduled()
      setIsProcessing(false)
    }

    return () => clearScheduled()
  }, [isRecording, scheduleNext, clearScheduled])

  // Reset when session changes
  useEffect(() => {
    indexRef.current = 0
    setSegments([])
    setCurrentSegment(null)
    setIsProcessing(false)
    clearScheduled()
  }, [sessionId, clearScheduled])

  return {
    segments,
    isProcessing,
    currentSegment,
    transcribeAudio,
  }
}
