// =============================================================================
// useTimer — src/hooks/useTimer.ts
// Simple timer hook with start/stop/reset and formatted output.
// =============================================================================

import { useState, useRef, useCallback, useEffect } from 'react'
import { formatDuration } from '@/lib/utils'

interface UseTimerReturn {
  /** Elapsed seconds. */
  seconds: number
  /** Formatted string: "MM:SS" or "HH:MM:SS". */
  formatted: string
  /** Start (or resume) the timer. */
  start: () => void
  /** Pause the timer, keeping elapsed time. */
  stop: () => void
  /** Reset the timer to zero and stop. */
  reset: () => void
  /** Whether the timer is currently running. */
  isRunning: boolean
}

export function useTimer(): UseTimerReturn {
  const [seconds, setSeconds] = useState(0)
  const [isRunning, setIsRunning] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const clearTimer = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [])

  const start = useCallback(() => {
    if (intervalRef.current !== null) return // already running
    setIsRunning(true)
    intervalRef.current = setInterval(() => {
      setSeconds((prev) => prev + 1)
    }, 1000)
  }, [])

  const stop = useCallback(() => {
    clearTimer()
    setIsRunning(false)
  }, [clearTimer])

  const reset = useCallback(() => {
    clearTimer()
    setIsRunning(false)
    setSeconds(0)
  }, [clearTimer])

  // Cleanup on unmount
  useEffect(() => {
    return () => clearTimer()
  }, [clearTimer])

  return {
    seconds,
    formatted: formatDuration(seconds),
    start,
    stop,
    reset,
    isRunning,
  }
}
