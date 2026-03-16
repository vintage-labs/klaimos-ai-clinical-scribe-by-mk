import { Badge } from '@/components/ui/badge'
import { formatRelativeTime } from '@/lib/utils'
import { ArrowUpRight, ArrowDownLeft, ArrowLeftRight, Inbox } from 'lucide-react'
import type { SyncLogEntry } from '@/types'

interface SyncLogProps {
  entries: SyncLogEntry[]
}

function DirectionIcon({ direction }: { direction: SyncLogEntry['direction'] }) {
  switch (direction) {
    case 'push':
      return <ArrowUpRight className="h-3.5 w-3.5 text-blue-500" />
    case 'pull':
      return <ArrowDownLeft className="h-3.5 w-3.5 text-purple-500" />
    case 'bidirectional':
      return <ArrowLeftRight className="h-3.5 w-3.5 text-indigo-500" />
  }
}

function directionLabel(direction: SyncLogEntry['direction']) {
  switch (direction) {
    case 'push':
      return 'Push'
    case 'pull':
      return 'Pull'
    case 'bidirectional':
      return 'Bi-dir'
  }
}

function statusVariant(status: SyncLogEntry['status']) {
  switch (status) {
    case 'success':
      return 'success' as const
    case 'error':
      return 'destructive' as const
    case 'partial':
      return 'warning' as const
  }
}

function statusLabel(status: SyncLogEntry['status']) {
  switch (status) {
    case 'success':
      return 'Success'
    case 'error':
      return 'Error'
    case 'partial':
      return 'Partial'
  }
}

export function SyncLog({ entries }: SyncLogProps) {
  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-text-tertiary">
        <Inbox className="h-8 w-8 mb-2" />
        <p className="text-sm">No sync activity yet</p>
      </div>
    )
  }

  const displayed = entries.slice(0, 10)

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-left text-xs text-text-tertiary">
            <th className="pb-2 pr-4 font-medium">Time</th>
            <th className="pb-2 pr-4 font-medium">Direction</th>
            <th className="pb-2 pr-4 font-medium">Status</th>
            <th className="pb-2 pr-4 font-medium">Records</th>
            <th className="pb-2 font-medium">Message</th>
          </tr>
        </thead>
        <tbody>
          {displayed.map((entry) => (
            <tr
              key={entry.id}
              className="border-b border-border last:border-b-0"
            >
              <td className="py-2.5 pr-4 whitespace-nowrap text-text-secondary">
                {formatRelativeTime(entry.timestamp)}
              </td>
              <td className="py-2.5 pr-4">
                <span className="inline-flex items-center gap-1">
                  <DirectionIcon direction={entry.direction} />
                  <span className="text-text-secondary">
                    {directionLabel(entry.direction)}
                  </span>
                </span>
              </td>
              <td className="py-2.5 pr-4">
                <Badge variant={statusVariant(entry.status)}>
                  {statusLabel(entry.status)}
                </Badge>
              </td>
              <td className="py-2.5 pr-4 text-text-secondary whitespace-nowrap">
                {entry.recordsProcessed} processed
                {entry.recordsFailed > 0 && (
                  <span className="text-red-500">
                    {' '}/ {entry.recordsFailed} failed
                  </span>
                )}
              </td>
              <td className="py-2.5 text-text-secondary max-w-xs truncate">
                {entry.message}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
