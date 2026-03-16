// =============================================================================
// Auth Service Interface
// Defines the contract for authentication, session management, and profile
// operations.
// =============================================================================

import type { APIResponse, User } from '@/types';

/** Payload returned on successful authentication. */
export interface AuthPayload {
  user: User;
  token: string;
}

/**
 * Service interface for authentication and user management.
 *
 * Implementations may be backed by a real API or by the mock layer.
 */
export interface IAuthService {
  /** Authenticate with email and password. Returns user data and JWT token. */
  login(email: string, password: string): Promise<APIResponse<AuthPayload>>;

  /** Invalidate the current session / token. */
  logout(): Promise<APIResponse<void>>;

  /** Retrieve the currently authenticated user. */
  getCurrentUser(): Promise<APIResponse<User>>;

  /** Update profile fields for the authenticated user. */
  updateProfile(data: Partial<User>): Promise<APIResponse<User>>;
}
