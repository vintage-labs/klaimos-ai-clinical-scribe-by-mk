import * as React from 'react'
import { cn } from '@/lib/utils'

interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: number
  max?: number
  variant?: 'default' | 'success' | 'warning' | 'danger'
}

const variantColors = {
  default: 'bg-primary-500',
  success: 'bg-success-500',
  warning: 'bg-warning-500',
  danger: 'bg-danger-500',
}

function Progress({ value = 0, max = 100, variant = 'default', className, ...props }: ProgressProps) {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100))

  return (
    <div
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      className={cn('relative h-2 w-full overflow-hidden rounded-full bg-surface-tertiary', className)}
      {...props}
    >
      <div
        className={cn('h-full rounded-full transition-all duration-300', variantColors[variant])}
        style={{ width: `${percentage}%` }}
      />
    </div>
  )
}

export { Progress }
