// =============================================================================
// Common / Shared Types
// Foundational types used across the entire HeidiTJ platform.
// =============================================================================

/** Pagination metadata for paginated API responses. */
export interface Pagination {
  /** Current page number (1-indexed). */
  page: number;
  /** Number of items per page. */
  pageSize: number;
  /** Total number of items across all pages. */
  total: number;
  /** Total number of pages. */
  totalPages: number;
}

/** Generic API response wrapper with optional pagination. */
export interface APIResponse<T> {
  /** The response payload. */
  data: T;
  /** Whether the request completed successfully. */
  success: boolean;
  /** Human-readable error message when `success` is false. */
  error?: string;
  /** Pagination metadata, present for list endpoints. */
  pagination?: Pagination;
}

/** Structured error state for UI consumption. */
export interface ErrorState {
  /** Machine-readable error code (e.g. 'AUTH_EXPIRED', 'NETWORK_ERROR'). */
  code: string;
  /** Human-readable error message. */
  message: string;
  /** Additional context or field-level validation details. */
  details?: Record<string, unknown>;
}

/** A date range with ISO-8601 date strings. */
export interface DateRange {
  /** Start date (inclusive), ISO-8601. */
  start: string;
  /** End date (inclusive), ISO-8601. */
  end: string;
}

/** Sort direction for list queries. */
export type SortOrder = 'asc' | 'desc';

/** Async operation lifecycle state. */
export type LoadingState = 'idle' | 'loading' | 'success' | 'error';
