import type { ITemplateService } from '@/services/template.service'

export class MockTemplateService implements ITemplateService {
  getTemplates() { return Promise.resolve({ data: [], success: true as const }) }
  getTemplate() { return Promise.resolve({ data: null as never, success: true as const }) }
  createTemplate() { return Promise.resolve({ data: null as never, success: true as const }) }
  updateTemplate() { return Promise.resolve({ data: null as never, success: true as const }) }
  deleteTemplate() { return Promise.resolve({ data: undefined, success: true as const }) }
  getVersions() { return Promise.resolve({ data: [], success: true as const }) }
  favoriteTemplate() { return Promise.resolve({ data: null as never, success: true as const }) }
}
