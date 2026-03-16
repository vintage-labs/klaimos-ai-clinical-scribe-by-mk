// =============================================================================
// SyncStatus — src/components/ehr/SyncStatus.tsx
// Bidirectional sync status display for an EHR connection.
// =============================================================================

import type { ConnectorConnection } from '@/types'
import { Badge, Button } from '@/components/ui'
import { formatRelativeTime } from '@/lib/utils'
import {
  ArrowRight,
  ArrowLeft,
  ArrowLeftRight,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Loader2,
  Clock,
} from 'lucide-react'

interface SyncStatusProps {
  connection: ConnectorConnection
  onRetry?: () => void
}

export function SyncStatus({ connection, onRetry }: SyncStatusProps) {
  const directionIcon = {
    push: <ArrowRight size={14} />,
    pull: <ArrowLeft size={14} />,
    bidirectional: <ArrowLeftRight size={14} />,
  }

  const directionLabel = {
    push: 'Push Only',
    pull: 'Pull Only',
    bidirectional: 'Bidirectional',
  }

  const statusConfig: Record<
    string,
    { icon: React.ReactNode; label: string; variant: 'success' | 'secondary' | 'destructive' | 'default' }
  > = {
    connected: {
      icon: <CheckCircle2 size={14} />,
      label: 'Connected',
      variant: 'success',
    },
    disconnected: {
      icon: <XCircle size={14} />,
      label: 'Disconnected',
      variant: 'secondary',
    },
    error: {
      icon: <XCircle size={14} />,
      label: 'Sync Failed',
      variant: 'destructive',
    },
    syncing: {
      icon: <Loader2 size={14} className="animate-spin" />,
      label: 'Syncing...',
      variant: 'default',
    },
  }

  const config = statusConfig[connection.status] ?? statusConfig.disconnected

  return (
    <div className="space-y-3 rounded-lg border border-border bg-surface-secondary p-4">
      {/* ── Status & direction ─────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Badge variant={config.variant} className="flex items-center gap-1">
            {config.icon}
            {config.label}
          </Badge>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-text-secondary">
          {directionIcon[connection.syncDirection]}
          <span>{directionLabel[connection.syncDirection]}</span>
        </div>
      </div>

      {/* ── Sync details ───────────────────────────────────────────── */}
      <div className="flex items-center justify-between text-xs text-text-secondary">
        <div className="flex items-center gap-1.5">
          <Clock size={12} />
          <span>
            Last sync:{' '}
            {connection.lastSyncAt
              ? formatRelativeTime(connection.lastSyncAt)
              : 'Never'}
          </span>
        </div>

        <span>{connection.fieldMappings.length} fields mapped</span>
      </div>

      {/* ── Error detail ───────────────────────────────────────────── */}
      {connection.status === 'error' && (
        <div className="rounded-md bg-danger-50 px-3 py-2 text-xs text-danger-600">
          Connection timed out. The EHR server did not respond within the expected
          window. Please check your credentials and try again.
        </div>
      )}

      {/* ── Auto-refresh indicator ─────────────────────────────────── */}
      {connection.status === 'connected' && (
        <div className="flex items-center gap-1.5 text-xs text-success-600">
          <RefreshCw size={11} className="animate-spin-slow" />
          Auto-refresh enabled
        </div>
      )}

      {/* ── Retry button for errors ────────────────────────────────── */}
      {connection.status === 'error' && onRetry && (
        <Button size="sm" variant="outline" onClick={onRetry} className="w-full">
          <RefreshCw size={13} />
          Retry Sync
        </Button>
      )}
    </div>
  )
}
