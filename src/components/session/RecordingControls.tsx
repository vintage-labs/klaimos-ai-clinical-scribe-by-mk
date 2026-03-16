// =============================================================================
// RecordingControls — src/components/session/RecordingControls.tsx
// Recording control bar with start/stop/pause/resume buttons, timer,
// audio level meter, and audio bars visualiser.
// =============================================================================

import { Button } from '@/components/ui'
import { AudioBars } from '@/components/brand'
import { SessionTimer } from '@/components/session/SessionTimer'
import { cn } from '@/lib/utils'
import { Mic, Square, Pause, Play } from 'lucide-react'

interface RecordingControlsProps {
  isRecording: boolean
  isPaused: boolean
  audioLevel: number
  seconds: number
  canStart: boolean
  onStart: () => void
  onStop: () => void
  onPause: () => void
  onResume: () => void
  error: string | null
}

export function RecordingControls({
  isRecording,
  isPaused,
  audioLevel,
  seconds,
  canStart,
  onStart,
  onStop,
  onPause,
  onResume,
  error,
}: RecordingControlsProps) {
  return (
    <div className="flex items-center gap-3">
      {/* ── Main action button ────────────────────────────────────────── */}
      {!isRecording ? (
        <Button
          variant="success"
          size="default"
          disabled={!canStart}
          onClick={onStart}
          className="gap-1.5 transition-all duration-200"
        >
          <Mic size={15} />
          Start Session
        </Button>
      ) : isPaused ? (
        <div className="flex items-center gap-1.5">
          <Button
            variant="default"
            size="default"
            onClick={onResume}
            className="gap-1.5 bg-warning-500 hover:bg-warning-600 transition-all duration-200"
          >
            <Play size={15} />
            Resume
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={onStop}
            className="gap-1.5 transition-all duration-200"
          >
            <Square size={14} />
            Stop
          </Button>
        </div>
      ) : (
        <div className="flex items-center gap-1.5">
          <Button
            variant="destructive"
            size="default"
            onClick={onStop}
            className="gap-1.5 animate-pulse-slow transition-all duration-200"
          >
            <div className="h-2 w-2 rounded-full bg-white animate-pulse" />
            Recording
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onPause}
            className="gap-1.5 transition-all duration-200"
          >
            <Pause size={14} />
            Pause
          </Button>
        </div>
      )}

      {/* ── Timer ─────────────────────────────────────────────────────── */}
      <SessionTimer seconds={seconds} isRecording={isRecording && !isPaused} />

      {/* ── Audio bars (visible only while actively recording) ─────── */}
      {isRecording && !isPaused && (
        <AudioBars isActive barCount={5} className="h-5" />
      )}

      {/* ── Audio level meter (inline, compact) ──────────────────────── */}
      {isRecording && (
        <div className="flex items-center gap-1.5 ml-1">
          <span className="text-[9px] uppercase tracking-wider text-text-tertiary font-medium">
            Lvl
          </span>
          <div className="w-16 h-1 rounded-full bg-surface-tertiary overflow-hidden">
            <div
              className={cn(
                'h-full rounded-full transition-all duration-100',
                audioLevel > 0.6
                  ? 'bg-danger-500'
                  : audioLevel > 0.3
                    ? 'bg-warning-500'
                    : 'bg-success-500',
              )}
              style={{ width: `${Math.min(audioLevel * 100, 100)}%` }}
            />
          </div>
        </div>
      )}

      {/* ── Error message ────────────────────────────────────────────────── */}
      {error && (
        <span className="text-xs text-danger-600 animate-fade-in">
          {error}
        </span>
      )}
    </div>
  )
}
