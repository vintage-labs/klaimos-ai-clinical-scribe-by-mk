// =============================================================================
// Context Store — src/stores/context.store.ts
// Manages per-session context state: free-text notes, uploaded files,
// and linked session references.
// =============================================================================

import { create } from 'zustand'

interface ContextState {
  /** Per-session free-text context, keyed by session ID. */
  contextTexts: Record<string, string>
  /** Per-session uploaded files, keyed by session ID. */
  uploadedFiles: Record<string, File[]>
  /** Per-session linked session IDs, keyed by session ID. */
  linkedSessionIds: Record<string, string[]>

  // Actions
  setContextText: (sessionId: string, text: string) => void
  setUploadedFiles: (sessionId: string, files: File[]) => void
  addLinkedSession: (sessionId: string, linkedId: string) => void
  removeLinkedSession: (sessionId: string, linkedId: string) => void
  clearContext: (sessionId: string) => void

  // Computed
  hasContext: (sessionId: string) => boolean
}

export const useContextStore = create<ContextState>()((set, get) => ({
  contextTexts: {},
  uploadedFiles: {},
  linkedSessionIds: {},

  // ── Actions ─────────────────────────────────────────────────────────────

  setContextText: (sessionId, text) =>
    set((state) => ({
      contextTexts: { ...state.contextTexts, [sessionId]: text },
    })),

  setUploadedFiles: (sessionId, files) =>
    set((state) => ({
      uploadedFiles: { ...state.uploadedFiles, [sessionId]: files },
    })),

  addLinkedSession: (sessionId, linkedId) =>
    set((state) => {
      const current = state.linkedSessionIds[sessionId] ?? []
      if (current.includes(linkedId)) return state
      return {
        linkedSessionIds: {
          ...state.linkedSessionIds,
          [sessionId]: [...current, linkedId],
        },
      }
    }),

  removeLinkedSession: (sessionId, linkedId) =>
    set((state) => ({
      linkedSessionIds: {
        ...state.linkedSessionIds,
        [sessionId]: (state.linkedSessionIds[sessionId] ?? []).filter(
          (id) => id !== linkedId
        ),
      },
    })),

  clearContext: (sessionId) =>
    set((state) => {
      const { [sessionId]: _text, ...restTexts } = state.contextTexts
      const { [sessionId]: _files, ...restFiles } = state.uploadedFiles
      const { [sessionId]: _linked, ...restLinked } = state.linkedSessionIds
      return {
        contextTexts: restTexts,
        uploadedFiles: restFiles,
        linkedSessionIds: restLinked,
      }
    }),

  // ── Computed ────────────────────────────────────────────────────────────

  hasContext: (sessionId) => {
    const { contextTexts, uploadedFiles, linkedSessionIds } = get()
    const hasText = (contextTexts[sessionId] ?? '').trim().length > 0
    const hasFiles = (uploadedFiles[sessionId] ?? []).length > 0
    const hasLinked = (linkedSessionIds[sessionId] ?? []).length > 0
    return hasText || hasFiles || hasLinked
  },
}))
