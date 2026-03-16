// =============================================================================
// Note Types
// Defines the AI-generated clinical note structure, voice presets,
// confidence scoring, and unverified claim tracking.
// =============================================================================

/** Pre-defined voice presets that control note verbosity and style. */
export type VoicePreset = 'brief' | 'goldilocks' | 'detailed' | 'super-detailed' | 'custom';

/** Quality tier of the AI scribe engine. */
export type ScribeQuality = 'free' | 'fast' | 'best';

/** Confidence level assigned to generated note content. */
export type ConfidenceLevel = 'high' | 'medium' | 'low' | 'unverified';

/**
 * A claim in the generated note that could not be confidently verified
 * against the transcript. Clinicians must review these before finalising.
 */
export interface UnverifiedClaim {
  /** Unique claim identifier. */
  id: string;
  /** The text of the unverified claim. */
  text: string;
  /** The note section containing this claim. */
  sectionId: string;
  /** Why the claim could not be verified (e.g. "Not mentioned in transcript"). */
  reason: string;
  /** Transcript segment IDs that were considered but insufficient. */
  transcriptSegmentIds: string[];
}

/** A single section of the generated clinical note. */
export interface NoteSection {
  /** Unique section identifier. */
  id: string;
  /** Section heading (e.g. "Assessment", "Plan"). */
  title: string;
  /** Generated content for this section (Markdown). */
  content: string;
  /** Overall confidence level for this section. */
  confidence: ConfidenceLevel;
  /** Claims within this section that require clinician verification. */
  unverifiedClaims: UnverifiedClaim[];
  /** Transcript segment IDs that sourced this section's content. */
  sourceSegmentIds: string[];
}

/**
 * Fine-grained voice customisation sliders (0–100 scale).
 * Used when `VoicePreset` is set to 'custom'.
 */
export interface CustomVoiceSettings {
  /** 0 = casual, 100 = maximally formal. */
  formality: number;
  /** 0 = terse, 100 = maximally verbose. */
  verbosity: number;
  /** 0 = lay summary, 100 = dense clinical detail. */
  clinicalDetail: number;
  /** 0 = clinician-only language, 100 = fully patient-friendly. */
  patientFriendly: number;
}

/** A complete AI-generated clinical note. */
export interface Note {
  /** Unique note identifier. */
  id: string;
  /** The session this note was generated from. */
  sessionId: string;
  /** Template used to structure the note. */
  templateId: string;
  /** Ordered sections of the note. */
  sections: NoteSection[];
  /** Voice preset used for generation. */
  voicePreset: VoicePreset;
  /** Custom voice settings, present when voicePreset is 'custom'. */
  customVoice?: CustomVoiceSettings;
  /** AI quality tier used for generation. */
  quality: ScribeQuality;
  /** ISO-8601 timestamp when the note was generated. */
  generatedAt: string;
  /** ISO-8601 timestamp of the last manual edit, if any. */
  editedAt?: string;
  /** ISO-8601 timestamp when the note was last exported, if any. */
  exportedAt?: string;
}

/** Supported export formats for clinical notes. */
export type ExportFormat = 'pdf' | 'docx' | 'markdown' | 'clipboard' | 'ehr';
