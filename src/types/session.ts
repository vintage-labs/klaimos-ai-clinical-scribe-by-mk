// =============================================================================
// Session Types
// Defines the recording session lifecycle, transcript segments, and audio
// checkpoints used during real-time clinical encounters.
// =============================================================================

/** Lifecycle status of a clinical session. */
export type SessionStatus =
  | 'new'
  | 'recording'
  | 'transcribing'
  | 'paused'
  | 'completed'
  | 'archived';

/** The clinical encounter type that determines default templates and workflows. */
export type SessionType =
  | 'consultation'
  | 'follow-up'
  | 'intake'
  | 'therapy'
  | 'procedure'
  | 'telehealth';

/** Identifies who is speaking during a session. */
export type Speaker = 'clinician' | 'patient';

/** A single timestamped segment of the real-time transcript. */
export interface TranscriptSegment {
  /** Unique segment identifier. */
  id: string;
  /** Who spoke this segment. */
  speaker: Speaker;
  /** Transcribed text content. */
  text: string;
  /** Start time offset in seconds from session start. */
  startTime: number;
  /** End time offset in seconds from session start. */
  endTime: number;
  /** Speech-to-text confidence score (0–1). */
  confidence: number;
}

/**
 * Audio checkpoint for crash recovery and resumption.
 * Captures a snapshot so recording can be resumed from the last known good state.
 */
export interface AudioCheckpoint {
  /** Unique checkpoint identifier. */
  id: string;
  /** The session this checkpoint belongs to. */
  sessionId: string;
  /** Timestamp (ISO-8601) when the checkpoint was created. */
  timestamp: string;
  /** Index into the transcript segments array at the time of checkpoint. */
  transcriptIndex: number;
  /** Optional raw audio data for the checkpoint window. */
  audioBlob?: Blob;
}

/** A complete clinical session including transcript and metadata. */
export interface Session {
  /** Unique session identifier. */
  id: string;
  /** Human-readable session title (e.g. "Consultation – John D."). */
  title: string;
  /** The type of clinical encounter. */
  type: SessionType;
  /** Current lifecycle status. */
  status: SessionStatus;
  /** Associated patient profile ID, if linked. */
  patientId?: string;
  /** Template used for note generation. */
  templateId?: string;
  /** Ordered transcript segments captured during recording. */
  transcript: TranscriptSegment[];
  /** Generated clinical note ID, if note has been produced. */
  note?: string;
  /** ISO-8601 creation timestamp. */
  createdAt: string;
  /** ISO-8601 last-updated timestamp. */
  updatedAt: string;
  /** Total session duration in seconds. */
  duration: number;
  /** Clinical specialty context for AI processing. */
  specialty: string;
  /** User-defined tags for organisation and search. */
  tags: string[];
}
