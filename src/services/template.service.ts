// =============================================================================
// Template Service Interface
// Defines the contract for template CRUD, version history, and favouriting.
// =============================================================================

import type {
  APIResponse,
  Template,
  TemplateCategory,
  TemplateCreator,
  TemplateVersion,
} from '@/types';

/** Parameters accepted by the template listing endpoint. */
export interface GetTemplatesParams {
  category?: TemplateCategory;
  creator?: TemplateCreator;
  search?: string;
  page?: number;
  pageSize?: number;
}

/**
 * Service interface for clinical note templates.
 *
 * Implementations may be backed by a real API or by the mock layer.
 */
export interface ITemplateService {
  /** List templates with optional filtering, search, and pagination. */
  getTemplates(params?: GetTemplatesParams): Promise<APIResponse<Template[]>>;

  /** Retrieve a single template by ID. */
  getTemplate(id: string): Promise<APIResponse<Template>>;

  /** Create a new template from partial data. */
  createTemplate(data: Partial<Template>): Promise<APIResponse<Template>>;

  /** Update an existing template. */
  updateTemplate(id: string, data: Partial<Template>): Promise<APIResponse<Template>>;

  /** Delete a template by ID. */
  deleteTemplate(id: string): Promise<APIResponse<void>>;

  /** Get all versions of a template (for version history / rollback). */
  getVersions(templateId: string): Promise<APIResponse<TemplateVersion[]>>;

  /** Toggle the favourite status of a template. */
  favoriteTemplate(id: string, isFavorite: boolean): Promise<APIResponse<Template>>;
}
