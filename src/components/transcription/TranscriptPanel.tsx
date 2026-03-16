// =============================================================================
// TranscriptPanel — src/components/transcription/TranscriptPanel.tsx
// Scrollable panel displaying all transcript segments with auto-scroll.
// =============================================================================

import { useEffect, useRef } from 'react'
import { TranscriptLine } from '@/components/transcription/TranscriptLine'
import { cn } from '@/lib/utils'
import { MessageSquareText, Loader2 } from 'lucide-react'
import type { TranscriptSegment } from '@/types'

interface TranscriptPanelProps {
  segments: TranscriptSegment[]
  isRecording: boolean
  isProcessing: boolean
}

export function TranscriptPanel({ segments, isRecording, isProcessing }: TranscriptPanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to bottom when new segments arrive
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [segments.length])

  // ── Empty state ─────────────────────────────────────────────────────────

  if (segments.length === 0 && !isRecording) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
        <div className="rounded-full bg-surface-tertiary p-4">
          <MessageSquareText size={24} className="text-text-tertiary" />
        </div>
        <div>
          <p className="text-sm font-medium text-text-secondary">No transcript yet</p>
          <p className="text-xs text-text-tertiary mt-1">
            Start recording to see the transcript
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      <div
        ref={scrollRef}
        className="flex-1 overflow-auto divide-y divide-border-light"
      >
        {segments.map((segment) => (
          <TranscriptLine key={segment.id} segment={segment} />
        ))}
      </div>

      {/* ── Processing indicator ──────────────────────────────────────── */}
      {isRecording && isProcessing && (
        <div
          className={cn(
            'flex items-center gap-2 border-t border-border px-3 py-2',
            'text-xs text-text-tertiary animate-fade-in',
          )}
        >
          <Loader2 size={12} className="animate-spin text-primary-500" />
          <span>Processing...</span>
        </div>
      )}
    </div>
  )
}
