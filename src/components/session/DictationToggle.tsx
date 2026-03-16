// =============================================================================
// DictationToggle — src/components/session/DictationToggle.tsx
// Toggles between conversation mode (two speakers) and dictation mode
// (clinician only).
// =============================================================================

import { Switch, Label } from '@/components/ui'
import { cn } from '@/lib/utils'

interface DictationToggleProps {
  isDictation: boolean
  onToggle: (isDictation: boolean) => void
}

export function DictationToggle({ isDictation, onToggle }: DictationToggleProps) {
  return (
    <div className="flex items-center gap-3">
      <Label
        className={cn(
          'text-xs font-medium transition-colors cursor-pointer select-none',
          !isDictation ? 'text-text-primary' : 'text-text-tertiary',
        )}
        onClick={() => onToggle(false)}
      >
        Conversation
      </Label>
      <Switch
        checked={isDictation}
        onCheckedChange={onToggle}
      />
      <Label
        className={cn(
          'text-xs font-medium transition-colors cursor-pointer select-none',
          isDictation ? 'text-text-primary' : 'text-text-tertiary',
        )}
        onClick={() => onToggle(true)}
      >
        Dictation
      </Label>
    </div>
  )
}
