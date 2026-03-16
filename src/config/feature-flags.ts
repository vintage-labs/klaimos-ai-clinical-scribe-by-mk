export const featureFlags = {
  /** Enable audio recording functionality */
  audioRecording: true,
  /** Enable clinical decision support panel */
  clinicalDecisionSupport: true,
  /** Enable evidence-based suggestions */
  evidenceEngine: true,
  /** Enable EHR integration features */
  ehrIntegration: true,
  /** Enable patient intake forms */
  intakeForms: true,
  /** Enable communications panel */
  communications: true,
  /** Enable analytics dashboard */
  analytics: true,
  /** Enable team collaboration features */
  teamCollaboration: true,
  /** Enable AI engine selection (GPT/Claude/Gemini) */
  aiEngineSelection: true,
  /** Enable offline mode */
  offlineMode: false,
  /** Enable billing features */
  billing: true,
  /** Enable style learning from uploaded examples */
  styleLearning: true,
  /** Enable magic paste for EHR */
  magicPaste: true,
  /** Enable confidence scoring on notes */
  confidenceScoring: true,
  /** Max free AI actions before paywall */
  freeAIActionsLimit: 5,
  /** Max linked sessions */
  maxLinkedSessions: 3,

  // ── Real API Integration Flags ──────────────────────────────────────────────
  // Set all to true for fully functional demo mode (requires API keys in .env.local)
  /** Master toggle: use real API backend instead of mock data */
  useRealAPI: false,
  /** Use ElevenLabs STT for real-time transcription */
  useRealTranscription: false,
  /** Use LLM for note generation (OpenAI/Gemini) */
  useRealNoteGen: false,
  /** Use LLM for clinical code extraction */
  useRealCodeExtraction: false,
  /** Use LLM for Ask AI chat */
  useRealAskAI: false,
  /** Enable ElevenLabs text-to-speech note readback */
  textToSpeech: false,
  /** Use Supabase for data persistence */
  useSupabase: false,
} as const

export type FeatureFlags = typeof featureFlags
