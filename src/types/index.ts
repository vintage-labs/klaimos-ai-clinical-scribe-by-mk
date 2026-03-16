// =============================================================================
// Barrel Export — src/types/index.ts
// =============================================================================

// Common / shared types
export type {
  Pagination,
  APIResponse,
  ErrorState,
  DateRange,
  SortOrder,
  LoadingState,
} from './common'

// Session management
export type {
  SessionStatus,
  SessionType,
  Speaker,
  TranscriptSegment,
  AudioCheckpoint,
  Session,
} from './session'

// Template system
export type {
  TemplateComponentType,
  TemplateComponent,
  TemplateSection,
  TemplateCreator,
  TemplateCategory,
  Template,
  TemplateVersion,
} from './template'

// Note generation
export type {
  VoicePreset,
  ScribeQuality,
  ConfidenceLevel,
  UnverifiedClaim,
  NoteSection,
  CustomVoiceSettings,
  Note,
  ExportFormat,
} from './note'

// Patient profiles (kept — used by coding/session types)
export type {
  Gender,
  ConsentStatus,
  PatientConsent,
  PatientProfile,
  ProgressMetricType,
  ProgressMetricValue,
  ProgressMetric,
  TreatmentGoalStatus,
  TreatmentGoal,
  TreatmentIntervention,
  TreatmentPlan,
} from './patient'

// Clinical coding
export type {
  CodeSet,
  RelevanceLevel,
  ClinicalCode,
  CodeSuggestion,
} from './coding'

// User management
export type {
  UserRole,
  Specialty,
  AIEngine,
  UserPreferences,
  User,
  Team,
} from './user'

// EHR & PMS Connectors
export type {
  EHRSystem,
  PMSSystem,
  ConnectorSystem,
  ConnectorCategory,
  SyncDirection,
  SyncStatus,
  SyncFrequency,
  ConnectorEnvironment,
  ConnectorFieldDef,
  ConnectorDefinition,
  EHRFieldMapping,
  SyncLogStatus,
  SyncLogEntry,
  ConnectorConnection,
  DataFlowCategory,
  DataFlowItem,
  FHIRResourceType,
  FHIRResource,
  EHRConnection,
  MagicPasteField,
} from './ehr'
