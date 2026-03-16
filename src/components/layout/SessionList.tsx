import { cn } from '@/lib/utils'
import { Input } from '@/components/ui'
import { Select } from '@/components/ui'
import { ScrollArea } from '@/components/ui'
import { SessionCard } from '@/components/session/SessionCard'
import type { Session, SessionStatus } from '@/types'
import { Search } from 'lucide-react'

interface SessionListProps {
  sessions: Session[]
  activeSessionId: string | null
  searchQuery: string
  statusFilter: SessionStatus | 'all'
  onSearchChange: (query: string) => void
  onStatusFilterChange: (status: SessionStatus | 'all') => void
  onSessionClick: (id: string) => void
  className?: string
}

const statusOptions = [
  { value: 'all', label: 'All Sessions' },
  { value: 'new', label: 'New' },
  { value: 'recording', label: 'Recording' },
  { value: 'transcribing', label: 'Transcribing' },
  { value: 'completed', label: 'Completed' },
  { value: 'archived', label: 'Archived' },
]

export function SessionList({
  sessions,
  activeSessionId,
  searchQuery,
  statusFilter,
  onSearchChange,
  onStatusFilterChange,
  onSessionClick,
  className,
}: SessionListProps) {
  return (
    <div className={cn('flex h-full flex-col border-r border-border bg-surface', className)}>
      {/* Search and filters */}
      <div className="flex flex-col gap-1.5 border-b border-border px-3 py-2">
        <div className="relative">
          <Search size={16} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-text-tertiary" />
          <Input
            placeholder="Search sessions..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-8 h-8 text-sm"
          />
        </div>
        <Select
          options={statusOptions}
          value={statusFilter}
          onChange={(e) => onStatusFilterChange(e.target.value as SessionStatus | 'all')}
          className="h-8 text-sm"
        />
      </div>

      {/* Session list */}
      <ScrollArea className="flex-1 p-2">
        {sessions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <p className="text-sm text-text-secondary">No sessions found</p>
            <p className="text-xs text-text-tertiary mt-1">
              {searchQuery ? 'Try a different search term' : 'Create a new session to get started'}
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-0.5">
            {sessions.map((session) => (
              <SessionCard
                key={session.id}
                session={session}
                isActive={session.id === activeSessionId}
                onClick={() => onSessionClick(session.id)}
              />
            ))}
          </div>
        )}
      </ScrollArea>

      {/* Count */}
      <div className="border-t border-border px-3 py-2">
        <p className="text-xs text-text-tertiary">
          {sessions.length} session{sessions.length !== 1 ? 's' : ''}
        </p>
      </div>
    </div>
  )
}
