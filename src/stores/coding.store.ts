// =============================================================================
// Coding Store — src/stores/coding.store.ts
// Manages AI-suggested clinical codes, confirmation workflow, and search.
// =============================================================================

import { create } from 'zustand'
import type { ClinicalCode, CodeSet } from '@/types'
import { allMockCodes } from '@/mock/data'
import { extractCodesFromNote } from '@/lib/code-extractor'
import { useNoteStore } from '@/stores/note.store'
import { useAuthStore } from '@/stores/auth.store'
import { featureFlags } from '@/config/feature-flags'

interface CodingState {
  suggestedCodes: ClinicalCode[]
  confirmedCodes: ClinicalCode[]
  isLoading: boolean
  searchQuery: string
  codeSetFilter: CodeSet | 'all'
  confidenceThreshold: number

  // Computed
  filteredCodes: () => ClinicalCode[]
  confirmationProgress: () => number

  // Actions
  generateCodes: (sessionId: string) => Promise<void>
  confirmCode: (codeId: string) => void
  unconfirmCode: (codeId: string) => void
  removeCode: (codeId: string) => void
  addCode: (code: ClinicalCode) => void
  updateCode: (codeId: string, updates: Partial<Omit<ClinicalCode, 'id'>>) => void
  setSearchQuery: (query: string) => void
  setCodeSetFilter: (filter: CodeSet | 'all') => void
  setConfidenceThreshold: (threshold: number) => void
  searchCodes: (query: string) => ClinicalCode[]
  clearCodes: () => void
}

