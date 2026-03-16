// =============================================================================
// Service Registry
// Central factory that provides service instances.
// Reads VITE_USE_MOCKS to decide whether to return mock or real implementations.
// Uses lazy dynamic imports so mock code is tree-shaken in production builds.
// =============================================================================

import type { ISessionService } from './session.service';
import type { ITemplateService } from './template.service';
import type { IPatientService } from './patient.service';
import type { IAuthService } from './auth.service';

/**
 * Singleton registry that lazily resolves service implementations.
 *
 * When `VITE_USE_MOCKS` is `"true"` (or absent, defaulting to `true`), the
 * registry dynamically imports mock service classes from `@/mock/services`.
 * Otherwise it imports real API service classes from the corresponding
 * `@/services/*` module (to be implemented when the backend is ready).
 */
class ServiceRegistry {
  private static instance: ServiceRegistry;

  private readonly useMocks: boolean;

  // Cached service instances (lazy-initialised)
  private sessionService: ISessionService | null = null;
  private templateService: ITemplateService | null = null;
  private patientService: IPatientService | null = null;
  private authService: IAuthService | null = null;

  private constructor() {
    const envValue = process.env.NEXT_PUBLIC_USE_MOCKS;
    // Default to true when the env var is not set
    this.useMocks = envValue === undefined || envValue === 'true';
  }

  /** Returns the singleton registry instance. */
  static getInstance(): ServiceRegistry {
    if (!ServiceRegistry.instance) {
      ServiceRegistry.instance = new ServiceRegistry();
    }
    return ServiceRegistry.instance;
  }

  // ---------------------------------------------------------------------------
  // Service accessors
  // ---------------------------------------------------------------------------

  /** Returns the session service implementation. */
  async getSessionService(): Promise<ISessionService> {
    if (!this.sessionService) {
      if (this.useMocks) {
        const { MockSessionService } = await import('@/mock/services/session.mock');
        this.sessionService = new MockSessionService();
      } else {
        // TODO: Import real API session service when backend is ready
        throw new Error(
          'Real SessionService is not yet implemented. Set VITE_USE_MOCKS=true to use mocks.',
        );
      }
    }
    return this.sessionService;
  }

  /** Returns the template service implementation. */
  async getTemplateService(): Promise<ITemplateService> {
    if (!this.templateService) {
      if (this.useMocks) {
        const { MockTemplateService } = await import('@/mock/services/template.mock');
        this.templateService = new MockTemplateService();
      } else {
        throw new Error(
          'Real TemplateService is not yet implemented. Set VITE_USE_MOCKS=true to use mocks.',
        );
      }
    }
    return this.templateService;
  }

  /** Returns the patient service implementation. */
  async getPatientService(): Promise<IPatientService> {
    if (!this.patientService) {
      if (this.useMocks) {
        const { MockPatientService } = await import('@/mock/services/patient.mock');
        this.patientService = new MockPatientService();
      } else {
        throw new Error(
          'Real PatientService is not yet implemented. Set VITE_USE_MOCKS=true to use mocks.',
        );
      }
    }
    return this.patientService;
  }

  /** Returns the auth service implementation. */
  async getAuthService(): Promise<IAuthService> {
    if (!this.authService) {
      if (this.useMocks) {
        const { MockAuthService } = await import('@/mock/services/auth.mock');
        this.authService = new MockAuthService();
      } else {
        throw new Error(
          'Real AuthService is not yet implemented. Set VITE_USE_MOCKS=true to use mocks.',
        );
      }
    }
    return this.authService;
  }
}

/** Pre-initialised singleton service registry. */
export const services = ServiceRegistry.getInstance();
