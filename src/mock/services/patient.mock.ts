import type { IPatientService } from '@/services/patient.service'

export class MockPatientService implements IPatientService {
  getPatients() { return Promise.resolve({ data: [], success: true as const }) }
  getPatient() { return Promise.resolve({ data: null as never, success: true as const }) }
  createPatient() { return Promise.resolve({ data: null as never, success: true as const }) }
  updatePatient() { return Promise.resolve({ data: null as never, success: true as const }) }
  deletePatient() { return Promise.resolve({ data: undefined, success: true as const }) }
  getProgressMetrics() { return Promise.resolve({ data: [], success: true as const }) }
  getTreatmentPlan() { return Promise.resolve({ data: null as never, success: true as const }) }
}
