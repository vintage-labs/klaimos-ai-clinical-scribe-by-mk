import type { IAuthService } from '@/services/auth.service'

export class MockAuthService implements IAuthService {
  login() { return Promise.resolve({ data: null as never, success: true as const }) }
  logout() { return Promise.resolve({ data: undefined, success: true as const }) }
  getCurrentUser() { return Promise.resolve({ data: null as never, success: true as const }) }
  updateProfile() { return Promise.resolve({ data: null as never, success: true as const }) }
}
