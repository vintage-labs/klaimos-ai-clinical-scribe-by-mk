// =============================================================================
// CommandPalette — src/components/shared/CommandPalette.tsx
// Cmd+K command palette with fuzzy search, navigation actions, and shortcuts.
// =============================================================================

import { useState, useMemo, useEffect, useRef, useCallback } from 'react'
import { cn } from '@/lib/utils'
import { useUIStore } from '@/stores/ui.store'
import { useRouter } from 'next/navigation'
import {
  Mic,
  FileText,
  Users,
  CheckSquare,
  BarChart3,
  Settings,
  MessageSquare,
  BookOpen,
  Stethoscope,
  ClipboardList,
  Plus,
  Search,
  Wand2,
  Play,
  Download,
  PanelLeftClose,
  Command,
} from 'lucide-react'

interface CommandItem {
  id: string
  label: string
  icon: React.ElementType
  shortcut?: string
  category: 'Navigation' | 'Actions' | 'Settings'
  action: () => void
}

export function CommandPalette() {
  const router = useRouter()
  const { commandPaletteOpen, toggleCommandPalette, setSidebarCollapsed, sidebarCollapsed } = useUIStore()
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const commands: CommandItem[] = useMemo(
    () => [
      // Navigation
      {
        id: 'nav-sessions',
        label: 'Go to Sessions',
        icon: Mic,
        category: 'Navigation',
        action: () => router.push('/dashboard'),
      },
      {
        id: 'nav-templates',
        label: 'Go to Templates',
        icon: FileText,
        category: 'Navigation',
        action: () => router.push('/templates'),
      },
      {
        id: 'nav-patients',
        label: 'Go to Patients',
        icon: Users,
        category: 'Navigation',
        action: () => router.push('/patients'),
      },
      {
        id: 'nav-tasks',
        label: 'Go to Tasks',
        icon: CheckSquare,
        category: 'Navigation',
        action: () => router.push('/tasks'),
      },
      {
        id: 'nav-evidence',
        label: 'Go to Evidence',
        icon: BookOpen,
        category: 'Navigation',
        action: () => router.push('/evidence'),
      },
      {
        id: 'nav-coding',
        label: 'Go to Coding',
        icon: Stethoscope,
        category: 'Navigation',
        action: () => router.push('/coding'),
      },
      {
        id: 'nav-comms',
        label: 'Go to Comms',
        icon: MessageSquare,
        category: 'Navigation',
        action: () => router.push('/comms'),
      },
      {
        id: 'nav-intake',
        label: 'Go to Intake',
        icon: ClipboardList,
        category: 'Navigation',
        action: () => router.push('/intake'),
      },
      {
        id: 'nav-analytics',
        label: 'Go to Analytics',
        icon: BarChart3,
        category: 'Navigation',
        action: () => router.push('/analytics'),
      },
      {
        id: 'nav-settings',
        label: 'Go to Settings',
        icon: Settings,
        shortcut: '\u2318,',
        category: 'Navigation',
        action: () => router.push('/settings'),
      },

      // Actions
      {
        id: 'action-new-session',
        label: 'New Session',
        icon: Plus,
        shortcut: '\u2318N',
        category: 'Actions',
        action: () => router.push('/dashboard'),
      },
      {
        id: 'action-start-recording',
        label: 'Start Recording',
        icon: Play,
        shortcut: '\u2318\u21E7R',
        category: 'Actions',
        action: () => {
          /* handled by recording components */
        },
      },
      {
        id: 'action-generate-note',
        label: 'Generate Note',
        icon: Wand2,
        category: 'Actions',
        action: () => {
          /* handled by note components */
        },
      },
      {
        id: 'action-export',
        label: 'Export Note',
        icon: Download,
        shortcut: '\u2318E',
        category: 'Actions',
        action: () => {
          /* handled by note components */
        },
      },

      // Settings
      {
        id: 'settings-personalization',
        label: 'Open Personalization',
        icon: Wand2,
        category: 'Settings',
        action: () => router.push('/personalization'),
      },
      {
        id: 'settings-sidebar',
        label: 'Toggle Sidebar',
        icon: PanelLeftClose,
        shortcut: '\u2318/',
        category: 'Settings',
        action: () => setSidebarCollapsed(!sidebarCollapsed),
      },
    ],
    [router, setSidebarCollapsed, sidebarCollapsed]
  )

  // Fuzzy search
  const filteredCommands = useMemo(() => {
    if (!query.trim()) return commands
    const lower = query.toLowerCase()
    return commands.filter(
      (cmd) =>
        cmd.label.toLowerCase().includes(lower) ||
        cmd.category.toLowerCase().includes(lower)
    )
  }, [commands, query])

  // Group by category
  const grouped = useMemo(() => {
    const categories = ['Navigation', 'Actions', 'Settings'] as const
    return categories
      .map((cat) => ({
        category: cat,
        items: filteredCommands.filter((cmd) => cmd.category === cat),
      }))
      .filter((g) => g.items.length > 0)
  }, [filteredCommands])

  // Flat list for keyboard navigation
  const flatList = useMemo(
    () => grouped.flatMap((g) => g.items),
    [grouped]
  )

  // Reset selection when results change
  useEffect(() => {
    setSelectedIndex(0)
  }, [query])

  // Focus input when opened
  useEffect(() => {
    if (commandPaletteOpen) {
      setQuery('')
      setSelectedIndex(0)
      // Small timeout to ensure DOM is ready
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [commandPaletteOpen])

  const executeCommand = useCallback(
    (cmd: CommandItem) => {
      cmd.action()
      toggleCommandPalette()
    },
    [toggleCommandPalette]
  )

  // Keyboard navigation
  useEffect(() => {
    if (!commandPaletteOpen) return

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setSelectedIndex((prev) =>
          prev < flatList.length - 1 ? prev + 1 : 0
        )
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setSelectedIndex((prev) =>
          prev > 0 ? prev - 1 : flatList.length - 1
        )
      } else if (e.key === 'Enter') {
        e.preventDefault()
        const cmd = flatList[selectedIndex]
        if (cmd) executeCommand(cmd)
      } else if (e.key === 'Escape') {
        e.preventDefault()
        toggleCommandPalette()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [commandPaletteOpen, flatList, selectedIndex, executeCommand, toggleCommandPalette])

  // Scroll selected item into view
  useEffect(() => {
    if (!listRef.current) return
    const selected = listRef.current.querySelector('[data-selected="true"]')
    if (selected) {
      selected.scrollIntoView({ block: 'nearest' })
    }
  }, [selectedIndex])

  if (!commandPaletteOpen) return null

  let itemIndex = -1

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-label="Command palette">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 animate-fade-in"
        onClick={toggleCommandPalette}
      />

      {/* Palette */}
      <div className="fixed left-1/2 top-[20%] z-50 w-full max-w-lg -translate-x-1/2 animate-fade-in">
        <div className="mx-4 overflow-hidden rounded-xl border border-border bg-surface shadow-lg">
          {/* Search input */}
          <div className="flex items-center gap-3 border-b border-border px-4 py-3">
            <Command size={16} className="shrink-0 text-text-tertiary" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Type a command or search..."
              className="flex-1 bg-transparent text-sm text-text-primary placeholder:text-text-tertiary outline-none"
              aria-label="Search commands"
            />
            <kbd className="hidden sm:inline-flex h-5 items-center rounded border border-border bg-surface-secondary px-1.5 text-[10px] font-mono text-text-tertiary">
              ESC
            </kbd>
          </div>

          {/* Results */}
          <div ref={listRef} className="max-h-[320px] overflow-y-auto py-2">
            {flatList.length === 0 && (
              <div className="px-4 py-8 text-center">
                <Search size={24} className="mx-auto mb-2 text-text-tertiary" />
                <p className="text-sm text-text-tertiary">No results found</p>
              </div>
            )}

            {grouped.map(({ category, items }) => (
              <div key={category}>
                <div className="px-4 py-1.5">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-text-tertiary">
                    {category}
                  </span>
                </div>
                {items.map((cmd) => {
                  itemIndex++
                  const currentIndex = itemIndex
                  const isSelected = currentIndex === selectedIndex
                  const Icon = cmd.icon

                  return (
                    <button
                      key={cmd.id}
                      data-selected={isSelected}
                      onClick={() => executeCommand(cmd)}
                      onMouseEnter={() => setSelectedIndex(currentIndex)}
                      className={cn(
                        'flex w-full items-center gap-3 px-4 py-2.5 text-sm transition-colors cursor-pointer',
                        isSelected
                          ? 'bg-primary-50 text-primary-700'
                          : 'text-text-primary hover:bg-surface-secondary'
                      )}
                      role="option"
                      aria-selected={isSelected}
                    >
                      <Icon size={16} className={cn(isSelected ? 'text-primary-600' : 'text-text-tertiary')} />
                      <span className="flex-1 text-left">{cmd.label}</span>
                      {cmd.shortcut && (
                        <kbd className="text-[10px] font-mono text-text-tertiary">
                          {cmd.shortcut}
                        </kbd>
                      )}
                    </button>
                  )
                })}
              </div>
            ))}
          </div>

          {/* Footer */}
          <div className="flex items-center gap-4 border-t border-border px-4 py-2 text-[10px] text-text-tertiary">
            <span className="flex items-center gap-1">
              <kbd className="inline-flex h-4 items-center rounded border border-border bg-surface-secondary px-1 font-mono">&uarr;&darr;</kbd>
              Navigate
            </span>
            <span className="flex items-center gap-1">
              <kbd className="inline-flex h-4 items-center rounded border border-border bg-surface-secondary px-1 font-mono">&crarr;</kbd>
              Select
            </span>
            <span className="flex items-center gap-1">
              <kbd className="inline-flex h-4 items-center rounded border border-border bg-surface-secondary px-1 font-mono">esc</kbd>
              Close
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
