// =============================================================================
// Patient Types
// Patient profiles, consent management, progress metrics, treatment goals,
// interventions, and treatment plans.
// =============================================================================

/** Patient gender identity. */
export type Gender = 'male' | 'female' | 'non-binary' | 'other' | 'prefer-not-to-say';

/** Status of patient consent for AI-assisted documentation. */
export type ConsentStatus = 'granted' | 'revoked' | 'pending' | 'expired';

/** Tracks patient consent for recording and AI processing. */
export interface PatientConsent {
  /** Current consent status. */
  status: ConsentStatus;
  /** ISO-8601 timestamp when consent was granted. */
  grantedAt?: string;
  /** ISO-8601 timestamp when consent was revoked. */
  revokedAt?: string;
  /** ISO-8601 timestamp when consent expires. */
  expiresAt?: string;
}

/** A patient's demographic and clinical profile. */
export interface PatientProfile {
  /** Unique patient identifier. */
  id: string;
  /** Patient's first (given) name. */
  firstName: string;
  /** Patient's last (family) name. */
  lastName: string;
  /** Date of birth (ISO-8601 date string, e.g. "1990-05-15"). */
  dateOfBirth: string;
  /** Patient's gender identity. */
  gender: Gender;
  /** Contact email address. */
  email?: string;
  /** Contact phone number. */
  phone?: string;
  /** Postal / mailing address. */
  address?: string;
  /** Active and historical medical conditions. */
  conditions: string[];
  /** Current medications. */
  medications: string[];
  /** Known allergies. */
  allergies: string[];
  /** IDs of all sessions associated with this patient. */
  sessionIds: string[];
  /** Consent record for AI-assisted documentation. */
  consent: PatientConsent;
  /** ISO-8601 creation timestamp. */
  createdAt: string;
}

/** The type of standardised or custom progress metric. */
export type ProgressMetricType = 'phq9' | 'gad7' | 'pain' | 'weight' | 'custom';

/** A single data point in a progress metric time series. */
export interface ProgressMetricValue {
  /** ISO-8601 date string. */
  date: string;
  /** Numeric measurement value. */
  value: number;
}

/** A tracked progress metric for longitudinal patient monitoring. */
export interface ProgressMetric {
  /** Unique metric identifier. */
  id: string;
  /** The patient this metric belongs to. */
  patientId: string;
  /** Display name (e.g. "PHQ-9 Score", "Weight"). */
  name: string;
  /** Metric type for standardised scoring interpretation. */
  type: ProgressMetricType;
  /** Ordered time-series values. */
  values: ProgressMetricValue[];
  /** Unit of measurement (e.g. "kg", "score"). */
  unit?: string;
}

/** Status of a treatment goal. */
export type TreatmentGoalStatus = 'active' | 'achieved' | 'discontinued';

/** A clinical treatment goal with progress tracking. */
export interface TreatmentGoal {
  /** Unique goal identifier. */
  id: string;
  /** Human-readable goal description. */
  description: string;
  /** Current goal status. */
  status: TreatmentGoalStatus;
  /** Target date for goal achievement (ISO-8601). */
  targetDate?: string;
  /** Progress percentage (0–100). */
  progress: number;
}

/** A therapeutic or clinical intervention within a treatment plan. */
export interface TreatmentIntervention {
  /** Unique intervention identifier. */
  id: string;
  /** Intervention name (e.g. "CBT", "Metformin 500mg"). */
  name: string;
  /** How often the intervention occurs (e.g. "weekly", "twice daily"). */
  frequency: string;
  /** ISO-8601 start date. */
  startDate: string;
  /** ISO-8601 end date, if the intervention has concluded. */
  endDate?: string;
  /** Additional clinical notes about the intervention. */
  notes: string;
}

/** A structured treatment plan combining goals and interventions. */
export interface TreatmentPlan {
  /** Unique plan identifier. */
  id: string;
  /** The patient this plan is for. */
  patientId: string;
  /** Treatment goals within this plan. */
  goals: TreatmentGoal[];
  /** Interventions prescribed as part of this plan. */
  interventions: TreatmentIntervention[];
  /** ISO-8601 creation timestamp. */
  createdAt: string;
  /** ISO-8601 last-updated timestamp. */
  updatedAt: string;
  /** ISO-8601 date for the next plan review. */
  reviewDate: string;
}
