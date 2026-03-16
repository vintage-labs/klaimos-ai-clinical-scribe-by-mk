// =============================================================================
// User & Team Types
// User profiles, roles, specialties, AI engine preferences, and team
// management for multi-clinician practices.
// =============================================================================

import type { VoicePreset, ScribeQuality } from './note';

/** Platform access role. */
export type UserRole = 'admin' | 'clinician' | 'assistant' | 'viewer';

/** Clinical specialty for context-aware AI behaviour. */
export type Specialty =
  | 'general-practice'
  | 'psychiatry'
  | 'psychology'
  | 'pediatrics'
  | 'internal-medicine'
  | 'surgery'
  | 'dermatology'
  | 'cardiology'
  | 'emergency'
  | 'other';

/** Available AI engine backends. */
export type AIEngine = 'gpt-4' | 'claude' | 'gemini';

/** User-configurable preferences. */
export interface UserPreferences {
  /** Default template ID for new sessions. */
  defaultTemplate?: string;
  /** Default voice preset for note generation. */
  defaultVoice: VoicePreset;
  /** Default AI quality tier. */
  defaultQuality: ScribeQuality;
  /** Preferred AI engine. */
  aiEngine: AIEngine;
  /** Interface language (BCP-47 tag, e.g. "en-AU"). */
  language: string;
  /** Geographic region for guidelines and formatting. */
  region: string;
  /** Whether to auto-save session drafts. */
  autoSave: boolean;
  /** Whether keyboard shortcuts are enabled. */
  keyboardShortcuts: boolean;
}

/** A platform user (clinician, assistant, admin, or viewer). */
export interface User {
  /** Unique user identifier. */
  id: string;
  /** Email address (also used for login). */
  email: string;
  /** First (given) name. */
  firstName: string;
  /** Last (family) name. */
  lastName: string;
  /** Platform role. */
  role: UserRole;
  /** Clinical specialty. */
  specialty: Specialty;
  /** Avatar image URL. */
  avatar?: string;
  /** User preferences and settings. */
  preferences: UserPreferences;
  /** Team ID, if the user belongs to a team. */
  teamId?: string;
  /** ISO-8601 creation timestamp. */
  createdAt: string;
}

/** A team / practice grouping users under a shared plan. */
export interface Team {
  /** Unique team identifier. */
  id: string;
  /** Team display name. */
  name: string;
  /** User IDs of all team members. */
  members: string[];
  /** User ID of the team owner / admin. */
  ownerId: string;
  /** Subscription plan tier for the team. */
  plan: string;
  /** ISO-8601 creation timestamp. */
  createdAt: string;
}
