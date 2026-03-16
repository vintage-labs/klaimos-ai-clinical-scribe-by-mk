// =============================================================================
// useOfflineSync — src/hooks/useOfflineSync.ts
// Offline detection and sync hook. Tracks online/offline status, queues
// pending changes, and auto-syncs when connectivity is restored.
// =============================================================================

import { useState, useEffect, useCallback, useRef } from 'react'

interface UseOfflineSyncReturn {
  /** Whether the browser is currently online. */
  isOnline: boolean
  /** Timestamp of last successful sync. */
  lastSyncAt: Date | null
  /** Number of items queued for sync. */
  pendingChanges: number
  /** Manually trigger a sync (mock: 1s delay, clears pending). */
  syncNow: () => Promise<void>
  /** Whether a sync is currently in progress. */
  isSyncing: boolean
}

export function useOfflineSync(): UseOfflineSyncReturn {
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  )
  const [lastSyncAt, setLastSyncAt] = useState<Date | null>(null)
  const [pendingChanges, setPendingChanges] = useState(0)
  const [isSyncing, setIsSyncing] = useState(false)
  const wasOfflineRef = useRef(false)
  const autoSyncTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const syncNow = useCallback(async () => {
    if (!navigator.onLine || pendingChanges === 0) return
    setIsSyncing(true)
    // Simulate network sync delay
    await new Promise((resolve) => setTimeout(resolve, 1000))
    setPendingChanges(0)
    setLastSyncAt(new Date())
    setIsSyncing(false)
  }, [pendingChanges])

  useEffect(() => {
    function handleOnline() {
      setIsOnline(true)
      // If we were offline and came back, auto-sync after 2 seconds
      if (wasOfflineRef.current) {
        wasOfflineRef.current = false
        autoSyncTimeoutRef.current = setTimeout(() => {
          syncNow()
        }, 2000)
      }
    }

    function handleOffline() {
      setIsOnline(false)
      wasOfflineRef.current = true
      // Simulate accumulating pending changes while offline
      const interval = setInterval(() => {
        if (!navigator.onLine) {
          setPendingChanges((prev) => prev + 1)
        } else {
          clearInterval(interval)
        }
      }, 5000)

      // Increment immediately
      setPendingChanges((prev) => prev + 1)

      return () => clearInterval(interval)
    }

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
      if (autoSyncTimeoutRef.current) {
        clearTimeout(autoSyncTimeoutRef.current)
      }
    }
  }, [syncNow])

  return {
    isOnline,
    lastSyncAt,
    pendingChanges,
    syncNow,
    isSyncing,
  }
}
