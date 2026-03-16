// =============================================================================
// TranscriptLine — src/components/transcription/TranscriptLine.tsx
// Individual transcript segment with speaker label, timestamp, and text.
// =============================================================================

import { SpeakerLabel } from '@/components/transcription/SpeakerLabel'
import { formatDuration } from '@/lib/utils'
import type { TranscriptSegment } from '@/types'

interface TranscriptLineProps {
  segment: TranscriptSegment
}

export function TranscriptLine({ segment }: TranscriptLineProps) {
  return (
    <div className="flex gap-3 animate-fade-in py-3">
      <div className="flex flex-col items-end gap-0.5 shrink-0 w-16">
        <SpeakerLabel speaker={segment.speaker} />
        <span className="text-[10px] text-slate-400 font-mono tabular-nums">
          {formatDuration(Math.round(segment.startTime))}
        </span>
      </div>
      <p className="text-[13px] leading-relaxed text-slate-700 flex-1">
        {segment.text}
      </p>
    </div>
  )
}
