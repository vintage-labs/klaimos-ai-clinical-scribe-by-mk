// =============================================================================
// Patient Service Interface
// Defines the contract for patient CRUD, progress metrics, and treatment plans.
// =============================================================================

import type {
  APIResponse,
  PatientProfile,
  ProgressMetric,
  TreatmentPlan,
} from '@/types';

/** Parameters accepted by the patient listing endpoint. */
export interface GetPatientsParams {
  search?: string;
  page?: number;
  pageSize?: number;
}

/**
 * Service interface for patient records.
 *
 * Implementations may be backed by a real API or by the mock layer.
 */
export interface IPatientService {
  /** List patients with optional search and pagination. */
  getPatients(params?: GetPatientsParams): Promise<APIResponse<PatientProfile[]>>;

  /** Retrieve a single patient by ID. */
  getPatient(id: string): Promise<APIResponse<PatientProfile>>;

  /** Create a new patient record from partial data. */
  createPatient(data: Partial<PatientProfile>): Promise<APIResponse<PatientProfile>>;

  /** Update an existing patient record. */
  updatePatient(
    id: string,
    data: Partial<PatientProfile>,
  ): Promise<APIResponse<PatientProfile>>;

  /** Delete a patient record by ID. */
  deletePatient(id: string): Promise<APIResponse<void>>;

  /** Get progress/outcome metrics for a patient. */
  getProgressMetrics(patientId: string): Promise<APIResponse<ProgressMetric[]>>;

  /** Get the current treatment plan for a patient. */
  getTreatmentPlan(patientId: string): Promise<APIResponse<TreatmentPlan>>;
}
