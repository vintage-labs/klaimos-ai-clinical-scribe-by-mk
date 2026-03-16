// =============================================================================
// UI Store — src/stores/ui.store.ts
// Global UI state: sidebar visibility, active panel, command palette.
// =============================================================================

import { create } from 'zustand'

interface UIState {
  sidebarOpen: boolean
  sidebarCollapsed: boolean // collapsed = icon-only mode on desktop
  activePanel:
    | 'session-list'
    | 'notes'
    | 'context'
    | 'template'
    | 'coding'
    | 'evidence'
    | 'cds'
  commandPaletteOpen: boolean

  toggleSidebar: () => void
  setSidebarCollapsed: (collapsed: boolean) => void
  setActivePanel: (panel: UIState['activePanel']) => void
  toggleCommandPalette: () => void
}

export const useUIStore = create<UIState>()((set) => ({
  sidebarOpen: true,
  sidebarCollapsed: false,
  activePanel: 'session-list',
  commandPaletteOpen: false,

  toggleSidebar: () =>
    set((state) => ({ sidebarOpen: !state.sidebarOpen })),

  setSidebarCollapsed: (collapsed) =>
    set({ sidebarCollapsed: collapsed }),

  setActivePanel: (panel) =>
    set({ activePanel: panel }),

  toggleCommandPalette: () =>
    set((state) => ({ commandPaletteOpen: !state.commandPaletteOpen })),
}))
