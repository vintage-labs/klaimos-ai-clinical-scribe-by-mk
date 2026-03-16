import { useState, useCallback } from 'react'
import {
  ProfileSettings,
  AIEngineSelector,
  DisplaySettings,
  SecuritySettings,
} from '@/components/settings'
import { cn } from '@/lib/utils'
import { Settings, User, Brain, Monitor, Shield } from 'lucide-react'

interface SettingsSection {
  id: string
  label: string
  icon: React.ReactNode
  component: React.ReactNode
}

const SECTIONS: SettingsSection[] = [
  {
    id: 'profile',
    label: 'Profile',
    icon: <User size={16} />,
    component: <ProfileSettings />,
  },
  {
    id: 'ai-engine',
    label: 'AI Engine',
    icon: <Brain size={16} />,
    component: <AIEngineSelector />,
  },
  {
    id: 'display',
    label: 'Display',
    icon: <Monitor size={16} />,
    component: <DisplaySettings />,
  },
  {
    id: 'security',
    label: 'Security',
    icon: <Shield size={16} />,
    component: <SecuritySettings />,
  },
]

export function SettingsPage() {
  const [activeSection, setActiveSection] = useState('profile')

  const handleSectionChange = useCallback((id: string) => {
    setActiveSection(id)
  }, [])

  const currentSection = SECTIONS.find((s) => s.id === activeSection) ?? SECTIONS[0]

  return (
    <div className="flex h-full flex-col lg:flex-row">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex lg:w-56 lg:shrink-0 lg:flex-col border-r border-border bg-surface">
        <div className="flex items-center gap-2 px-4 py-4 border-b border-border">
          <div className="rounded-lg bg-primary-50 p-1.5">
            <Settings size={16} className="text-primary-600" />
          </div>
          <h2 className="font-heading text-base font-semibold text-text-primary">
            Settings
          </h2>
        </div>

        <nav className="flex-1 overflow-y-auto py-2">
          {SECTIONS.map((section) => (
            <button
              key={section.id}
              onClick={() => handleSectionChange(section.id)}
              className={cn(
                'flex w-full items-center gap-2.5 px-4 py-2 text-sm transition-colors cursor-pointer',
                activeSection === section.id
                  ? 'bg-primary-50 text-primary-700 font-medium border-r-2 border-primary-600'
                  : 'text-text-secondary hover:bg-surface-secondary hover:text-text-primary'
              )}
            >
              {section.icon}
              {section.label}
            </button>
          ))}
        </nav>
      </aside>

      {/* Mobile tabs */}
      <div className="lg:hidden border-b border-border bg-surface overflow-x-auto">
        <div className="flex items-center gap-1 px-2 py-2 min-w-max">
          {SECTIONS.map((section) => (
            <button
              key={section.id}
              onClick={() => handleSectionChange(section.id)}
              className={cn(
                'flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer',
                activeSection === section.id
                  ? 'bg-primary-50 text-primary-700'
                  : 'text-text-secondary hover:bg-surface-secondary'
              )}
            >
              {section.icon}
              {section.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content area */}
      <main className="flex-1 overflow-y-auto p-6 lg:p-8">
        <div className="max-w-3xl">
          {currentSection.component}
        </div>
      </main>
    </div>
  )
}
