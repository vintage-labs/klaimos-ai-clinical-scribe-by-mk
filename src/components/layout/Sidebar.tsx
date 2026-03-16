import { cn } from '@/lib/utils'
import { Logo } from '@/components/brand'
import { Avatar } from '@/components/ui'
import { Tooltip } from '@/components/ui'
import {
  Mic,
  FileText,
  Plug,
  Settings,
  Plus,
  LogOut,
  PanelLeftClose,
  PanelLeft,
} from 'lucide-react'
import { usePathname, useRouter } from 'next/navigation'

interface SidebarProps {
  collapsed: boolean
  onToggleCollapse: () => void
  onNewSession: () => void
  user: { firstName: string; lastName: string; email: string; role: string } | null
  onLogout: () => void
}

const navItems = [
  { path: '/dashboard', icon: Mic, label: 'Sessions' },
  { path: '/templates', icon: FileText, label: 'Templates' },
  { path: '/connectors', icon: Plug, label: 'Connectors' },
]

export function Sidebar({ collapsed, onToggleCollapse, onNewSession, user, onLogout }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()

  const initials = user
    ? `${user.firstName[0]}${user.lastName[0]}`
    : '?'

  return (
    <aside
      className={cn(
        'flex h-full flex-col bg-sidebar text-sidebar-text transition-all duration-200',
        collapsed ? 'w-16' : 'w-[260px]'
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-3">
        <Logo size="sm" showText={!collapsed} className="text-white [&_span]:text-white" />
        <button
          onClick={onToggleCollapse}
          className="rounded-md p-1 text-sidebar-text hover:bg-sidebar-hover hover:text-white transition-colors cursor-pointer"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <PanelLeft size={18} /> : <PanelLeftClose size={18} />}
        </button>
      </div>

      {/* New Session Button */}
      <div className="px-3 py-2">
        <button
          onClick={onNewSession}
          className={cn(
            'flex w-full items-center gap-2 rounded-lg bg-primary-600 px-3 py-2 text-sm font-medium text-white hover:bg-primary-700 transition-colors cursor-pointer',
            collapsed && 'justify-center px-2'
          )}
        >
          <Plus size={18} />
          {!collapsed && <span>New Session</span>}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-2 py-2">
        <ul className="flex flex-col gap-1">
          {navItems.map((item) => {
            const isActive = pathname === item.path
            const Icon = item.icon
            const button = (
              <li key={item.path}>
                <button
                  onClick={() => router.push(item.path)}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors cursor-pointer',
                    isActive
                      ? 'bg-sidebar-active text-sidebar-text-active font-medium'
                      : 'text-sidebar-text hover:bg-sidebar-hover hover:text-white',
                    collapsed && 'justify-center px-2'
                  )}
                >
                  <Icon size={18} />
                  {!collapsed && <span>{item.label}</span>}
                </button>
              </li>
            )

            if (collapsed) {
              return (
                <Tooltip key={item.path} content={item.label} side="right">
                  {button}
                </Tooltip>
              )
            }
            return button
          })}
        </ul>
      </nav>

      {/* Bottom section */}
      <div className="border-t border-sidebar-hover p-2">
        <button
          onClick={() => router.push('/settings')}
          className={cn(
            'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-sidebar-text hover:bg-sidebar-hover hover:text-white transition-colors cursor-pointer',
            collapsed && 'justify-center px-2'
          )}
        >
          <Settings size={18} />
          {!collapsed && <span>Settings</span>}
        </button>

        {/* User profile */}
        {user && (
          <div className={cn(
            'flex items-center gap-3 rounded-lg px-3 py-2 mt-1',
            collapsed && 'justify-center px-2'
          )}>
            <Avatar
              fallback={initials}
              size="sm"
              className="bg-accent-600 text-white"
            />
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">
                  {user.firstName} {user.lastName}
                </p>
                <p className="text-xs text-sidebar-text truncate">{user.role}</p>
              </div>
            )}
            {!collapsed && (
              <button
                onClick={onLogout}
                className="rounded-md p-1 text-sidebar-text hover:text-white transition-colors cursor-pointer"
                aria-label="Sign out"
              >
                <LogOut size={16} />
              </button>
            )}
          </div>
        )}
      </div>
    </aside>
  )
}
