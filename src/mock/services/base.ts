// =============================================================================
// MockAPIBase
// Generic mock API base that all mock services extend.
// Provides simulated network delay, error simulation, pagination, and search.
// =============================================================================

import type { Pagination } from '@/types';

/**
 * Base class for all mock API services.
 *
 * Provides realistic simulation of network behaviour including latency,
 * intermittent errors, pagination, and full-text search across object fields.
 */
export class MockAPIBase {
  // ---------------------------------------------------------------------------
  // Simulated latency
  // ---------------------------------------------------------------------------

  /**
   * Returns a promise that resolves after a random delay within the given range.
   * Default range is 600-800 ms to mimic a realistic API round-trip.
   */
  protected delay(min = 600, max = 800): Promise<void> {
    const ms = Math.floor(Math.random() * (max - min + 1)) + min;
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  // ---------------------------------------------------------------------------
  // Error simulation
  // ---------------------------------------------------------------------------

  /**
   * Throws a simulated API error based on a configurable probability.
   *
   * @param rate - Probability of error in the range [0, 1]. Default is 0.05 (5%).
   * @throws {Error} When the random check falls within the error rate.
   */
  protected simulateError(rate = 0.05): void {
    if (Math.random() < rate) {
      const errors = [
        { code: 'NETWORK_ERROR', message: 'Network request failed' },
        { code: 'TIMEOUT', message: 'Request timed out' },
        { code: 'SERVER_ERROR', message: 'Internal server error' },
        { code: 'SERVICE_UNAVAILABLE', message: 'Service temporarily unavailable' },
      ];
      const picked = errors[Math.floor(Math.random() * errors.length)]!;
      const error = new Error(picked.message);
      (error as Error & { code: string }).code = picked.code;
      throw error;
    }
  }

  // ---------------------------------------------------------------------------
  // Pagination
  // ---------------------------------------------------------------------------

  /**
   * Slices an array according to 1-indexed page/pageSize and returns the page
   * together with full pagination metadata.
   */
  protected paginate<T>(
    items: T[],
    page = 1,
    pageSize = 10,
  ): { data: T[]; pagination: Pagination } {
    const safePage = Math.max(1, page);
    const safePageSize = Math.max(1, pageSize);
    const total = items.length;
    const totalPages = Math.ceil(total / safePageSize);
    const start = (safePage - 1) * safePageSize;
    const data = items.slice(start, start + safePageSize);

    return {
      data,
      pagination: {
        page: safePage,
        pageSize: safePageSize,
        total,
        totalPages,
      },
    };
  }

  // ---------------------------------------------------------------------------
  // Search / Filter
  // ---------------------------------------------------------------------------

  /**
   * Performs a case-insensitive substring search across the specified fields of
   * each item. Returns the subset of items where at least one field matches.
   */
  protected search<T>(items: T[], query: string, fields: (keyof T)[]): T[] {
    if (!query || query.trim().length === 0) {
      return items;
    }

    const lowerQuery = query.toLowerCase().trim();

    return items.filter((item) =>
      fields.some((field) => {
        const value = item[field];
        if (value == null) return false;
        return String(value).toLowerCase().includes(lowerQuery);
      }),
    );
  }

  // ---------------------------------------------------------------------------
  // ID generation
  // ---------------------------------------------------------------------------

  /**
   * Generates a pseudo-random ID suitable for mock data.
   * Format: 8-4-4 hex segments (e.g. "a1b2c3d4-e5f6-7890").
   */
  protected generateId(): string {
    const hex = () =>
      Math.floor(Math.random() * 0x10000)
        .toString(16)
        .padStart(4, '0');
    return `${hex()}${hex()}-${hex()}-${hex()}`;
  }
}
