// =============================================================================
// SessionTimer — src/components/session/SessionTimer.tsx
// Displays elapsed session time with a recording indicator dot.
// =============================================================================

import { cn } from '@/lib/utils'
import { formatDuration } from '@/lib/utils'

interface SessionTimerProps {
  /** Elapsed time in seconds. */
  seconds: number
  /** Whether the session is actively recording. */
  isRecording: boolean
}

export function SessionTimer({ seconds, isRecording }: SessionTimerProps) {
  return (
    <div className="flex items-center gap-1.5">
      <div
        className={cn(
          'h-2 w-2 rounded-full transition-colors',
          isRecording
            ? 'bg-danger-500 animate-pulse'
            : 'bg-text-tertiary',
        )}
      />
      <span
        className={cn(
          'font-mono text-xs font-medium tabular-nums tracking-wider',
          isRecording ? 'text-text-primary' : 'text-text-tertiary',
        )}
      >
        {formatDuration(seconds)}
      </span>
    </div>
  )
}
