// =============================================================================
// ContextInput — src/components/context/ContextInput.tsx
// Free-text context input with character count indicator.
// =============================================================================

import { Textarea } from '@/components/ui'
import { cn } from '@/lib/utils'

const MAX_CHARS = 5000

interface ContextInputProps {
  value: string
  onChange: (value: string) => void
}

export function ContextInput({ value, onChange }: ContextInputProps) {
  const charCount = value.length
  const isNearLimit = charCount > MAX_CHARS * 0.9
  const isAtLimit = charCount >= MAX_CHARS

  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-medium text-text-primary">
        Session Context
      </label>
      <Textarea
        value={value}
        onChange={(e) => {
          if (e.target.value.length <= MAX_CHARS) {
            onChange(e.target.value)
          }
        }}
        placeholder="Add context for this session... (e.g., patient history, relevant notes, prior diagnoses)"
        className="min-h-[140px] resize-y"
      />
      <div className="flex justify-end">
        <span
          className={cn(
            'text-xs',
            isAtLimit
              ? 'text-danger-600 font-medium'
              : isNearLimit
                ? 'text-warning-600'
                : 'text-text-tertiary'
          )}
        >
          {charCount.toLocaleString()} / {MAX_CHARS.toLocaleString()}
        </span>
      </div>
    </div>
  )
}
