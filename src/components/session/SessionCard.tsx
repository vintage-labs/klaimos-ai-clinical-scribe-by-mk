import { cn } from '@/lib/utils'
import type { Session } from '@/types'
import { formatRelativeTime, formatDuration } from '@/lib/utils'
import { Mic, FileText, Clock } from 'lucide-react'

interface SessionCardProps {
  session: Session
  isActive: boolean
  onClick: () => void
}

const statusConfig: Record<string, { dot: string; variant: 'default' | 'success' | 'warning' | 'secondary' | 'destructive' }> = {
  new: { dot: 'bg-text-tertiary', variant: 'secondary' },
  recording: { dot: 'bg-danger-500 animate-pulse', variant: 'destructive' },
  transcribing: { dot: 'bg-warning-500 animate-pulse', variant: 'warning' },
  paused: { dot: 'bg-warning-500', variant: 'warning' },
  completed: { dot: 'bg-success-500', variant: 'success' },
  archived: { dot: 'bg-text-tertiary', variant: 'secondary' },
}

const typeIcons: Record<string, typeof Mic> = {
  consultation: Mic,
  'follow-up': Clock,
  intake: FileText,
  therapy: Mic,
  procedure: Mic,
  telehealth: Mic,
}

export function SessionCard({ session, isActive, onClick }: SessionCardProps) {
  const status = statusConfig[session.status] || statusConfig.new
  const Icon = typeIcons[session.type] || Mic

  return (
    <button
      onClick={onClick}
      className={cn(
        'group flex w-full flex-col gap-1 rounded-lg px-3 py-2.5 text-left transition-colors cursor-pointer',
        isActive
          ? 'bg-primary-50 border border-primary-200'
          : 'hover:bg-surface-secondary border border-transparent'
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Icon size={14} className="shrink-0 text-text-tertiary" />
          <span className="text-sm font-medium truncate">{session.title}</span>
        </div>
        <div className={cn('mt-1 h-2 w-2 shrink-0 rounded-full', status.dot)} />
      </div>

      <div className="flex items-center gap-2 text-[11px] text-text-tertiary/70">
        <span>{formatRelativeTime(session.updatedAt)}</span>
        {session.duration > 0 && (
          <>
            <span>·</span>
            <span>{formatDuration(session.duration)}</span>
          </>
        )}
        {session.specialty && (
          <>
            <span>·</span>
            <span className="capitalize">{session.specialty.replace('-', ' ')}</span>
          </>
        )}
      </div>

      {/* Tags hidden to reduce visual noise */}
    </button>
  )
}
