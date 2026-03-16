// =============================================================================
// EHRConnect — src/components/ehr/EHRConnect.tsx
// EHR connection management panel: list, connect/disconnect, sync, mappings.
// =============================================================================

import { useState, useCallback } from 'react'
import type { ConnectorConnection, ConnectorSystem, EHRFieldMapping } from '@/types'
import { mockConnectorConnections } from '@/mock/data'
import { Badge, Button } from '@/components/ui'
import { SyncStatus } from './SyncStatus'
import { FieldMapping } from './FieldMapping'
import { formatRelativeTime } from '@/lib/utils'
import {
  Plug,
  PlugZap,
  RefreshCw,
  Settings2,
  ArrowRight,
  ArrowLeft,
  ArrowLeftRight,
  Plus,
  Loader2,
  CheckCircle2,
  XCircle,
  AlertTriangle,
} from 'lucide-react'

/** Human-readable names for each EHR system. */
const EHR_NAMES: Partial<Record<ConnectorSystem, string>> = {
  epic: 'Epic',
  cerner: 'Cerner',
  athena: 'Athena Health',
  allscripts: 'Allscripts',
  eclinicalworks: 'eClinicalWorks',
  nextgen: 'NextGen',
  'best-practice': 'Best Practice',
  'medical-director': 'Medical Director',
  custom: 'Custom',
}

/** Colour-coded icons for EHR system logos. */
const EHR_COLORS: Partial<Record<ConnectorSystem, string>> = {
  epic: 'bg-red-100 text-red-600',
  cerner: 'bg-orange-100 text-orange-600',
  athena: 'bg-blue-100 text-blue-600',
  allscripts: 'bg-teal-100 text-teal-600',
  eclinicalworks: 'bg-indigo-100 text-indigo-600',
  nextgen: 'bg-cyan-100 text-cyan-600',
  'best-practice': 'bg-emerald-100 text-emerald-600',
  'medical-director': 'bg-purple-100 text-purple-600',
  custom: 'bg-gray-100 text-gray-600',
}

