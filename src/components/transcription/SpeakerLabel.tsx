import { cn } from '@/lib/utils'
import type { Speaker } from '@/types'

interface SpeakerLabelProps {
  speaker: Speaker
}

const speakerConfig: Record<Speaker, { label: string; color: string }> = {
  clinician: {
    label: 'Clinician',
    color: 'text-blue-600',
  },
  patient: {
    label: 'Patient',
    color: 'text-emerald-600',
  },
}

export function SpeakerLabel({ speaker }: SpeakerLabelProps) {
  const config = speakerConfig[speaker]

  return (
    <span
      className={cn(
        'text-[11px] font-semibold uppercase tracking-wide',
        config.color,
      )}
    >
      {config.label}
    </span>
  )
}
