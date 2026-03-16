import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { formatRelativeTime } from '@/lib/utils'
import { Settings, RefreshCw, Loader2, Plus } from 'lucide-react'
import type { ConnectorDefinition, ConnectorConnection } from '@/types'

interface ConnectorCardProps {
  definition: ConnectorDefinition
  connection?: ConnectorConnection
  onConfigure: () => void
  onSyncNow?: () => void
}

function StatusDot({ status }: { status: ConnectorConnection['status'] }) {
  return (
    <span
      className={cn(
        'inline-block h-2.5 w-2.5 rounded-full',
        status === 'connected' && 'bg-green-500',
        status === 'error' && 'bg-red-500',
        status === 'syncing' && 'bg-blue-500 animate-pulse',
        status === 'disconnected' && 'bg-gray-400'
      )}
    />
  )
}

export function ConnectorCard({
  definition,
  connection,
  onConfigure,
  onSyncNow,
}: ConnectorCardProps) {
  const isConnected = connection?.status === 'connected'
  const isError = connection?.status === 'error'
  const isSyncing = connection?.status === 'syncing'
  const isDisconnected = !connection || connection.status === 'disconnected'

  // Unconfigured system — no connection at all
  if (!connection) {
    return (
      <Card className="border-dashed border-2">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div
              className={cn(
                'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-sm font-bold',
                definition.iconColor
              )}
            >
              {definition.displayName.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm">{definition.displayName}</p>
              <p className="text-xs text-text-secondary mt-0.5 line-clamp-2">
                {definition.description}
              </p>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs text-text-tertiary">
              <StatusDot status="disconnected" />
              Not Connected
            </span>
            <Button size="sm" variant="outline" onClick={onConfigure}>
              <Plus className="h-3.5 w-3.5" />
              Set Up
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div
            className={cn(
              'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-sm font-bold',
              definition.iconColor
            )}
          >
            {definition.displayName.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <p className="font-medium text-sm">{definition.displayName}</p>
              {isConnected && <Badge variant="success">Connected</Badge>}
              {isError && <Badge variant="destructive">Error</Badge>}
              {isSyncing && (
                <Badge variant="default">
                  <Loader2 className="h-3 w-3 animate-spin mr-1" />
                  Syncing
                </Badge>
              )}
            </div>
            <p className="text-xs text-text-secondary mt-0.5 line-clamp-2">
              {definition.description}
            </p>
          </div>
        </div>

        {/* Status details */}
        <div className="mt-3 flex items-center gap-3 text-xs text-text-secondary">
          <span className="flex items-center gap-1.5">
            <StatusDot status={connection.status} />
            {isConnected && 'Connected'}
            {isError && 'Error'}
            {isSyncing && 'Syncing...'}
            {isDisconnected && 'Disconnected'}
          </span>
          {connection.lastSyncAt && (
            <span>Last sync: {formatRelativeTime(connection.lastSyncAt)}</span>
          )}
          {(connection.recordsSynced ?? 0) > 0 && (
            <span>{connection.recordsSynced} records synced</span>
          )}
        </div>

        {/* Actions */}
        <div className="mt-4 flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={onConfigure}>
            <Settings className="h-3.5 w-3.5" />
            Configure
          </Button>
          {(isConnected || isError || isSyncing) && onSyncNow && (
            <Button
              size="sm"
              variant="ghost"
              onClick={onSyncNow}
              disabled={isSyncing}
            >
              {isSyncing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" />
              )}
              Sync Now
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
