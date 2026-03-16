// =============================================================================
// Connector Store — src/stores/connector.store.ts
// Manages EHR/PMS connector connections, sync operations, and credentials.
// =============================================================================

import { create } from 'zustand'
import type {
  ConnectorConnection,
  ConnectorSystem,
  ConnectorCategory,
  SyncDirection,
  SyncFrequency,
  ConnectorEnvironment,
  EHRFieldMapping,
  SyncLogEntry,
} from '@/types'
import { mockConnectorConnections } from '@/mock/data'

interface ConnectorState {
  connections: ConnectorConnection[]
  activeConnectionId: string | null
  isLoading: boolean
  isTesting: boolean
  testResult: 'success' | 'error' | null

  // Actions
  loadConnections: () => Promise<void>
  setActiveConnection: (id: string | null) => void
  addConnection: (system: ConnectorSystem, category: ConnectorCategory) => ConnectorConnection
  updateConnection: (id: string, data: Partial<ConnectorConnection>) => void
  removeConnection: (id: string) => void
  testConnection: (id: string) => Promise<boolean>
  syncNow: (id: string) => Promise<void>
  updateCredentials: (id: string, credentials: Record<string, string>) => void
  updateFieldMappings: (id: string, mappings: EHRFieldMapping[]) => void
  updateSyncSettings: (id: string, settings: {
    direction?: SyncDirection
    frequency?: SyncFrequency
    environment?: ConnectorEnvironment
  }) => void
}

export const useConnectorStore = create<ConnectorState>()((set, get) => ({
  connections: [],
  activeConnectionId: null,
  isLoading: false,
  isTesting: false,
  testResult: null,

  // ── Actions ─────────────────────────────────────────────────────────────

  loadConnections: async () => {
    set({ isLoading: true })

    // Simulate network latency
    await new Promise((resolve) => setTimeout(resolve, 400))

    set({ connections: mockConnectorConnections, isLoading: false })
  },

  setActiveConnection: (id) =>
    set({ activeConnectionId: id }),

  addConnection: (system, category) => {
    const newConnection: ConnectorConnection = {
      id: 'conn-' + Date.now(),
      system,
      category,
      status: 'disconnected',
      environment: 'sandbox',
      credentials: {},
      syncDirection: 'bidirectional',
      syncFrequency: 'manual',
      fieldMappings: [],
      syncLog: [],
    }

    set((state) => ({
      connections: [...state.connections, newConnection],
    }))

    return newConnection
  },

  updateConnection: (id, data) =>
    set((state) => ({
      connections: state.connections.map((conn) =>
        conn.id === id ? { ...conn, ...data } : conn,
      ),
    })),

  removeConnection: (id) =>
    set((state) => ({
      connections: state.connections.filter((conn) => conn.id !== id),
      activeConnectionId:
        state.activeConnectionId === id ? null : state.activeConnectionId,
    })),

  testConnection: async (id) => {
    set({ isTesting: true, testResult: null })

    // Simulate connection test
    await new Promise((resolve) => setTimeout(resolve, 1500))

    const success = Math.random() < 0.9
    const result = success ? 'success' : 'error'

    set({ isTesting: false, testResult: result })

    // Auto-clear test result after 3 seconds
    setTimeout(() => {
      set({ testResult: null })
    }, 3000)

    return success
  },

  syncNow: async (id) => {
    const { connections } = get()
    const connection = connections.find((conn) => conn.id === id)
    if (!connection) return

    // Set status to syncing
    set((state) => ({
      connections: state.connections.map((conn) =>
        conn.id === id ? { ...conn, status: 'syncing' as const } : conn,
      ),
    }))

    // Simulate sync duration
    await new Promise((resolve) => setTimeout(resolve, 2000))

    const recordsProcessed = Math.floor(Math.random() * 21) + 5 // 5–25

    const logEntry: SyncLogEntry = {
      id: 'log-' + Date.now(),
      timestamp: new Date().toISOString(),
      direction: connection.syncDirection,
      status: 'success',
      recordsProcessed,
      recordsFailed: 0,
      message: 'Sync completed successfully',
    }

    set((state) => ({
      connections: state.connections.map((conn) =>
        conn.id === id
          ? {
              ...conn,
              status: 'connected' as const,
              lastSyncAt: new Date().toISOString(),
              recordsSynced: (conn.recordsSynced ?? 0) + recordsProcessed,
              syncLog: [logEntry, ...conn.syncLog],
            }
          : conn,
      ),
    }))
  },

  updateCredentials: (id, credentials) =>
    set((state) => ({
      connections: state.connections.map((conn) =>
        conn.id === id
          ? { ...conn, credentials: { ...conn.credentials, ...credentials } }
          : conn,
      ),
    })),

  updateFieldMappings: (id, mappings) =>
    set((state) => ({
      connections: state.connections.map((conn) =>
        conn.id === id ? { ...conn, fieldMappings: mappings } : conn,
      ),
    })),

  updateSyncSettings: (id, settings) =>
    set((state) => ({
      connections: state.connections.map((conn) => {
        if (conn.id !== id) return conn
        return {
          ...conn,
          ...(settings.direction !== undefined && { syncDirection: settings.direction }),
          ...(settings.frequency !== undefined && { syncFrequency: settings.frequency }),
          ...(settings.environment !== undefined && { environment: settings.environment }),
        }
      }),
    })),
}))
