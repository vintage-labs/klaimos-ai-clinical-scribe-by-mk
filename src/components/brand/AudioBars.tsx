import { cn } from '@/lib/utils'

interface AudioBarsProps {
  isActive?: boolean
  barCount?: number
  className?: string
}

export function AudioBars({ isActive = false, barCount = 5, className }: AudioBarsProps) {
  return (
    <div
      className={cn('flex items-end gap-0.5', className)}
      role="status"
      aria-label={isActive ? 'Recording active' : 'Recording inactive'}
    >
      {Array.from({ length: barCount }).map((_, i) => (
        <div
          key={i}
          className={cn(
            'w-1 rounded-full transition-all duration-150',
            isActive ? 'bg-success-500' : 'bg-border'
          )}
          style={{
            height: isActive ? undefined : '8px',
            animation: isActive
              ? `audio-bar ${0.5 + i * 0.1}s ease-in-out infinite alternate`
              : 'none',
          }}
        />
      ))}
      {isActive && (
        <style>{`
          @keyframes audio-bar {
            0% { height: 4px; }
            100% { height: ${16 + Math.random() * 8}px; }
          }
        `}</style>
      )}
    </div>
  )
}
