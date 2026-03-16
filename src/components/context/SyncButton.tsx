// =============================================================================
// SyncButton — src/components/context/SyncButton.tsx
// Button to trigger note generation/regeneration from context.
// =============================================================================

import { Button } from '@/components/ui'
import { RefreshCw, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'

interface SyncButtonProps {
  hasTranscript: boolean
  hasContext: boolean
  isGenerating: boolean
  onClick: () => void
}

export function SyncButton({
  hasTranscript,
  hasContext,
  isGenerating,
  onClick,
}: SyncButtonProps) {
  // Only show when there's context available
  if (!hasContext) return null

  const isRegenerate = hasTranscript && hasContext
  const label = isRegenerate ? 'Regenerate with Context' : 'Generate Note from Context'
  const Icon = isRegenerate ? RefreshCw : Sparkles

  return (
    <Button
      variant={isRegenerate ? 'outline' : 'default'}
      size="default"
      disabled={isGenerating}
      onClick={onClick}
      className={cn(
        'gap-2 w-full transition-all duration-200',
        isGenerating && 'opacity-80'
      )}
    >
      <Icon
        size={16}
        className={cn(isGenerating && 'animate-spin')}
      />
      {isGenerating ? 'Generating...' : label}
    </Button>
  )
}