export function EHRConnect() {
  const [connections, setConnections] = useState<ConnectorConnection[]>(mockConnectorConnections)
  const [mappingOpen, setMappingOpen] = useState(false)
  const [activeConnectionId, setActiveConnectionId] = useState<string | null>(null)
  const [expandedId, setExpandedId] = useState<string | null>(null)

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleConnect = useCallback((id: string) => {
    setConnections((prev) =>
      prev.map((c) =>
        c.id === id
          ? { ...c, status: 'connected' as const, lastSyncAt: new Date().toISOString() }
          : c
      )
    )
  }, [])

  const handleDisconnect = useCallback((id: string) => {
    setConnections((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, status: 'disconnected' as const } : c
      )
    )
  }, [])

  const handleSync = useCallback((id: string) => {
    setConnections((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, status: 'syncing' as const } : c
      )
    )
    // Simulate sync completing after 2 seconds
    setTimeout(() => {
      setConnections((prev) =>
        prev.map((c) =>
          c.id === id
            ? { ...c, status: 'connected' as const, lastSyncAt: new Date().toISOString() }
            : c
        )
      )
    }, 2000)
  }, [])

  const handleRetry = useCallback((id: string) => {
    handleSync(id)
  }, [handleSync])

  const handleOpenMappings = useCallback((id: string) => {
    setActiveConnectionId(id)
    setMappingOpen(true)
  }, [])

  const handleSaveMappings = useCallback(
    (mappings: EHRFieldMapping[]) => {
      if (!activeConnectionId) return
      setConnections((prev) =>
        prev.map((c) =>
          c.id === activeConnectionId ? { ...c, fieldMappings: mappings } : c
        )
      )
    },
    [activeConnectionId]
  )

  const toggleExpand = useCallback((id: string) => {
    setExpandedId((prev) => (prev === id ? null : id))
  }, [])

  const activeConnection = connections.find((c) => c.id === activeConnectionId)

  const directionIcon = {
    push: <ArrowRight size={13} />,
    pull: <ArrowLeft size={13} />,
    bidirectional: <ArrowLeftRight size={13} />,
  }

  const directionLabel = {
    push: 'Push',
    pull: 'Pull',
    bidirectional: 'Bidirectional',
  }

  const statusIcon = {
    connected: <CheckCircle2 size={14} className="text-success-600" />,
    disconnected: <XCircle size={14} className="text-text-tertiary" />,
    error: <AlertTriangle size={14} className="text-danger-500" />,
    syncing: <Loader2 size={14} className="text-primary-500 animate-spin" />,
  }

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-4">
      {/* ── Header ───────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-heading text-lg font-semibold text-text-primary">
            EHR Connections
          </h3>
          <p className="text-sm text-text-secondary">
            Connect and manage your Electronic Health Record systems.
          </p>
        </div>
        <Button size="sm">
          <Plus size={14} />
          Add Connection
        </Button>
      </div>

      {/* ── Connection list ──────────────────────────────────────────── */}
      <div className="space-y-3">
        {connections.map((connection) => (
          <div
            key={connection.id}
            className="rounded-lg border border-border bg-surface overflow-hidden"
          >
            {/* ── Main row ──────────────────────────────────────────── */}
            <div className="flex items-center gap-4 p-4">
              {/* Logo / icon */}
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${EHR_COLORS[connection.system]}`}
              >
                <PlugZap size={18} />
              </div>

              {/* Name & status */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-text-primary">
                    {EHR_NAMES[connection.system]}
                  </span>
                  {statusIcon[connection.status]}
                  <Badge
                    variant={
                      connection.status === 'connected'
                        ? 'success'
                        : connection.status === 'error'
                          ? 'destructive'
                          : connection.status === 'syncing'
                            ? 'default'
                            : 'secondary'
                    }
                  >
                    {connection.status === 'syncing' ? 'Syncing...' : connection.status}
                  </Badge>
                </div>

                {/* Direction + last sync */}
                <div className="mt-1 flex items-center gap-3 text-xs text-text-secondary">
                  <span className="flex items-center gap-1">
                    {directionIcon[connection.syncDirection]}
                    {directionLabel[connection.syncDirection]}
                  </span>
                  {connection.lastSyncAt && (
                    <span>Last sync: {formatRelativeTime(connection.lastSyncAt)}</span>
                  )}
                </div>
              </div>

              {/* ── Actions ────────────────────────────────────────── */}
              <div className="flex items-center gap-2">
                {connection.status === 'connected' && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleSync(connection.id)}
                  >
                    <RefreshCw size={13} />
                    Sync Now
                  </Button>
                )}

                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleOpenMappings(connection.id)}
                  title="Field Mappings"
                >
                  <Settings2 size={14} />
                </Button>

                {connection.status === 'connected' || connection.status === 'syncing' ? (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleDisconnect(connection.id)}
                    className="text-danger-500 hover:text-danger-600 border-danger-200 hover:border-danger-300"
                  >
                    <Plug size={13} />
                    Disconnect
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    onClick={() => handleConnect(connection.id)}
                  >
                    <Plug size={13} />
                    Connect
                  </Button>
                )}

                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => toggleExpand(connection.id)}
                  className="text-xs text-text-secondary"
                >
                  {expandedId === connection.id ? 'Collapse' : 'Details'}
                </Button>
              </div>
            </div>

            {/* ── Expanded detail ───────────────────────────────────── */}
            {expandedId === connection.id && (
              <div className="border-t border-border px-4 py-3">
                <SyncStatus
                  connection={connection}
                  onRetry={() => handleRetry(connection.id)}
                />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* ── Field Mapping Dialog ──────────────────────────────────────── */}
      {activeConnection && (
        <FieldMapping
          open={mappingOpen}
          onOpenChange={setMappingOpen}
          mappings={activeConnection.fieldMappings}
          onSave={handleSaveMappings}
          systemName={EHR_NAMES[activeConnection.system] ?? activeConnection.system}
        />
      )}
    </div>
  )
}
