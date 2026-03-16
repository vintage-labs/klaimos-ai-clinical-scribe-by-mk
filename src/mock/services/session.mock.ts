import type { ISessionService } from '@/services/session.service'

export class MockSessionService implements ISessionService {
  getSessions() { return Promise.resolve({ data: [], success: true as const }) }
  getSession() { return Promise.resolve({ data: null as never, success: true as const }) }
  createSession() { return Promise.resolve({ data: null as never, success: true as const }) }
  updateSession() { return Promise.resolve({ data: null as never, success: true as const }) }
  deleteSession() { return Promise.resolve({ data: undefined, success: true as const }) }
  getTranscript() { return Promise.resolve({ data: [], success: true as const }) }
}
