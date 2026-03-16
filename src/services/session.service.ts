// =============================================================================
// Session Service Interface
// Defines the contract for session CRUD, transcript retrieval, and listing
// with pagination, filtering, and search.
// =============================================================================

import type {
  APIResponse,
  Session,
  SessionStatus,
  TranscriptSegment,
} from '@/types';

/** Parameters accepted by the session listing endpoint. */
export interface GetSessionsParams {
  page?: number;
  pageSize?: number;
  status?: SessionStatus;
  search?: string;
}

/**
 * Service interface for clinical recording sessions.
 *
 * Implementations may be backed by a real API or by the mock layer.
 */
export interface ISessionService {
  /** List sessions with optional pagination, status filter, and search. */
  getSessions(params?: GetSessionsParams): Promise<APIResponse<Session[]>>;

  /** Retrieve a single session by ID. */
  getSession(id: string): Promise<APIResponse<Session>>;

  /** Create a new session from partial data. */
  createSession(data: Partial<Session>): Promise<APIResponse<Session>>;

  /** Update an existing session. */
  updateSession(id: string, data: Partial<Session>): Promise<APIResponse<Session>>;

  /** Delete a session by ID. */
  deleteSession(id: string): Promise<APIResponse<void>>;

  /** Get the full transcript for a session. */
  getTranscript(sessionId: string): Promise<APIResponse<TranscriptSegment[]>>;
}
