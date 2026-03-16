// =============================================================================
// ActionButtons — src/components/ask-ai/ActionButtons.tsx
// Action buttons displayed below AI assistant messages.
// =============================================================================

import { useState } from 'react'
import {
  Copy,
  FilePlus,
  FileOutput,
  ExternalLink,
  ThumbsUp,
  ThumbsDown,
  Check,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { AIAction } from '@/stores/ask-ai.store'

const iconMap: Record<AIAction['type'], React.ElementType> = {
  copy: Copy,
  'add-to-note': FilePlus,
  'replace-note': FileOutput,
  'new-tab': ExternalLink,
  'thumbs-up': ThumbsUp,
  'thumbs-down': ThumbsDown,
}

interface ActionButtonsProps {
  actions: AIAction[]
  messageId: string
  onAction: (messageId: string, type: AIAction['type']) => void
}

export function ActionButtons({ actions, messageId, onAction }: ActionButtonsProps) {
  const [confirmedAction, setConfirmedAction] = useState<string | null>(null)

  const handleAction = (action: AIAction) => {
    onAction(messageId, action.type)
    setConfirmedAction(action.id)

    // Clear confirmation after 2 seconds
    setTimeout(() => {
      setConfirmedAction(null)
    }, 2000)
  }

  return (
    <div className="flex flex-wrap gap-1.5 mt-2">
      {actions.map((action) => {
        const Icon = iconMap[action.type]
        const isConfirmed = confirmedAction === action.id

        return (
          <button
            key={action.id}
            type="button"
            onClick={() => handleAction(action)}
            disabled={isConfirmed}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-md px-2 py-1',
              'text-[11px] font-medium transition-all duration-200',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500',
              isConfirmed
                ? 'bg-success-50 text-success-600 border border-success-200'
                : 'bg-surface-secondary text-text-secondary border border-border hover:bg-surface-tertiary hover:text-text-primary',
            )}
          >
            {isConfirmed ? (
              <Check className="h-3 w-3" />
            ) : (
              <Icon className="h-3 w-3" />
            )}
            <span>{isConfirmed ? 'Done' : action.label}</span>
          </button>
        )
      })}
    </div>
  )
}
