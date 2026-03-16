import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'
import { usePathname, useRouter } from 'next/navigation'
import { Mic, FileText, Plug, Settings } from 'lucide-react'

const tabs = [
  { path: '/dashboard', icon: Mic, label: 'Sessions' },
  { path: '/templates', icon: FileText, label: 'Templates' },
  { path: '/connectors', icon: Plug, label: 'Connectors' },
  { path: '/settings', icon: Settings, label: 'Settings' },
]

export function MobileBottomNav() {
  const pathname = usePathname()
  const router = useRouter()
  const [keyboardVisible, setKeyboardVisible] = useState(false)

  useEffect(() => {
    const initialHeight = window.innerHeight
    const threshold = 150

    function handleResize() {
      const heightDiff = initialHeight - window.visualViewport!.height
      setKeyboardVisible(heightDiff > threshold)
    }

    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', handleResize)
      return () => window.visualViewport?.removeEventListener('resize', handleResize)
    }
  }, [])

  if (keyboardVisible) return null

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-30 border-t border-border bg-surface md:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      role="navigation"
      aria-label="Main navigation"
    >
      <div className="flex items-center justify-around h-16">
        {tabs.map((tab) => {
          const Icon = tab.icon
          const isActive =
            tab.path === '/dashboard'
              ? pathname === '/dashboard' || pathname.startsWith('/session/')
              : pathname === tab.path ||
                pathname.startsWith(tab.path + '/')

          return (
            <button
              key={tab.path}
              onClick={() => router.push(tab.path)}
              className={cn(
                'flex flex-col items-center justify-center gap-0.5 min-w-[56px] min-h-[44px] rounded-lg px-2 py-1.5 text-[10px] font-medium transition-colors cursor-pointer',
                isActive
                  ? 'text-primary-600'
                  : 'text-text-tertiary hover:text-text-secondary'
              )}
              aria-label={tab.label}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon size={20} />
              <span>{tab.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
