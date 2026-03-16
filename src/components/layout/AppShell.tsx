import { useState, useCallback, useMemo } from 'react'
import { cn } from '@/lib/utils'
import { Sidebar } from './Sidebar'
import { SessionList } from './SessionList'
import { TopBar } from './TopBar'
import { MobileBottomNav } from './MobileBottomNav'
import { OfflineIndicator, CommandPalette, KeyboardShortcutsHelp } from '@/components/shared'
import { useSessionStore } from '@/stores/session.store'
import { useAuthStore } from '@/stores/auth.store'
import { useUIStore } from '@/stores/ui.store'
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts'
import { useRouter } from 'next/navigation'
import { useClerk } from '@clerk/nextjs'

const clerkKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
const hasValidClerk = !!clerkKey && clerkKey.startsWith('pk_') && clerkKey.length > 20 && !clerkKey.includes('...')

interface AppShellProps {
  children: React.ReactNode
}

export function AppShell({ children }: AppShellProps) {
  const router = useRouter()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [mobileSessionListOpen, setMobileSessionListOpen] = useState(false)
  const [shortcutsHelpOpen, setShortcutsHelpOpen] = useState(false)

  // Register global keyboard shortcuts
  useKeyboardShortcuts()

  const { user, logout } = useAuthStore()
  const { sidebarCollapsed, setSidebarCollapsed } = useUIStore()
  const {
    activeSessionId,
    searchQuery,
    statusFilter,
    setActiveSession,
    createSession,
    deleteSession,
    setSearchQuery,
    setStatusFilter,
  } = useSessionStore()

  // Read raw state and derive filtered/active in the component to avoid
  // returning new object/array references from Zustand selectors (which
  // causes "getSnapshot should be cached" infinite-loop errors).
  const allSessions = useSessionStore((s) => s.sessions)
  const sessions = useMemo(() => {
    return allSessions.filter((session) => {
      const matchesStatus =
        statusFilter === 'all' || session.status === statusFilter
      const matchesSearch =
        searchQuery === '' ||
        session.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        session.tags.some((tag) =>
          tag.toLowerCase().includes(searchQuery.toLowerCase()),
        )
      return matchesStatus && matchesSearch
    })
  }, [allSessions, searchQuery, statusFilter])

  const activeSession = useMemo(
    () => allSessions.find((s) => s.id === activeSessionId),
    [allSessions, activeSessionId],
  )

  const handleNewSession = useCallback(() => {
    const session = createSession()
    setActiveSession(session.id)
    router.push(`/session/${session.id}`)
    setMobileSessionListOpen(false)
  }, [createSession, setActiveSession, router])

  const handleSessionClick = useCallback((id: string) => {
    setActiveSession(id)
    router.push(`/session/${id}`)
    setMobileMenuOpen(false)
    setMobileSessionListOpen(false)
  }, [setActiveSession, router])

  const handleDelete = useCallback(() => {
    if (activeSessionId) {
      deleteSession(activeSessionId)
      setActiveSession(null)
      router.push('/dashboard')
    }
  }, [activeSessionId, deleteSession, setActiveSession, router])

  // Use Clerk signOut when available, otherwise just clear local state
  // hasValidClerk is a module-level constant so hook call order is stable
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const clerk = hasValidClerk ? useClerk() : null
  const handleLogout = useCallback(() => {
    logout()
    if (clerk) {
      clerk.signOut({ redirectUrl: '/sign-in' })
    } else {
      router.push('/dashboard')
    }
  }, [logout, clerk, router])

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-surface">
      {/* Offline indicator at the very top */}
      <OfflineIndicator />

      {/* Command palette (controlled by ui store) */}
      <CommandPalette />

      {/* Keyboard shortcuts help dialog */}
      <KeyboardShortcutsHelp
        open={shortcutsHelpOpen}
        onOpenChange={setShortcutsHelpOpen}
      />

      <div className="flex flex-1 min-h-0">
        {/* Sidebar — hidden on small screens, visible on lg+ */}
        <div className={cn(
          'shrink-0 hidden lg:block',
        )}>
          <Sidebar
            collapsed={sidebarCollapsed}
            onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
            onNewSession={handleNewSession}
            user={user}
            onLogout={handleLogout}
          />
        </div>

        {/* Mobile sidebar overlay */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <div
              className="absolute inset-0 bg-black/50 animate-fade-in"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="relative z-50 h-full w-[260px] animate-slide-in">
              <Sidebar
                collapsed={false}
                onToggleCollapse={() => setMobileMenuOpen(false)}
                onNewSession={handleNewSession}
                user={user}
                onLogout={handleLogout}
              />
            </div>
          </div>
        )}

        {/* Mobile session list overlay (shown on < md when toggled) */}
        {mobileSessionListOpen && (
          <div className="fixed inset-0 z-30 md:hidden">
            <div
              className="absolute inset-0 bg-black/50 animate-fade-in"
              onClick={() => setMobileSessionListOpen(false)}
            />
            <div className="absolute left-0 top-0 bottom-16 w-[280px] z-40 animate-slide-in">
              <SessionList
                sessions={sessions}
                activeSessionId={activeSessionId}
                searchQuery={searchQuery}
                statusFilter={statusFilter}
                onSearchChange={setSearchQuery}
                onStatusFilterChange={setStatusFilter}
                onSessionClick={handleSessionClick}
              />
            </div>
          </div>
        )}

        {/* Session List Panel — hidden on small screens, visible on md+ */}
        <div className="hidden md:block w-[280px] shrink-0">
          <SessionList
            sessions={sessions}
            activeSessionId={activeSessionId}
            searchQuery={searchQuery}
            statusFilter={statusFilter}
            onSearchChange={setSearchQuery}
            onStatusFilterChange={setStatusFilter}
            onSessionClick={handleSessionClick}
          />
        </div>

        {/* Main Content — full width on mobile */}
        <div className="flex flex-1 flex-col min-w-0">
          <TopBar
            session={activeSession}
            onMenuClick={() => setMobileMenuOpen(true)}
            onDelete={handleDelete}
            showMobileMenu
          />
          <main className="flex-1 overflow-auto pb-28 md:pb-0">
            {children}
          </main>
        </div>
      </div>

      {/* Mobile bottom navigation */}
      <MobileBottomNav />
    </div>
  )
}
