// =============================================================================
// Template Types
// Implements the 4-component template syntax (text, placeholder, instruction,
// verbatim) used by the AI scribe to generate structured clinical notes.
// =============================================================================

/**
 * The four component types in the template DSL:
 * - `text`        – static prose that appears in the output as-is.
 * - `placeholder` – a named slot the AI fills from the transcript.
 * - `instruction` – a directive to the AI (not rendered in the final note).
 * - `verbatim`    – quoted patient speech reproduced exactly.
 */
export type TemplateComponentType = 'text' | 'placeholder' | 'instruction' | 'verbatim';

/** A single component within a template section. */
export interface TemplateComponent {
  /** Component type determining how the AI processes this block. */
  type: TemplateComponentType;
  /** The content string — meaning varies by type. */
  content: string;
  /** Optional metadata (e.g. default value for placeholders, formatting hints). */
  meta?: Record<string, unknown>;
}

/** A named section within a template (e.g. "History of Present Illness"). */
export interface TemplateSection {
  /** Unique section identifier. */
  id: string;
  /** Display name for this section. */
  name: string;
  /** Ordered list of components that compose this section. */
  components: TemplateComponent[];
}

/** Who created the template. */
export type TemplateCreator = 'user' | 'team' | 'medical-ai' | 'community';

/** Clinical category for template filtering and organisation. */
export type TemplateCategory =
  | 'general'
  | 'psychiatry'
  | 'therapy'
  | 'pediatrics'
  | 'surgery'
  | 'internal-medicine'
  | 'emergency'
  | 'dermatology'
  | 'cardiology'
  | 'custom';

/** A complete note template with sections and metadata. */
export interface Template {
  /** Unique template identifier. */
  id: string;
  /** Template display name. */
  name: string;
  /** Brief description of what the template covers. */
  description: string;
  /** Clinical category. */
  category: TemplateCategory;
  /** Origin of the template. */
  creator: TemplateCreator;
  /** Ordered sections that define the note structure. */
  sections: TemplateSection[];
  /** Whether the current user has favourited this template. */
  isFavorite: boolean;
  /** How many times the template has been used across all sessions. */
  usageCount: number;
  /** ISO-8601 creation timestamp. */
  createdAt: string;
  /** ISO-8601 last-updated timestamp. */
  updatedAt: string;
}

/** An immutable version snapshot of a template for audit and rollback. */
export interface TemplateVersion {
  /** Unique version identifier. */
  id: string;
  /** The template this version belongs to. */
  templateId: string;
  /** Semantic version number (e.g. 1, 2, 3…). */
  version: number;
  /** The sections as they existed at this version. */
  sections: TemplateSection[];
  /** ISO-8601 timestamp when this version was created. */
  createdAt: string;
  /** User ID of the person who created this version. */
  createdBy: string;
  /** Human-readable summary of what changed. */
  changeDescription: string;
}
