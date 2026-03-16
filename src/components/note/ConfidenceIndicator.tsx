// =============================================================================
// ConfidenceIndicator — src/components/note/ConfidenceIndicator.tsx
// Inline confidence marker showing how well note content is supported by
// the transcript. Uses colour-coded icons with hover tooltips.
// =============================================================================

import type { ConfidenceLevel } from '@/types'
import { cn } from '@/lib/utils'
import { Tooltip } from '@/components/ui'
import { CheckCircle, Info, AlertTriangle, AlertOctagon } from 'lucide-react'

interface ConfidenceIndicatorProps {
  confidence: ConfidenceLevel
  score: number
  unverifiedCount: number
}

const CONFIDENCE_CONFIG: Record<
  ConfidenceLevel,
  {
    icon: typeof CheckCircle
    colorClass: string
    bgClass: string
    label: string
  }
> = {
  high: {
    icon: CheckCircle,
    colorClass: 'text-success-600',
    bgClass: 'bg-success-50',
    label: 'High confidence',
  },
  medium: {
    icon: Info,
    colorClass: 'text-warning-600',
    bgClass: 'bg-warning-50',
    label: 'Medium confidence',
  },
  low: {
    icon: AlertTriangle,
    colorClass: 'text-orange-600',
    bgClass: 'bg-orange-50',
    label: 'Low confidence',
  },
  unverified: {
    icon: AlertOctagon,
    colorClass: 'text-danger-600',
    bgClass: 'bg-danger-50',
    label: 'Not mentioned in transcript',
  },
}

export function ConfidenceIndicator({
  confidence,
  score,
  unverifiedCount,
}: ConfidenceIndicatorProps) {
  const config = CONFIDENCE_CONFIG[confidence]
  const Icon = config.icon

  const tooltipText = [
    `${config.label} (${Math.round(score * 100)}%)`,
    unverifiedCount > 0
      ? `${unverifiedCount} unverified claim${unverifiedCount > 1 ? 's' : ''}`
      : null,
  ]
    .filter(Boolean)
    .join(' \u2022 ')

  return (
    <Tooltip content={tooltipText} side="top">
      <div
        className={cn(
          'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium',
          config.bgClass,
          config.colorClass,
        )}
      >
        <Icon size={12} />
        <span>{Math.round(score * 100)}%</span>
      </div>
    </Tooltip>
  )
}
