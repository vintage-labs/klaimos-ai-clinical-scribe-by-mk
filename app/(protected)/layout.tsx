'use client'

import { useEffect } from 'react'
import { useSessionStore } from '@/stores/session.store'
import { AppShell } from '@/components/layout'
import { ErrorBoundary, LoadingSpinner } from '@/components/shared'
import { useClerkSync } from '@/hooks/useClerkSync'
import { useAuthStore } from '@/stores/auth.store'
import { mockUsers } from '@/mock/data'

let clerkAvailable = false
try {
  const key = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
  clerkAvailable = !!key && key.startsWith('pk_') && key.length > 20 && !key.includes('...')
} catch {}

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const loadSessions = useSessionStore((s) => s.loadSessions)
  const setUser = useAuthStore((s) => s.setUser)

  // Only use Clerk hooks when Clerk is available
  if (clerkAvailable) {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    useClerkSync()
  }

  useEffect(() => {
    if (!clerkAvailable) {
      // Set a mock user when Clerk is not configured
      setUser(mockUsers[0])
    }
    loadSessions()
  }, [loadSessions, setUser])

  return (
    <ErrorBoundary>
      <AppShell>{children}</AppShell>
    </ErrorBoundary>
  )
}
