import { cn } from '@/lib/utils'

export type OrbState = 'idle' | 'listening' | 'thinking' | 'responding'

interface OrbProps {
  state?: OrbState
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const sizeMap = {
  sm: 'w-6 h-6',
  md: 'w-8 h-8',
  lg: 'w-12 h-12',
}

const stateStyles: Record<OrbState, string> = {
  idle: 'bg-gradient-to-br from-primary-400 to-accent-500 opacity-70',
  listening: 'bg-gradient-to-br from-success-500 to-primary-500 animate-pulse-slow',
  thinking: 'bg-gradient-to-br from-accent-400 to-secondary-500 animate-orb-glow',
  responding: 'bg-gradient-to-br from-primary-500 to-accent-600 animate-pulse',
}

export function Orb({ state = 'idle', size = 'md', className }: OrbProps) {
  return (
    <div
      className={cn(
        'rounded-full transition-all duration-500',
        sizeMap[size],
        stateStyles[state],
        className
      )}
      role="status"
      aria-label={`AI status: ${state}`}
    />
  )
}
