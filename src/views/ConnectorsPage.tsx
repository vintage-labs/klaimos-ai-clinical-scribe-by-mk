import { useEffect, useMemo, useState } from 'react'
import { Plug, Loader2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { ConnectorGrid } from '@/components/connectors/ConnectorGrid'
import { ConnectorConfigModal } from '@/components/connectors/ConnectorConfigModal'
import { SyncLog } from '@/components/connectors/SyncLog'
import { useConnectorStore } from '@/stores/connector.store'
import {
  CONNECTOR_CATALOG,
} from '@/mock/data'
import type {
  ConnectorSystem,
  ConnectorEnvironment,
  SyncDirection,
  SyncFrequency,
  SyncLogEntry,
} from '@/types'

export function ConnectorsPage() {
  const {
    connections,
    activeConnectionId,
    isLoading,
    isTesting,
    testResult,
    loadConnections,
    setActiveConnection,
    addConnection,
    updateConnection,
    removeConnection,
    testConnection,
    syncNow,
    updateCredentials,
    updateSyncSettings,
  } = useConnectorStore()

  const [configModalOpen, setConfigModalOpen] = useState(false)
  const [configSystem, setConfigSystem] = useState<ConnectorSystem | null>(null)

  useEffect(() => {
    loadConnections()
  }, [loadConnections])

  // Derive the active connection and its definition
  const activeConnection = useMemo(
    () => connections.find((c) => c.id === activeConnectionId) ?? null,
    [connections, activeConnectionId]
  )

  const activeDefinition = useMemo(() => {
    if (configSystem) {
      return CONNECTOR_CATALOG.find((d) => d.system === configSystem) ?? null
    }
    if (activeConnection) {
      return (
        CONNECTOR_CATALOG.find((d) => d.system === activeConnection.system) ??
        null
      )
    }
    return null
  }, [configSystem, activeConnection])

  // Summary counts
  const connectedCount = connections.filter(
    (c) => c.status === 'connected' || c.status === 'syncing'
  ).length
  const availableCount = CONNECTOR_CATALOG.length

  // Aggregate all sync log entries sorted by timestamp desc
  const allSyncEntries = useMemo<SyncLogEntry[]>(() => {
    const entries = connections.flatMap((c) => c.syncLog)
    return entries.sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    )
  }, [connections])

  // Handlers
  const handleConfigure = (system: ConnectorSystem) => {
    const existing = connections.find((c) => c.system === system)
    if (existing) {
      setActiveConnection(existing.id)
    } else {
      // Find catalog entry to get category
      const def = CONNECTOR_CATALOG.find((d) => d.system === system)
      if (def) {
        const newConn = addConnection(system, def.category)
        setActiveConnection(newConn.id)
      }
    }
    setConfigSystem(system)
    setConfigModalOpen(true)
  }

  const handleSyncNow = (connectionId: string) => {
    syncNow(connectionId)
  }

  const handleSave = (data: {
    credentials: Record<string, string>
    environment: ConnectorEnvironment
    syncDirection: SyncDirection
    syncFrequency: SyncFrequency
  }) => {
    if (!activeConnectionId) return

    updateCredentials(activeConnectionId, data.credentials)
    updateSyncSettings(activeConnectionId, {
      direction: data.syncDirection,
      frequency: data.syncFrequency,
      environment: data.environment,
    })
    updateConnection(activeConnectionId, { status: 'connected' })

    setConfigModalOpen(false)
    setActiveConnection(null)
    setConfigSystem(null)
  }

  const handleTestConnection = async (): Promise<boolean> => {
    if (!activeConnectionId) return false
    return testConnection(activeConnectionId)
  }

  const handleDisconnect = () => {
    if (!activeConnectionId) return
    removeConnection(activeConnectionId)
    setConfigModalOpen(false)
    setActiveConnection(null)
    setConfigSystem(null)
  }

  const handleModalClose = (open: boolean) => {
    if (!open) {
      // If connection was newly created and still disconnected with no credentials, remove it
      if (activeConnection && activeConnection.status === 'disconnected' && Object.keys(activeConnection.credentials).length === 0) {
        removeConnection(activeConnection.id)
      }
      setActiveConnection(null)
      setConfigSystem(null)
    }
    setConfigModalOpen(open)
  }

  if (isLoading) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 p-8">
        <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
        <p className="text-sm text-text-secondary">Loading connectors...</p>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col p-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-1">
          <div className="rounded-full bg-blue-50 p-2">
            <Plug size={20} className="text-blue-600" />
          </div>
          <h1 className="font-heading text-xl font-semibold">Connectors</h1>
        </div>
        <p className="text-sm text-text-secondary mt-1">
          Connect your EHR and Practice Management systems to sync patient data
          and clinical notes.
        </p>
        <div className="flex items-center gap-2 mt-3">
          <Badge variant="success">{connectedCount} connected</Badge>
          <Badge variant="secondary">{availableCount} available</Badge>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="systems">
        <TabsList className="border-b border-border">
          <TabsTrigger value="systems">All Systems</TabsTrigger>
          <TabsTrigger value="activity">Sync Activity</TabsTrigger>
        </TabsList>

        <TabsContent value="systems">
          <ConnectorGrid
            catalog={CONNECTOR_CATALOG}
            connections={connections}
            onConfigure={handleConfigure}
            onSyncNow={handleSyncNow}
          />
        </TabsContent>

        <TabsContent value="activity">
          <SyncLog entries={allSyncEntries} />
        </TabsContent>
      </Tabs>

      {/* Config Modal */}
      {activeDefinition && (
        <ConnectorConfigModal
          open={configModalOpen}
          onOpenChange={handleModalClose}
          definition={activeDefinition}
          connection={activeConnection}
          onSave={handleSave}
          onTestConnection={handleTestConnection}
          onDisconnect={activeConnection ? handleDisconnect : undefined}
          isTesting={isTesting}
          testResult={testResult}
        />
      )}
    </div>
  )
}
