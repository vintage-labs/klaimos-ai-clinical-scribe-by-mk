// =============================================================================
// CodeProgress — src/components/coding/CodeProgress.tsx
// Animated progress bar for code confirmation status.
// Transitions from red → yellow → green as codes are confirmed.
// =============================================================================

import { cn } from '@/lib/utils'

interface CodeProgressProps {
  confirmed: number
  total: number
}

export function CodeProgress({ confirmed, total }: CodeProgressProps) {
  const percentage = total === 0 ? 0 : Math.round((confirmed / total) * 100)

  // Determine color based on percentage
  const getBarColor = () => {
    if (percentage === 0) return 'bg-danger-500'
    if (percentage < 50) return 'bg-danger-400'
    if (percentage < 75) return 'bg-warning-500'
    if (percentage < 100) return 'bg-success-400'
    return 'bg-success-500'
  }

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-text-secondary">
          {confirmed}/{total} confirmed
        </span>
        <span
          className={cn(
            'font-semibold tabular-nums',
            percentage === 100
              ? 'text-success-600'
              : percentage >= 50
                ? 'text-warning-600'
                : 'text-danger-600',
          )}
        >
          {percentage}%
        </span>
      </div>
      <div className="relative h-2 w-full overflow-hidden rounded-full bg-surface-tertiary">
        <div
          className={cn(
            'h-full rounded-full transition-all duration-500 ease-out',
            getBarColor(),
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}
