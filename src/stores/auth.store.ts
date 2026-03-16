// =============================================================================
// Auth Store — src/stores/auth.store.ts
// Authentication state synced from Clerk.
// =============================================================================

import { create } from 'zustand'
import type { User } from '@/types'

interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean

  /** Set the authenticated user (called by useClerkSync). */
  setUser: (user: User) => void
  /** Clear the user on sign-out. */
  clearUser: () => void
  /** Legacy mock login — kept for mock mode fallback. */
  login: (email: string, password: string) => Promise<void>
  /** Legacy logout — in Clerk mode, use signOut() from @clerk/nextjs instead. */
  logout: () => void
}

export const useAuthStore = create<AuthState>()((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,

  setUser: (user) =>
    set({ user, isAuthenticated: true, isLoading: false }),

  clearUser: () =>
    set({ user: null, isAuthenticated: false, isLoading: false }),

  login: async (email: string, _password: string) => {
    set({ isLoading: true })

    // Simulate network latency (mock fallback)
    await new Promise((resolve) => setTimeout(resolve, 600))

    const mockUser: User = {
      id: 'user-1',
      email,
      firstName: 'Dr. Sarah',
      lastName: 'Chen',
      role: 'clinician',
      specialty: 'general-practice',
      preferences: {
        defaultVoice: 'goldilocks',
        defaultQuality: 'best',
        aiEngine: 'claude',
        language: 'en',
        region: 'us',
        autoSave: true,
        keyboardShortcuts: true,
      },
      createdAt: '2025-01-15T08:00:00Z',
    }

    set({ user: mockUser, isAuthenticated: true, isLoading: false })
  },

  logout: () =>
    set({ user: null, isAuthenticated: false }),
}))
