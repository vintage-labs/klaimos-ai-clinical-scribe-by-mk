// =============================================================================
// OfflineIndicator — src/components/shared/OfflineIndicator.tsx
// Displays a banner when the app is offline, with sync status and controls.
// =============================================================================

import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { WifiOff, Wifi, RefreshCw, CloudOff } from 'lucide-react'
import { useOfflineSync } from '@/hooks/useOfflineSync'

export function OfflineIndicator() {
  const { isOnline, pendingChanges, syncNow, isSyncing } = useOfflineSync()
  const [showReconnected, setShowReconnected] = useState(false)
  const [wasOffline, setWasOffline] = useState(false)
  const [visible, setVisible] = useState(false)

  // Track when we come back online after being offline
  useEffect(() => {
    if (!isOnline) {
      setWasOffline(true)
      setVisible(true)
    } else if (wasOffline) {
      setShowReconnected(true)
      const timer = setTimeout(() => {
        setShowReconnected(false)
        setWasOffline(false)
        if (pendingChanges === 0) {
          setVisible(false)
        }
      }, 3000)
      return () => clearTimeout(timer)
    }
  }, [isOnline, wasOffline, pendingChanges])

  if (!visible && isOnline) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium transition-all duration-300 ease-in-out',
        !isOnline && 'bg-warning-50 text-warning-600 border-b border-warning-500/20',
        showReconnected && 'bg-success-50 text-success-600 border-b border-success-500/20',
        isOnline && !showReconnected && pendingChanges > 0 && 'bg-primary-50 text-primary-600 border-b border-primary-500/20'
      )}
    >
      {!isOnline && (
        <>
          <CloudOff size={16} className="shrink-0" />
          <span>
            You're offline. Changes will sync when you reconnect.
          </span>
          {pendingChanges > 0 && (
            <span className="ml-1 rounded-full bg-warning-500 px-2 py-0.5 text-xs text-white">
              {pendingChanges} pending
            </span>
          )}
          <button
            disabled
            className="ml-2 inline-flex items-center gap-1 rounded-md bg-warning-500/10 px-2.5 py-1 text-xs font-medium text-warning-600 opacity-50 cursor-not-allowed"
            aria-label="Sync now (disabled while offline)"
          >
            <RefreshCw size={12} />
            Sync Now
          </button>
        </>
      )}

      {showReconnected && (
        <>
          <Wifi size={16} className="shrink-0" />
          <span>Back online! Syncing...</span>
          <RefreshCw size={14} className="animate-spin" />
        </>
      )}

      {isOnline && !showReconnected && pendingChanges > 0 && (
        <>
          <WifiOff size={16} className="shrink-0" />
          <span>
            {pendingChanges} change{pendingChanges !== 1 ? 's' : ''} pending sync
          </span>
          <button
            onClick={syncNow}
            disabled={isSyncing}
            className="ml-2 inline-flex items-center gap-1 rounded-md bg-primary-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-primary-700 transition-colors cursor-pointer disabled:opacity-50"
            aria-label="Sync pending changes now"
          >
            <RefreshCw size={12} className={cn(isSyncing && 'animate-spin')} />
            {isSyncing ? 'Syncing...' : 'Sync Now'}
          </button>
        </>
      )}
    </div>
  )
}
