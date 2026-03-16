// =============================================================================
// Template Store — src/stores/template.store.ts
// Manages template library state: browsing, filtering, CRUD, and favourites.
// Supports both mock data and Supabase persistence via feature flags.
// =============================================================================

import { create } from 'zustand'
import type { Template, TemplateCategory, TemplateCreator } from '@/types'
import { mockTemplates } from '@/mock/data'
import { featureFlags } from '@/config/feature-flags'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from './auth.store'

interface TemplateState {
  templates: Template[]
  isLoading: boolean
  searchQuery: string
  categoryFilter: TemplateCategory | 'all'
  creatorFilter: TemplateCreator | 'all'
  viewMode: 'grid' | 'list'

  // Computed
  filteredTemplates: () => Template[]
  favoriteTemplates: () => Template[]

  // Actions
  loadTemplates: () => Promise<void>
  setSearchQuery: (query: string) => void
  setCategoryFilter: (category: TemplateCategory | 'all') => void
  setCreatorFilter: (creator: TemplateCreator | 'all') => void
  setViewMode: (mode: 'grid' | 'list') => void
  toggleFavorite: (id: string) => void
  createTemplate: (data: Partial<Template>) => Template
  updateTemplate: (id: string, data: Partial<Template>) => void
  deleteTemplate: (id: string) => void
}

export const useTemplateStore = create<TemplateState>()((set, get) => ({
  templates: [],
  isLoading: false,
  searchQuery: '',
  categoryFilter: 'all',
  creatorFilter: 'all',
  viewMode: 'grid',

  // ── Computed ────────────────────────────────────────────────────────────

  filteredTemplates: () => {
    const { templates, searchQuery, categoryFilter, creatorFilter } = get()
    return templates.filter((t) => {
      const matchesCategory =
        categoryFilter === 'all' || t.category === categoryFilter
      const matchesCreator =
        creatorFilter === 'all' || t.creator === creatorFilter
      const q = searchQuery.toLowerCase()
      const matchesSearch =
        q === '' ||
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q)
      return matchesCategory && matchesCreator && matchesSearch
    })
  },

  favoriteTemplates: () => {
    const { templates } = get()
    return templates.filter((t) => t.isFavorite)
  },

  // ── Actions ─────────────────────────────────────────────────────────────

  loadTemplates: async () => {
    set({ isLoading: true })

    if (featureFlags.useSupabase) {
      try {
        const userId = useAuthStore.getState().user?.id
        const { data, error } = await supabase
          .from('templates')
          .select('*')
          .order('created_at', { ascending: false })

        if (error) throw error

        if (data && data.length > 0) {
          const templates: Template[] = data.map((row) => ({
            id: row.id,
            name: row.name,
            description: row.description ?? '',
            category: row.category ?? 'custom',
            creator: 'user' as TemplateCreator,
            sections: row.sections ?? [],
            isFavorite: row.is_favorite ?? false,
            usageCount: row.usage_count ?? 0,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
          }))
          set({ templates, isLoading: false })
          return
        }

        // No templates in DB yet — seed with mock templates
        if (userId) {
          const inserts = mockTemplates.map((t) => ({
            id: t.id,
            user_id: userId,
            name: t.name,
            description: t.description,
            category: t.category,
            specialty: t.category,
            sections: t.sections,
            is_default: false,
            is_favorite: t.isFavorite,
            usage_count: t.usageCount,
          }))

          await supabase.from('templates').upsert(inserts, { onConflict: 'id' })
        }

        set({ templates: mockTemplates, isLoading: false })
        return
      } catch (err) {
        console.warn('Supabase loadTemplates failed, falling back to mock:', err)
      }
    }

    // Mock fallback
    await new Promise((resolve) => setTimeout(resolve, 300))
    set({ templates: mockTemplates, isLoading: false })
  },

  setSearchQuery: (query) =>
    set({ searchQuery: query }),

  setCategoryFilter: (category) =>
    set({ categoryFilter: category }),

  setCreatorFilter: (creator) =>
    set({ creatorFilter: creator }),

  setViewMode: (mode) =>
    set({ viewMode: mode }),

  toggleFavorite: (id) => {
    const template = get().templates.find((t) => t.id === id)
    const newFav = !template?.isFavorite

    set((state) => ({
      templates: state.templates.map((t) =>
        t.id === id ? { ...t, isFavorite: newFav } : t,
      ),
    }))

    if (featureFlags.useSupabase) {
      supabase
        .from('templates')
        .update({ is_favorite: newFav })
        .eq('id', id)
        .then(({ error }) => {
          if (error) console.warn('Supabase toggleFavorite failed:', error)
        })
    }
  },

  createTemplate: (data) => {
    const id = crypto.randomUUID()
    const now = new Date().toISOString()
    const userId = useAuthStore.getState().user?.id

    const newTemplate: Template = {
      id,
      name: data.name || 'Untitled Template',
      description: data.description || '',
      category: data.category || 'custom',
      creator: data.creator || 'user',
      sections: data.sections || [],
      isFavorite: false,
      usageCount: 0,
      createdAt: now,
      updatedAt: now,
      ...data,
    }

    set((state) => ({
      templates: [newTemplate, ...state.templates],
    }))

    if (featureFlags.useSupabase && userId) {
      supabase
        .from('templates')
        .insert({
          id,
          user_id: userId,
          name: newTemplate.name,
          description: newTemplate.description,
          category: newTemplate.category,
          sections: newTemplate.sections,
          is_favorite: false,
          usage_count: 0,
        })
        .then(({ error }) => {
          if (error) console.warn('Supabase createTemplate failed:', error)
        })
    }

    return newTemplate
  },

  updateTemplate: (id, data) => {
    set((state) => ({
      templates: state.templates.map((t) =>
        t.id === id
          ? { ...t, ...data, updatedAt: new Date().toISOString() }
          : t,
      ),
    }))

    if (featureFlags.useSupabase) {
      const dbData: Record<string, unknown> = { updated_at: new Date().toISOString() }
      if (data.name !== undefined) dbData.name = data.name
      if (data.description !== undefined) dbData.description = data.description
      if (data.category !== undefined) dbData.category = data.category
      if (data.sections !== undefined) dbData.sections = data.sections

      supabase
        .from('templates')
        .update(dbData)
        .eq('id', id)
        .then(({ error }) => {
          if (error) console.warn('Supabase updateTemplate failed:', error)
        })
    }
  },

  deleteTemplate: (id) => {
    set((state) => ({
      templates: state.templates.filter((t) => t.id !== id),
    }))

    if (featureFlags.useSupabase) {
      supabase
        .from('templates')
        .delete()
        .eq('id', id)
        .then(({ error }) => {
          if (error) console.warn('Supabase deleteTemplate failed:', error)
        })
    }
  },
}))
