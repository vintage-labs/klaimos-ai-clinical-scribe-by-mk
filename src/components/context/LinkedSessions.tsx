// =============================================================================
// LinkedSessions — src/components/context/LinkedSessions.tsx
// Link previous sessions for context. Shows linked sessions and a picker
// to add more (up to maxLinkedSessions).
// =============================================================================

import { useState, useRef, useEffect } from 'react'
import { Button, Badge } from '@/components/ui'
import { cn, formatDate } from '@/lib/utils'
import { featureFlags } from '@/config/feature-flags'
import { Link, X, Plus, ChevronDown } from 'lucide-react'
import type { Session } from '@/types'

interface LinkedSessionsProps {
  currentSessionId: string
  linkedSessionIds: string[]
  onLink: (sessionId: string) => void
  onUnlink: (sessionId: string) => void
  sessions: Session[]
}

const statusBadgeVariant: Record<string, 'success' | 'warning' | 'secondary' | 'destructive' | 'default'> = {
  new: 'secondary',
  recording: 'destructive',
  transcribing: 'warning',
  paused: 'warning',
  completed: 'success',
  archived: 'secondary',
}

export function LinkedSessions({
  currentSessionId,
  linkedSessionIds,
  onLink,
  onUnlink,
  sessions,
}: LinkedSessionsProps) {
  const [isPickerOpen, setIsPickerOpen] = useState(false)
  const pickerRef = useRef<HTMLDivElement>(null)

  const maxLinked = featureFlags.maxLinkedSessions
  const isAtMax = linkedSessionIds.length >= maxLinked

  // Sessions available to link: completed or archived, excluding current and already linked
  const availableSessions = sessions.filter(
    (s) =>
      s.id !== currentSessionId &&
      !linkedSessionIds.includes(s.id) &&
      (s.status === 'completed' || s.status === 'archived')
  )

  // Resolve linked session objects
  const linkedSessions = linkedSessionIds
    .map((id) => sessions.find((s) => s.id === id))
    .filter(Boolean) as Session[]

  // Close picker when clicking outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setIsPickerOpen(false)
      }
    }
    if (isPickerOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isPickerOpen])

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-text-primary">
          Linked Sessions
        </label>
        <span className="text-xs text-text-tertiary">
          {linkedSessionIds.length} / {maxLinked}
        </span>
      </div>

      {/* ── Linked sessions list ───────────────────────────────────────── */}
      {linkedSessions.length > 0 && (
        <ul className="flex flex-col gap-2">
          {linkedSessions.map((session) => (
            <li
              key={session.id}
              className="flex items-center gap-3 rounded-md border border-border bg-surface px-3 py-2"
            >
              <Link size={14} className="shrink-0 text-text-tertiary" />
              <div className="flex flex-col min-w-0 flex-1">
                <span className="text-sm font-medium truncate">
                  {session.title}
                </span>
                <span className="text-xs text-text-tertiary">
                  {formatDate(session.createdAt)}
                </span>
              </div>
              <Badge variant={statusBadgeVariant[session.status] ?? 'secondary'} className="shrink-0">
                {session.status}
              </Badge>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => onUnlink(session.id)}
                className="shrink-0 text-text-tertiary hover:text-danger-600"
              >
                <X size={14} />
              </Button>
            </li>
          ))}
        </ul>
      )}

      {linkedSessions.length === 0 && (
        <p className="text-xs text-text-tertiary py-2">
          No sessions linked. Link previous sessions to provide additional context.
        </p>
      )}

      {/* ── Max reached message ────────────────────────────────────────── */}
      {isAtMax && (
        <p className="text-xs text-warning-600">
          Maximum {maxLinked} sessions linked
        </p>
      )}

      {/* ── Link session picker ────────────────────────────────────────── */}
      <div className="relative" ref={pickerRef}>
        <Button
          variant="outline"
          size="sm"
          disabled={isAtMax}
          onClick={() => setIsPickerOpen((prev) => !prev)}
          className="gap-2 w-full justify-between"
        >
          <span className="flex items-center gap-2">
            <Plus size={14} />
            Link Session
          </span>
          <ChevronDown
            size={14}
            className={cn(
              'transition-transform',
              isPickerOpen && 'rotate-180'
            )}
          />
        </Button>

        {isPickerOpen && (
          <div className="absolute z-10 mt-1 w-full rounded-md border border-border bg-surface shadow-lg max-h-48 overflow-auto">
            {availableSessions.length === 0 ? (
              <div className="px-3 py-4 text-center text-xs text-text-tertiary">
                No sessions available to link
              </div>
            ) : (
              <ul>
                {availableSessions.map((session) => (
                  <li key={session.id}>
                    <button
                      onClick={() => {
                        onLink(session.id)
                        setIsPickerOpen(false)
                      }}
                      className="flex w-full items-center gap-3 px-3 py-2 text-left transition-colors hover:bg-surface-secondary cursor-pointer"
                    >
                      <div className="flex flex-col min-w-0 flex-1">
                        <span className="text-sm font-medium truncate">
                          {session.title}
                        </span>
                        <span className="text-xs text-text-tertiary">
                          {formatDate(session.createdAt)}
                        </span>
                      </div>
                      <Badge
                        variant={statusBadgeVariant[session.status] ?? 'secondary'}
                        className="shrink-0"
                      >
                        {session.status}
                      </Badge>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
