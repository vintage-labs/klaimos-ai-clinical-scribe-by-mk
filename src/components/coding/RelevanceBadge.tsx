// =============================================================================
// RelevanceBadge — src/components/coding/RelevanceBadge.tsx
// Visual indicator for code relevance level (primary, secondary, suggested).
// =============================================================================

import type { RelevanceLevel } from '@/types'
import { Badge } from '@/components/ui'
import { cn } from '@/lib/utils'

interface RelevanceBadgeProps {
  relevance: RelevanceLevel
}

const relevanceConfig: Record<
  RelevanceLevel,
  { label: string; variant: 'default' | 'outline' | 'accent'; className?: string }
> = {
  primary: {
    label: 'Primary',
    variant: 'default',
  },
  secondary: {
    label: 'Secondary',
    variant: 'outline',
  },
  suggested: {
    label: 'Suggested',
    variant: 'accent',
    className: 'border-dashed border-accent-300',
  },
}

export function RelevanceBadge({ relevance }: RelevanceBadgeProps) {
  const config = relevanceConfig[relevance]

  return (
    <Badge
      variant={config.variant}
      className={cn('text-[10px] px-1.5 py-0', config.className)}
    >
      {config.label}
    </Badge>
  )
}
