// =============================================================================
// EHR & PMS Connector Types
// Definitions for connecting to Electronic Health Records and Practice
// Management Systems, including credential fields, sync configuration,
// field mappings, and sync activity logging.
// =============================================================================

// ── System identifiers ──────────────────────────────────────────────────────

export type EHRSystem =
  | 'epic'
  | 'cerner'
  | 'athena'
  | 'allscripts'
  | 'eclinicalworks'
  | 'nextgen'
  | 'best-practice'
  | 'medical-director'
  | 'custom'

export type PMSSystem =
  | 'kareo'
  | 'drchrono'
  | 'simplepractice'
  | 'therapynotes'
  | 'opendental'
  | 'dentrix'
  | 'custom-pms'

export type ConnectorSystem = EHRSystem | PMSSystem
export type ConnectorCategory = 'ehr' | 'pms'

// ── Sync enums ──────────────────────────────────────────────────────────────

export type SyncDirection = 'push' | 'pull' | 'bidirectional'
export type SyncStatus = 'connected' | 'syncing' | 'error' | 'disconnected'
export type SyncFrequency = 'realtime' | '15min' | 'hourly' | 'manual'
export type ConnectorEnvironment = 'sandbox' | 'production'

// ── Connector field definitions (used to render config forms) ───────────────

export interface ConnectorFieldDef {
  key: string
  label: string
  type: 'text' | 'password' | 'url' | 'select'
  placeholder?: string
  required: boolean
  options?: { value: string; label: string }[]
}

// ── Connector catalog entry (static definition of a supported system) ───────

export interface ConnectorDefinition {
  system: ConnectorSystem
  category: ConnectorCategory
  displayName: string
  description: string
  iconColor: string // e.g. 'bg-red-100 text-red-600'
  fields: ConnectorFieldDef[]
}

// ── Field mapping ───────────────────────────────────────────────────────────

export interface EHRFieldMapping {
  ehrField: string
  localField: string
  isRequired: boolean
}

// ── Sync log entry ──────────────────────────────────────────────────────────

export type SyncLogStatus = 'success' | 'error' | 'partial'

export interface SyncLogEntry {
  id: string
  timestamp: string
  direction: SyncDirection
  status: SyncLogStatus
  recordsProcessed: number
  recordsFailed: number
  message: string
}

// ── Connector connection (runtime instance) ─────────────────────────────────

export interface ConnectorConnection {
  id: string
  system: ConnectorSystem
  category: ConnectorCategory
  status: SyncStatus
  environment: ConnectorEnvironment
  credentials: Record<string, string>
  syncDirection: SyncDirection
  syncFrequency: SyncFrequency
  fieldMappings: EHRFieldMapping[]
  lastSyncAt?: string
  recordsSynced?: number
  syncLog: SyncLogEntry[]
}

// ── Data flow items (describes what data moves in each direction) ────────────

export type DataFlowCategory = 'push' | 'pull' | 'bidirectional'

export interface DataFlowItem {
  category: DataFlowCategory
  label: string
  description: string
}

// ── FHIR (kept for future use) ──────────────────────────────────────────────

export type FHIRResourceType =
  | 'Patient'
  | 'Encounter'
  | 'Observation'
  | 'Condition'
  | 'Procedure'
  | 'MedicationRequest'

export interface FHIRResource {
  resourceType: FHIRResourceType
  id: string
  data: Record<string, unknown>
}

// ── Legacy types (kept for backward compat) ─────────────────────────────────

export interface EHRConnection {
  id: string
  system: EHRSystem
  status: SyncStatus
  lastSyncAt?: string
  syncDirection: SyncDirection
  fieldMappings: EHRFieldMapping[]
}

export interface MagicPasteField {
  id: string
  name: string
  ehrField: string
  value?: string
  isDetected: boolean
}
