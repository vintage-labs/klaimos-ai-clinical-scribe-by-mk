// =============================================================================
// Note Store — src/stores/note.store.ts
// Manages note generation, voice/quality settings, editing, and export.
// =============================================================================

import { create } from 'zustand'
import type {
  Note,
  VoicePreset,
  CustomVoiceSettings,
  ScribeQuality,
  ExportFormat,
} from '@/types'
import { generateNote } from '@/lib/note-generator'
import { useSessionStore } from '@/stores/session.store'
import { useTemplateStore } from '@/stores/template.store'
import { useAuthStore } from '@/stores/auth.store'
import { featureFlags } from '@/config/feature-flags'
import { supabase } from '@/lib/supabase'

interface NoteState {
  currentNote: Note | null
  isGenerating: boolean
  voicePreset: VoicePreset
  customVoice: CustomVoiceSettings
  quality: ScribeQuality
  exportFormat: ExportFormat
  lastExportMessage: string | null

  // Actions
  generateNote: (sessionId: string) => Promise<void>
  setVoicePreset: (preset: VoicePreset) => void
  setCustomVoice: (settings: CustomVoiceSettings) => void
  setQuality: (quality: ScribeQuality) => void
  setExportFormat: (format: ExportFormat) => void
  updateNoteSection: (sectionId: string, content: string) => void
  clearNote: () => void
  exportNote: () => void
}

export const useNoteStore = create<NoteState>()((set, get) => ({
  currentNote: null,
  isGenerating: false,
  voicePreset: 'goldilocks',
  customVoice: {
    formality: 60,
    verbosity: 50,
    clinicalDetail: 70,
    patientFriendly: 30,
  },
  quality: 'best',
  exportFormat: 'clipboard',
  lastExportMessage: null,

  // ── Actions ─────────────────────────────────────────────────────────────

  generateNote: async (sessionId: string) => {
    set({ isGenerating: true })

    // Get the session from the session store
    const sessions = useSessionStore.getState().sessions
    const session = sessions.find((s) => s.id === sessionId)

    if (!session) {
      set({ isGenerating: false })
      return
    }

    // Get templates — use session's template or fall back to first available
    const templates = useTemplateStore.getState().templates
    const template =
      templates.find((t) => t.id === session.templateId) ||
      templates[0]

    if (!template) {
      set({ isGenerating: false })
      return
    }

    const { voicePreset, customVoice, quality } = get()

    let note: Note

    if (featureFlags.useRealNoteGen) {
      try {
        // Real LLM note generation
        const user = useAuthStore.getState().user
        const response = await fetch('/api/generate-note', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            transcript: session.transcript,
            templateSections: template.sections.map((s) => ({
              title: s.name,
              instructions: s.components?.map((c) => c.content).join(' '),
            })),
            voicePreset,
            quality,
            engine: user?.preferences?.aiEngine ?? 'gpt-4',
          }),
        })

        if (!response.ok) throw new Error(`API error: ${response.status}`)

        const data = await response.json()

        note = {
          id: crypto.randomUUID(),
          sessionId,
          templateId: template.id,
          sections: data.sections ?? [],
          voicePreset,
          customVoice: voicePreset === 'custom' ? customVoice : undefined,
          quality,
          generatedAt: new Date().toISOString(),
        }
      } catch (err) {
        console.warn('Real note generation failed, falling back to mock:', err)
        // Fall through to mock
        await new Promise((resolve) => setTimeout(resolve, 1500 + Math.random() * 500))
        note = generateNote({
          transcript: session.transcript,
          template,
          voicePreset,
          customVoice: voicePreset === 'custom' ? customVoice : undefined,
          quality,
        })
        note.sessionId = sessionId
      }
    } else {
      // Mock mode
      await new Promise((resolve) => setTimeout(resolve, 1500 + Math.random() * 500))
      note = generateNote({
        transcript: session.transcript,
        template,
        voicePreset,
        customVoice: voicePreset === 'custom' ? customVoice : undefined,
        quality,
      })
      note.sessionId = sessionId
    }

    set({ currentNote: note, isGenerating: false })

    // Save to Supabase in background
    if (featureFlags.useSupabase) {
      const userId = useAuthStore.getState().user?.id
      supabase
        .from('notes')
        .upsert({
          id: note.id,
          session_id: sessionId,
          user_id: userId,
          template_id: template.id,
          sections: note.sections,
          voice_preset: voicePreset,
          custom_voice: voicePreset === 'custom' ? customVoice : null,
          quality,
          generated_at: note.generatedAt,
        }, { onConflict: 'id' })
        .then(({ error }) => {
          if (error) console.warn('Supabase note save failed:', error)
        })
    }
  },

  setVoicePreset: (preset) =>
    set({ voicePreset: preset }),

  setCustomVoice: (settings) =>
    set({ customVoice: settings }),

  setQuality: (quality) =>
    set({ quality }),

  setExportFormat: (format) =>
    set({ exportFormat: format }),

  updateNoteSection: (sectionId, content) =>
    set((state) => {
      if (!state.currentNote) return state

      return {
        currentNote: {
          ...state.currentNote,
          editedAt: new Date().toISOString(),
          sections: state.currentNote.sections.map((section) =>
            section.id === sectionId
              ? { ...section, content }
              : section,
          ),
        },
      }
    }),

  clearNote: () =>
    set({ currentNote: null }),

  exportNote: () => {
    const { currentNote, exportFormat } = get()
    if (!currentNote) return

    const formatLabels: Record<ExportFormat, string> = {
      pdf: 'PDF',
      docx: 'Word Document',
      markdown: 'Markdown',
      clipboard: 'Clipboard',
      ehr: 'EHR',
    }

    // Mock export: build text content
    const noteText = currentNote.sections
      .map((s) => `## ${s.title}\n\n${s.content}`)
      .join('\n\n---\n\n')

    if (exportFormat === 'clipboard') {
      navigator.clipboard?.writeText(noteText).catch(() => {
        // Clipboard API may not be available in all contexts
      })
    }

    // Update exported timestamp
    set((state) => ({
      currentNote: state.currentNote
        ? { ...state.currentNote, exportedAt: new Date().toISOString() }
        : null,
      lastExportMessage: `Exported as ${formatLabels[exportFormat]}`,
    }))

    // Clear the message after 3 seconds
    setTimeout(() => {
      set({ lastExportMessage: null })
    }, 3000)
  },
}))