export const useCodingStore = create<CodingState>()((set, get) => ({
  suggestedCodes: [],
  confirmedCodes: [],
  isLoading: false,
  searchQuery: '',
  codeSetFilter: 'all',
  confidenceThreshold: 0,

  // ── Computed ────────────────────────────────────────────────────────────

  filteredCodes: () => {
    const { suggestedCodes, searchQuery, codeSetFilter, confidenceThreshold } = get()
    return suggestedCodes
      .filter((code) => {
        const matchesCodeSet =
          codeSetFilter === 'all' || code.codeSet === codeSetFilter
        const matchesSearch =
          searchQuery === '' ||
          code.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
          code.description.toLowerCase().includes(searchQuery.toLowerCase())
        const meetsConfidence = code.confidence >= confidenceThreshold
        return matchesCodeSet && matchesSearch && meetsConfidence
      })
      .sort((a, b) => b.confidence - a.confidence)
  },

  confirmationProgress: () => {
    const { suggestedCodes } = get()
    if (suggestedCodes.length === 0) return 0
    const confirmed = suggestedCodes.filter((c) => c.isConfirmed).length
    return Math.round((confirmed / suggestedCodes.length) * 100)
  },

  // ── Actions ─────────────────────────────────────────────────────────────

  generateCodes: async (_sessionId: string) => {
    set({ isLoading: true })

    const note = useNoteStore.getState().currentNote

    // Real LLM code extraction
    if (featureFlags.useRealCodeExtraction && note && note.sections.length > 0) {
      try {
        const noteContent = note.sections.map((s) => `## ${s.title}\n${s.content}`).join('\n\n')
        const user = useAuthStore.getState().user

        const response = await fetch('/api/extract-codes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            noteContent,
            engine: user?.preferences?.aiEngine ?? 'gpt-4',
          }),
        })

        if (!response.ok) throw new Error(`API error: ${response.status}`)

        const data = await response.json()
        const codes: ClinicalCode[] = (data.codes ?? []).map((c: ClinicalCode) => ({
          ...c,
          isConfirmed: false,
        }))

        set({ suggestedCodes: codes, confirmedCodes: [], isLoading: false })
        return
      } catch (err) {
        console.warn('Real code extraction failed, falling back to mock:', err)
      }
    }

    // Mock fallback
    await new Promise((resolve) =>
      setTimeout(resolve, 1000 + Math.random() * 500),
    )

    if (note && note.sections.length > 0) {
      const noteContent = note.sections.map((s) => s.content).join('\n')
      const results = extractCodesFromNote(noteContent)

      const extracted = results.map((r) => ({
        ...r.code,
        isConfirmed: false,
      }))

      set({
        suggestedCodes: extracted,
        confirmedCodes: [],
        isLoading: false,
      })
      return
    }

    // Fallback: pick 8–12 random codes if no note is available
    const count = 8 + Math.floor(Math.random() * 5)
    const icdCount = Math.ceil(count * 0.5)
    const cptCount = Math.ceil(count * 0.3)
    const snomedCount = count - icdCount - cptCount

    const pickRandom = (arr: ClinicalCode[], n: number): ClinicalCode[] => {
      const shuffled = [...arr].sort(() => Math.random() - 0.5)
      return shuffled.slice(0, n)
    }

    const icdCodes = pickRandom(
      allMockCodes.filter((c) => c.codeSet === 'icd-10'),
      icdCount,
    )
    const cptCodes = pickRandom(
      allMockCodes.filter((c) => c.codeSet === 'cpt'),
      cptCount,
    )
    const snomedCodes = pickRandom(
      allMockCodes.filter((c) => c.codeSet === 'snomed'),
      snomedCount,
    )

    const selected = [...icdCodes, ...cptCodes, ...snomedCodes].map(
      (code) => ({
        ...code,
        isConfirmed: false,
      }),
    )

    set({
      suggestedCodes: selected,
      confirmedCodes: [],
      isLoading: false,
    })
  },

  confirmCode: (codeId: string) =>
    set((state) => {
      const updated = state.suggestedCodes.map((code) =>
        code.id === codeId ? { ...code, isConfirmed: true } : code,
      )
      return {
        suggestedCodes: updated,
        confirmedCodes: updated.filter((c) => c.isConfirmed),
      }
    }),

  unconfirmCode: (codeId: string) =>
    set((state) => {
      const updated = state.suggestedCodes.map((code) =>
        code.id === codeId ? { ...code, isConfirmed: false } : code,
      )
      return {
        suggestedCodes: updated,
        confirmedCodes: updated.filter((c) => c.isConfirmed),
      }
    }),

  removeCode: (codeId: string) =>
    set((state) => ({
      suggestedCodes: state.suggestedCodes.filter((c) => c.id !== codeId),
      confirmedCodes: state.confirmedCodes.filter((c) => c.id !== codeId),
    })),

  addCode: (code: ClinicalCode) =>
    set((state) => {
      // Don't add if already present
      if (state.suggestedCodes.some((c) => c.id === code.id)) return state
      return {
        suggestedCodes: [...state.suggestedCodes, { ...code, isConfirmed: false }],
      }
    }),

  updateCode: (codeId: string, updates: Partial<Omit<ClinicalCode, 'id'>>) =>
    set((state) => {
      const updatedSuggested = state.suggestedCodes.map((code) =>
        code.id === codeId ? { ...code, ...updates } : code,
      )
      return {
        suggestedCodes: updatedSuggested,
        confirmedCodes: updatedSuggested.filter((c) => c.isConfirmed),
      }
    }),

  setSearchQuery: (query: string) =>
    set({ searchQuery: query }),

  setCodeSetFilter: (filter: CodeSet | 'all') =>
    set({ codeSetFilter: filter }),

  setConfidenceThreshold: (threshold: number) =>
    set({ confidenceThreshold: threshold }),

  searchCodes: (query: string): ClinicalCode[] => {
    if (!query.trim()) return []
    const lowerQuery = query.toLowerCase()
    const { suggestedCodes } = get()
    const suggestedIds = new Set(suggestedCodes.map((c) => c.id))

    return allMockCodes
      .filter(
        (code) =>
          !suggestedIds.has(code.id) &&
          (code.code.toLowerCase().includes(lowerQuery) ||
            code.description.toLowerCase().includes(lowerQuery)),
      )
      .slice(0, 20)
  },

  clearCodes: () =>
    set({
      suggestedCodes: [],
      confirmedCodes: [],
      searchQuery: '',
      codeSetFilter: 'all',
      confidenceThreshold: 0,
    }),
}))
