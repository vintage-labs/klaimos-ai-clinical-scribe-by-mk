// =============================================================================
// Audio Store — src/stores/audio.store.ts
// Manages consent, dictation mode, and audio checkpoints for crash recovery.
// =============================================================================

import { create } from 'zustand'
import type { AudioCheckpoint } from '@/types'

interface AudioState {
  /** Whether the user has given recording consent. */
  consentGiven: boolean
  /** Dictation mode (single speaker) vs conversation mode (two speakers). */
  isDictation: boolean
  /** Saved audio checkpoints for crash recovery. */
  checkpoints: AudioCheckpoint[]

  setConsentGiven: (given: boolean) => void
  setDictation: (isDictation: boolean) => void
  addCheckpoint: (checkpoint: AudioCheckpoint) => void
  clearCheckpoints: () => void
}

export const useAudioStore = create<AudioState>()((set) => ({
  consentGiven: false,
  isDictation: false,
  checkpoints: [],

  setConsentGiven: (given) => set({ consentGiven: given }),

  setDictation: (isDictation) => set({ isDictation }),

  addCheckpoint: (checkpoint) =>
    set((state) => ({
      checkpoints: [...state.checkpoints, checkpoint],
    })),

  clearCheckpoints: () => set({ checkpoints: [] }),
}))
