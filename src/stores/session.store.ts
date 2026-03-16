// =============================================================================
// Session Store — src/stores/session.store.ts
// Manages clinical session lifecycle, filtering, and CRUD operations.
// Supports both mock data and Supabase persistence via feature flags.
// =============================================================================

import { create } from 'zustand'
import type { Session, SessionStatus } from '@/types'
import { mockSessions } from '@/mock/data'
import { featureFlags } from '@/config/feature-flags'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from './auth.store'

interface SessionState {
  sessions: Session[]
  activeSessionId: string | null
  isLoading: boolean
  searchQuery: string
  statusFilter: SessionStatus | 'all'

  // Computed
  activeSession: () => Session | undefined
  filteredSessions: () => Session[]

  // Actions
  loadSessions: () => Promise<void>
  setActiveSession: (id: string | null) => void
  createSession: () => Session
  updateSession: (id: string, data: Partial<Session>) => void
  deleteSession: (id: string) => void
  setSearchQuery: (query: string) => void
  setStatusFilter: (status: SessionStatus | 'all') => void
}

export const useSessionStore = create<SessionState>()((set, get) => ({
  sessions: [],
  activeSessionId: null,
  isLoading: false,
  searchQuery: '',
  statusFilter: 'all',

  // ── Computed ────────────────────────────────────────────────────────────

  activeSession: () => {
    const { sessions, activeSessionId } = get()
    return sessions.find((s) => s.id === activeSessionId)
  },

  filteredSessions: () => {
    const { sessions, searchQuery, statusFilter } = get()
    return sessions.filter((session) => {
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
  },

  // ── Actions ─────────────────────────────────────────────────────────────

  loadSessions: async () => {
    set({ isLoading: true })

    if (featureFlags.useSupabase) {
      try {
        const userId = useAuthStore.getState().user?.id
        const { data, error } = await supabase
          .from('sessions')
          .select('*')
          .eq('user_id', userId ?? '')
          .order('created_at', { ascending: false })

        if (error) throw error

        const sessions: Session[] = (data ?? []).map((row) => ({
          id: row.id,
          title: row.title,
          type: row.session_type ?? 'consultation',
          status: row.status ?? 'new',
          transcript: [],
          createdAt: row.created_at,
          updatedAt: row.updated_at,
          duration: row.duration ?? 0,
          specialty: row.specialty ?? 'general-practice',
          tags: row.tags ?? [],
          patientId: row.patient_id,
          templateId: row.template_id,
        }))

        set({ sessions, isLoading: false })
        return
      } catch (err) {
        console.warn('Supabase loadSessions failed, falling back to mock:', err)
      }
    }

    // Mock fallback
    await new Promise((resolve) => setTimeout(resolve, 400))
    set({ sessions: mockSessions, isLoading: false })
  },

  setActiveSession: (id) =>
    set({ activeSessionId: id }),

  createSession: () => {
    const id = crypto.randomUUID()
    const now = new Date().toISOString()
    const userId = useAuthStore.getState().user?.id

    const newSession: Session = {
      id,
      title: 'New Session',
      type: 'consultation',
      status: 'new',
      transcript: [],
      createdAt: now,
      updatedAt: now,
      duration: 0,
      specialty: 'general-practice',
      tags: [],
    }

    set((state) => ({
      sessions: [newSession, ...state.sessions],
      activeSessionId: id,
    }))

    // Persist to Supabase in background
    if (featureFlags.useSupabase && userId) {
      supabase
        .from('sessions')
        .insert({
          id,
          user_id: userId,
          title: newSession.title,
          status: newSession.status,
          session_type: newSession.type,
          specialty: newSession.specialty,
          tags: newSession.tags,
          duration: 0,
        })
        .then(({ error }) => {
          if (error) console.warn('Supabase createSession failed:', error)
        })
    }

    return newSession
  },

  updateSession: (id, data) => {
    set((state) => ({
      sessions: state.sessions.map((session) =>
        session.id === id
          ? { ...session, ...data, updatedAt: new Date().toISOString() }
          : session,
      ),
    }))

    // Persist to Supabase in background
    if (featureFlags.useSupabase) {
      const dbData: Record<string, unknown> = { updated_at: new Date().toISOString() }
      if (data.title !== undefined) dbData.title = data.title
      if (data.status !== undefined) dbData.status = data.status
      if (data.duration !== undefined) dbData.duration = data.duration
      if (data.templateId !== undefined) dbData.template_id = data.templateId
      if (data.tags !== undefined) dbData.tags = data.tags
      if (data.specialty !== undefined) dbData.specialty = data.specialty

      supabase
        .from('sessions')
        .update(dbData)
        .eq('id', id)
        .then(({ error }) => {
          if (error) console.warn('Supabase updateSession failed:', error)
        })
    }
  },

  deleteSession: (id) => {
    set((state) => ({
      sessions: state.sessions.filter((s) => s.id !== id),
      activeSessionId:
        state.activeSessionId === id ? null : state.activeSessionId,
    }))

    if (featureFlags.useSupabase) {
      supabase
        .from('sessions')
        .delete()
        .eq('id', id)
        .then(({ error }) => {
          if (error) console.warn('Supabase deleteSession failed:', error)
        })
    }
  },

  setSearchQuery: (query) =>
    set({ searchQuery: query }),

  setStatusFilter: (status) =>
    set({ statusFilter: status }),
}))
