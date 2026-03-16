export const appConfig = {
  name: 'Klaimos.ai',
  tagline: 'AI Clinical Scribe & Claims Partner',
  version: '0.1.0',
  supportEmail: 'support@klaimos.ai',
  maxFileUploadSize: 10 * 1024 * 1024, // 10MB
  autoSaveIntervalMs: 30_000, // 30 seconds
  transcriptCheckpointIntervalMs: 30_000,
  mockApiDelayMin: 600,
  mockApiDelayMax: 800,
  mockApiErrorRate: 0.05, // 5%
  defaultPageSize: 20,
  maxLinkedSessions: 3,
} as const
