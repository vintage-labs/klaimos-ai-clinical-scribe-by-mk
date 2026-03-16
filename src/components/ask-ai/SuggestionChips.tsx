// =============================================================================
// SuggestionChips — src/components/ask-ai/SuggestionChips.tsx
// Pre-built suggestion chips shown when the AI chat is empty.
// =============================================================================

import { cn } from '@/lib/utils'

const suggestions = [
  'Split into sections',
  'Write referral letter',
  'Suggest billing codes',
  'Reformat note',
  'Calculate BMI',
  'Translate to Spanish',
  'Summarize session',
  'Write patient letter',
] as const

interface SuggestionChipsProps {
  onSend: (message: string) => void
  className?: string
}

export function SuggestionChips({ onSend, className }: SuggestionChipsProps) {
  return (
    <div className={cn('flex flex-wrap gap-2', className)}>
      {suggestions.map((suggestion) => (
        <button
          key={suggestion}
          type="button"
          onClick={() => onSend(suggestion)}
          className={cn(
            'inline-flex items-center rounded-full border border-border px-3 py-1.5',
            'text-xs font-medium text-text-secondary',
            'transition-all duration-200',
            'hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500',
            'active:scale-95',
          )}
        >
          {suggestion}
        </button>
      ))}
    </div>
  )
}
