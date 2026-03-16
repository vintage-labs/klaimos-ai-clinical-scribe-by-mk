// =============================================================================
// Clinical Coding Types
// ICD-10, CPT, SNOMED, and HCPCS code management with AI-driven suggestions,
// relevance classification, and billing flag support.
// =============================================================================

/** Supported clinical code sets. */
export type CodeSet = 'icd-10' | 'cpt' | 'snomed' | 'hcpcs';

/** How relevant a code is to the encounter. */
export type RelevanceLevel = 'primary' | 'secondary' | 'suggested';

/** A single clinical code with metadata and confidence scoring. */
export interface ClinicalCode {
  /** Unique identifier for this code record. */
  id: string;
  /** The code value (e.g. "J06.9", "99213"). */
  code: string;
  /** Human-readable code description. */
  description: string;
  /** Which code set this code belongs to. */
  codeSet: CodeSet;
  /** Relevance to the current encounter. */
  relevance: RelevanceLevel;
  /** Whether this code is billable. */
  isBillable: boolean;
  /** Transcript or clinical evidence supporting this code. */
  supportingEvidence?: string;
  /** Whether the clinician has confirmed this code. */
  isConfirmed: boolean;
  /** AI confidence score (0–1) for this code suggestion. */
  confidence: number;
}

/** An AI-generated code suggestion with reasoning and transcript references. */
export interface CodeSuggestion {
  /** The suggested clinical code. */
  code: ClinicalCode;
  /** AI-generated rationale for why this code applies. */
  reason: string;
  /** Transcript segment IDs that support this suggestion. */
  transcriptReferences: string[];
}
