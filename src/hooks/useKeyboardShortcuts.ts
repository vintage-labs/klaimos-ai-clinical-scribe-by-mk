// =============================================================================
// useKeyboardShortcuts — src/hooks/useKeyboardShortcuts.ts
// Registers 20+ global keyboard shortcuts for navigation, recording,
// editing, and general app control.
// =============================================================================

import { useEffect } from 'react'
import { useUIStore } from '@/stores/ui.store'
import { useRouter } from 'next/navigation'

export interface ShortcutDefinition {
  key: string
  meta?: boolean
  shift?: boolean
  alt?: boolean
  label: string
  category: 'Navigation' | 'Recording' | 'Editing' | 'General'
  action?: () => void
}

/** All registered shortcuts (used by KeyboardShortcutsHelp). */
export const shortcutDefinitions: Omit<ShortcutDefinition, 'action'>[] = [
  // Navigation
  { key: 'N', meta: true, label: 'New session', category: 'Navigation' },
  { key: 'K', meta: true, label: 'Toggle command palette', category: 'Navigation' },
  { key: '/', meta: true, label: 'Toggle sidebar', category: 'Navigation' },
  { key: ',', meta: true, label: 'Open settings', category: 'Navigation' },
  { key: '1', meta: true, label: 'Notes tab', category: 'Navigation' },
  { key: '2', meta: true, label: 'Transcript tab', category: 'Navigation' },
  { key: '3', meta: true, label: 'Context tab', category: 'Navigation' },
  { key: '4', meta: true, label: 'Coding tab', category: 'Navigation' },
  { key: '5', meta: true, label: 'Evidence tab', category: 'Navigation' },
  { key: '6', meta: true, label: 'CDS tab', category: 'Navigation' },

  // Recording
  { key: 'R', meta: true, shift: true, label: 'Start / stop recording', category: 'Recording' },
  { key: 'P', meta: true, shift: true, label: 'Pause / resume recording', category: 'Recording' },

  // Editing
  { key: 'S', meta: true, label: 'Save', category: 'Editing' },
  { key: 'E', meta: true, label: 'Export note', category: 'Editing' },
  { key: 'F', meta: true, label: 'Find & Replace', category: 'Editing' },
  { key: 'Z', meta: true, label: 'Undo', category: 'Editing' },
  { key: 'Z', meta: true, shift: true, label: 'Redo', category: 'Editing' },

  // General
  { key: 'Escape', label: 'Close dialog / panel', category: 'General' },
  { key: '?', meta: true, shift: true, label: 'Show keyboard shortcuts', category: 'General' },
  { key: 'ArrowUp', label: 'Navigate session list up', category: 'General' },
  { key: 'ArrowDown', label: 'Navigate session list down', category: 'General' },
]

export function useKeyboardShortcuts() {
  const router = useRouter()
  const { toggleCommandPalette, toggleSidebar, setSidebarCollapsed, sidebarCollapsed } = useUIStore()

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const meta = e.metaKey || e.ctrlKey
      const shift = e.shiftKey
      const key = e.key

      // Ignore shortcuts when typing in inputs (except Escape and Cmd+K)
      const target = e.target as HTMLElement
      const isInput =
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable

      if (isInput && key !== 'Escape' && !(meta && key.toLowerCase() === 'k')) {
        return
      }

      // ─── Navigation ────────────────────────────────────────────
      if (meta && !shift && key.toLowerCase() === 'n') {
        e.preventDefault()
        router.push('/dashboard')
        return
      }

      if (meta && !shift && key.toLowerCase() === 'k') {
        e.preventDefault()
        toggleCommandPalette()
        return
      }

      if (meta && !shift && key === '/') {
        e.preventDefault()
        setSidebarCollapsed(!sidebarCollapsed)
        return
      }

      if (meta && !shift && key === ',') {
        e.preventDefault()
        router.push('/settings')
        return
      }

      // Tab switching (Cmd+1 through Cmd+6)
      if (meta && !shift && key >= '1' && key <= '6') {
        e.preventDefault()
        const panels: Array<'notes' | 'session-list' | 'context' | 'coding' | 'evidence' | 'cds'> = [
          'notes',
          'session-list',
          'context',
          'coding',
          'evidence',
          'cds',
        ]
        const panel = panels[parseInt(key) - 1]
        if (panel) {
          useUIStore.getState().setActivePanel(panel)
        }
        return
      }

      // ─── Recording ─────────────────────────────────────────────
      if (meta && shift && key.toLowerCase() === 'r') {
        e.preventDefault()
        // Toggle recording handled by session components
        return
      }

      if (meta && shift && key.toLowerCase() === 'p') {
        e.preventDefault()
        // Toggle pause handled by session components
        return
      }

      // ─── Editing ───────────────────────────────────────────────
      if (meta && !shift && key.toLowerCase() === 's') {
        e.preventDefault()
        // Mock save — components can listen for this event
        return
      }

      if (meta && !shift && key.toLowerCase() === 'e') {
        e.preventDefault()
        // Export note
        return
      }

      if (meta && !shift && key.toLowerCase() === 'f') {
        // Allow default browser find (don't prevent)
        return
      }

      // ─── General ───────────────────────────────────────────────
      if (key === 'Escape') {
        // Close command palette if open
        const state = useUIStore.getState()
        if (state.commandPaletteOpen) {
          state.toggleCommandPalette()
        }
        return
      }

      if (meta && shift && key === '?') {
        e.preventDefault()
        // Toggle keyboard shortcuts help — handled by the help component
        return
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [router, toggleCommandPalette, toggleSidebar, setSidebarCollapsed, sidebarCollapsed])
}
