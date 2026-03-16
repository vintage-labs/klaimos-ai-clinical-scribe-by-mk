// =============================================================================
// Mock EHR & PMS Data — src/mock/data/ehr.ts
// Connector catalog (12 systems), 4 sample connections, data-flow items,
// and 10 Magic Paste fields for development.
// =============================================================================

import type {
  ConnectorDefinition,
  ConnectorConnection,
  DataFlowItem,
  MagicPasteField,
} from '@/types'

// ─── Connector Catalog (12 systems) ─────────────────────────────────────────

export const CONNECTOR_CATALOG: ConnectorDefinition[] = [
  // ── EHR Systems (6) ─────────────────────────────────────────────────────────

  {
    system: 'epic',
    category: 'ehr',
    displayName: 'Epic',
    description:
      'Connect to Epic EHR via FHIR R4 APIs for bidirectional clinical data exchange.',
    iconColor: 'bg-red-100 text-red-600',
    fields: [
      {
        key: 'fhirEndpoint',
        label: 'FHIR Endpoint URL',
        type: 'url',
        placeholder: 'https://fhir.epic.com/interconnect-fhir-oauth/api/FHIR/R4',
        required: true,
      },
      {
        key: 'clientId',
        label: 'Client ID',
        type: 'text',
        placeholder: 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx',
        required: true,
      },
      {
        key: 'clientSecret',
        label: 'Client Secret',
        type: 'password',
        placeholder: 'Enter your client secret',
        required: true,
      },
      {
        key: 'redirectUri',
        label: 'Redirect URI',
        type: 'url',
        placeholder: 'https://app.heiditj.com/oauth/callback',
        required: true,
      },
    ],
  },

  {
    system: 'cerner',
    category: 'ehr',
    displayName: 'Cerner / Oracle Health',
    description:
      'Integrate with Cerner Millennium via FHIR APIs for real-time patient data access.',
    iconColor: 'bg-orange-100 text-orange-600',
    fields: [
      {
        key: 'fhirEndpoint',
        label: 'FHIR Endpoint',
        type: 'url',
        placeholder: 'https://fhir-myrecord.cerner.com/r4/tenant-id',
        required: true,
      },
      {
        key: 'tenantId',
        label: 'Tenant ID',
        type: 'text',
        placeholder: 'ec2458f2-1e24-41c8-b71b-0e701af7583d',
        required: true,
      },
      {
        key: 'clientId',
        label: 'Client ID',
        type: 'text',
        placeholder: 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx',
        required: true,
      },
      {
        key: 'clientSecret',
        label: 'Client Secret',
        type: 'password',
        placeholder: 'Enter your client secret',
        required: true,
      },
    ],
  },

  {
    system: 'athena',
    category: 'ehr',
    displayName: 'Athena Health',
    description:
      'Connect to athenahealth APIs for clinical data, scheduling, and billing integration.',
    iconColor: 'bg-green-100 text-green-600',
    fields: [
      {
        key: 'practiceId',
        label: 'Practice ID',
        type: 'text',
        placeholder: '195900',
        required: true,
      },
      {
        key: 'apiKey',
        label: 'API Key',
        type: 'password',
        placeholder: 'Enter your athenahealth API key',
        required: true,
      },
      {
        key: 'apiSecret',
        label: 'API Secret',
        type: 'password',
        placeholder: 'Enter your athenahealth API secret',
        required: true,
      },
    ],
  },

  {
    system: 'allscripts',
    category: 'ehr',
    displayName: 'AllScripts',
    description:
      'Integrate with Allscripts Professional / Touchworks for clinical workflows.',
    iconColor: 'bg-blue-100 text-blue-600',
    fields: [
      {
        key: 'serverUrl',
        label: 'Server URL',
        type: 'url',
        placeholder: 'https://pro171.allscriptscloud.com',
        required: true,
      },
      {
        key: 'username',
        label: 'Username',
        type: 'text',
        placeholder: 'api_service_user',
        required: true,
      },
      {
        key: 'appName',
        label: 'App Name',
        type: 'text',
        placeholder: 'HeidiTJ_Integration',
        required: true,
      },
      {
        key: 'dataSource',
        label: 'Data Source',
        type: 'text',
        placeholder: 'GetServerInfo',
        required: true,
      },
    ],
  },

  {
    system: 'eclinicalworks',
    category: 'ehr',
    displayName: 'eClinicalWorks',
    description:
      'Connect to eClinicalWorks for clinical documentation and patient data exchange.',
    iconColor: 'bg-indigo-100 text-indigo-600',
    fields: [
      {
        key: 'practiceId',
        label: 'Practice ID',
        type: 'text',
        placeholder: 'ECW-4820',
        required: true,
      },
      {
        key: 'apiKey',
        label: 'API Key',
        type: 'password',
        placeholder: 'Enter your eClinicalWorks API key',
        required: true,
      },
      {
        key: 'serverUrl',
        label: 'Server URL',
        type: 'url',
        placeholder: 'https://ecw.practicehost.com/mobiledoc',
        required: true,
      },
    ],
  },

  {
    system: 'nextgen',
    category: 'ehr',
    displayName: 'NextGen',
    description:
      'Integrate with NextGen Healthcare for ambulatory clinical and billing data.',
    iconColor: 'bg-purple-100 text-purple-600',
    fields: [
      {
        key: 'enterpriseId',
        label: 'Enterprise ID',
        type: 'text',
        placeholder: 'ENT-00142',
        required: true,
      },
      {
        key: 'practiceId',
        label: 'Practice ID',
        type: 'text',
        placeholder: 'PRA-0033',
        required: true,
      },
      {
        key: 'apiKey',
        label: 'API Key',
        type: 'password',
        placeholder: 'Enter your NextGen API key',
        required: true,
      },
    ],
  },

  // ── PMS Systems (6) ─────────────────────────────────────────────────────────

  {
    system: 'kareo',
    category: 'pms',
    displayName: 'Kareo / Tebra',
    description:
      'Connect to Kareo (Tebra) for practice management, billing, and scheduling data.',
    iconColor: 'bg-teal-100 text-teal-600',
    fields: [
      {
        key: 'practiceId',
        label: 'Practice ID',
        type: 'text',
        placeholder: 'KAR-90210',
        required: true,
      },
      {
        key: 'apiKey',
        label: 'API Key',
        type: 'password',
        placeholder: 'Enter your Kareo API key',
        required: true,
      },
      {
        key: 'secret',
        label: 'Secret',
        type: 'password',
        placeholder: 'Enter your Kareo secret',
        required: true,
      },
    ],
  },

  {
    system: 'drchrono',
    category: 'pms',
    displayName: 'DrChrono',
    description:
      'Integrate with DrChrono for EHR, practice management, and medical billing.',
    iconColor: 'bg-cyan-100 text-cyan-600',
    fields: [
      {
        key: 'clientId',
        label: 'Client ID',
        type: 'text',
        placeholder: 'drchrono_client_xxxxxxxx',
        required: true,
      },
      {
        key: 'clientSecret',
        label: 'Client Secret',
        type: 'password',
        placeholder: 'Enter your DrChrono client secret',
        required: true,
      },
      {
        key: 'redirectUri',
        label: 'Redirect URI',
        type: 'url',
        placeholder: 'https://app.heiditj.com/oauth/drchrono/callback',
        required: true,
      },
    ],
  },

  {
    system: 'simplepractice',
    category: 'pms',
    displayName: 'SimplePractice',
    description:
      'Connect to SimplePractice for therapy session data, notes, and scheduling.',
    iconColor: 'bg-emerald-100 text-emerald-600',
    fields: [
      {
        key: 'apiKey',
        label: 'API Key',
        type: 'password',
        placeholder: 'Enter your SimplePractice API key',
        required: true,
      },
      {
        key: 'practiceId',
        label: 'Practice ID',
        type: 'text',
        placeholder: 'SP-7734',
        required: true,
      },
    ],
  },

  {
    system: 'therapynotes',
    category: 'pms',
    displayName: 'TherapyNotes',
    description:
      'Integrate with TherapyNotes for behavioral health documentation and billing.',
    iconColor: 'bg-amber-100 text-amber-600',
    fields: [
      {
        key: 'apiKey',
        label: 'API Key',
        type: 'password',
        placeholder: 'Enter your TherapyNotes API key',
        required: true,
      },
      {
        key: 'practiceId',
        label: 'Practice ID',
        type: 'text',
        placeholder: 'TN-55192',
        required: true,
      },
    ],
  },

  {
    system: 'opendental',
    category: 'pms',
    displayName: 'Open Dental',
    description:
      'Connect to Open Dental for dental practice management and patient records.',
    iconColor: 'bg-lime-100 text-lime-600',
    fields: [
      {
        key: 'serverUrl',
        label: 'Server URL',
        type: 'url',
        placeholder: 'https://api.opendental.com/api/v1',
        required: true,
      },
      {
        key: 'apiKey',
        label: 'API Key',
        type: 'password',
        placeholder: 'Enter your Open Dental developer key',
        required: true,
      },
    ],
  },

  {
    system: 'dentrix',
    category: 'pms',
    displayName: 'Dentrix',
    description:
      'Integrate with Dentrix for dental practice management, charting, and scheduling.',
    iconColor: 'bg-rose-100 text-rose-600',
    fields: [
      {
        key: 'officeId',
        label: 'Office ID',
        type: 'text',
        placeholder: 'DTX-0871',
        required: true,
      },
      {
        key: 'serverUrl',
        label: 'Server URL',
        type: 'url',
        placeholder: 'https://dentrix.henryscheinone.com/api/v2',
        required: true,
      },
      {
        key: 'apiKey',
        label: 'API Key',
        type: 'password',
        placeholder: 'Enter your Dentrix API key',
        required: true,
      },
    ],
  },
]

// ─── Mock Connector Connections (4 active connections) ───────────────────────

export const mockConnectorConnections: ConnectorConnection[] = [
  // ── 1. Epic — connected, production, bidirectional, hourly, synced 5 min ago
  {
    id: 'conn-epic-1',
    system: 'epic',
    category: 'ehr',
    status: 'connected',
    environment: 'production',
    credentials: {
      fhirEndpoint:
        'https://fhir.epic.com/interconnect-fhir-oauth/api/FHIR/R4',
      clientId: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
      clientSecret: '••••••••••••••••',
      redirectUri: 'https://app.heiditj.com/oauth/callback',
    },
    syncDirection: 'bidirectional',
    syncFrequency: 'hourly',
    lastSyncAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    recordsSynced: 1247,
    fieldMappings: [
      { ehrField: 'Patient.Name', localField: 'patientName', isRequired: true },
      { ehrField: 'Patient.DOB', localField: 'dateOfBirth', isRequired: true },
      { ehrField: 'Patient.MRN', localField: 'mrn', isRequired: true },
      {
        ehrField: 'Encounter.Diagnosis',
        localField: 'diagnoses',
        isRequired: false,
      },
      {
        ehrField: 'MedicationRequest.List',
        localField: 'medications',
        isRequired: false,
      },
      {
        ehrField: 'Patient.Allergies',
        localField: 'allergies',
        isRequired: false,
      },
      {
        ehrField: 'Encounter.Notes',
        localField: 'notes',
        isRequired: false,
      },
      {
        ehrField: 'Observation.Vitals',
        localField: 'vitals',
        isRequired: false,
      },
    ],
    syncLog: [
      {
        id: 'log-epic-1',
        timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
        direction: 'bidirectional',
        status: 'success',
        recordsProcessed: 42,
        recordsFailed: 0,
        message: 'Full bidirectional sync completed successfully.',
      },
      {
        id: 'log-epic-2',
        timestamp: new Date(Date.now() - 65 * 60 * 1000).toISOString(),
        direction: 'bidirectional',
        status: 'partial',
        recordsProcessed: 38,
        recordsFailed: 4,
        message:
          'Sync completed with 4 records skipped due to missing MRN mapping.',
      },
      {
        id: 'log-epic-3',
        timestamp: new Date(Date.now() - 125 * 60 * 1000).toISOString(),
        direction: 'bidirectional',
        status: 'success',
        recordsProcessed: 55,
        recordsFailed: 0,
        message: 'Full bidirectional sync completed successfully.',
      },
    ],
  },

  // ── 2. Athena — connected, production, push, manual, synced 1 hour ago
  {
    id: 'conn-athena-1',
    system: 'athena',
    category: 'ehr',
    status: 'connected',
    environment: 'production',
    credentials: {
      practiceId: '195900',
      apiKey: '••••••••••••••••',
      apiSecret: '••••••••••••••••',
    },
    syncDirection: 'push',
    syncFrequency: 'manual',
    lastSyncAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
    recordsSynced: 89,
    fieldMappings: [
      {
        ehrField: 'patient_name',
        localField: 'patientName',
        isRequired: true,
      },
      {
        ehrField: 'patient_dob',
        localField: 'dateOfBirth',
        isRequired: true,
      },
      { ehrField: 'patient_mrn', localField: 'mrn', isRequired: true },
      { ehrField: 'diagnoses', localField: 'diagnoses', isRequired: false },
      { ehrField: 'medications', localField: 'medications', isRequired: false },
      { ehrField: 'allergies', localField: 'allergies', isRequired: false },
      {
        ehrField: 'clinical_notes',
        localField: 'notes',
        isRequired: false,
      },
    ],
    syncLog: [
      {
        id: 'log-athena-1',
        timestamp: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
        direction: 'push',
        status: 'success',
        recordsProcessed: 12,
        recordsFailed: 0,
        message: 'Manual push completed — 12 clinical notes sent.',
      },
      {
        id: 'log-athena-2',
        timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
        direction: 'push',
        status: 'success',
        recordsProcessed: 8,
        recordsFailed: 0,
        message: 'Manual push completed — 8 clinical notes sent.',
      },
    ],
  },

  // ── 3. Cerner — disconnected, sandbox, bidirectional, 15min, no sync
  {
    id: 'conn-cerner-1',
    system: 'cerner',
    category: 'ehr',
    status: 'disconnected',
    environment: 'sandbox',
    credentials: {
      fhirEndpoint:
        'https://fhir-myrecord.cerner.com/r4/ec2458f2-1e24-41c8-b71b-0e701af7583d',
      tenantId: 'ec2458f2-1e24-41c8-b71b-0e701af7583d',
      clientId: 'sandbox-client-id-placeholder',
      clientSecret: '••••••••••••••••',
    },
    syncDirection: 'bidirectional',
    syncFrequency: '15min',
    fieldMappings: [
      {
        ehrField: 'Person.FullName',
        localField: 'patientName',
        isRequired: true,
      },
      {
        ehrField: 'Person.BirthDate',
        localField: 'dateOfBirth',
        isRequired: true,
      },
      { ehrField: 'Person.MRN', localField: 'mrn', isRequired: true },
      {
        ehrField: 'Diagnosis.List',
        localField: 'diagnoses',
        isRequired: false,
      },
      {
        ehrField: 'Medication.Orders',
        localField: 'medications',
        isRequired: false,
      },
    ],
    syncLog: [],
  },

  // ── 4. SimplePractice — error, production, pull, hourly, last sync 2h ago
  {
    id: 'conn-sp-1',
    system: 'simplepractice',
    category: 'pms',
    status: 'error',
    environment: 'production',
    credentials: {
      apiKey: '••••••••••••••••',
      practiceId: 'SP-7734',
    },
    syncDirection: 'pull',
    syncFrequency: 'hourly',
    lastSyncAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    recordsSynced: 0,
    fieldMappings: [
      {
        ehrField: 'client.full_name',
        localField: 'patientName',
        isRequired: true,
      },
      {
        ehrField: 'client.date_of_birth',
        localField: 'dateOfBirth',
        isRequired: true,
      },
      {
        ehrField: 'client.record_id',
        localField: 'mrn',
        isRequired: true,
      },
      {
        ehrField: 'appointment.scheduled_at',
        localField: 'appointmentDate',
        isRequired: false,
      },
      {
        ehrField: 'appointment.service_type',
        localField: 'serviceType',
        isRequired: false,
      },
      {
        ehrField: 'note.content',
        localField: 'notes',
        isRequired: false,
      },
    ],
    syncLog: [
      {
        id: 'log-sp-1',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        direction: 'pull',
        status: 'error',
        recordsProcessed: 0,
        recordsFailed: 1,
        message:
          'Authentication failed — API key rejected. Please re-enter credentials.',
      },
    ],
  },
]

// ─── Data Flow Items ─────────────────────────────────────────────────────────

export const mockDataFlowItems: DataFlowItem[] = [
  // Push items (HeidiTJ → EHR/PMS)
  {
    category: 'push',
    label: 'Clinical Notes',
    description:
      'AI-generated SOAP, DAP, and progress notes pushed to the EHR after provider review.',
  },
  {
    category: 'push',
    label: 'ICD-10 / CPT Codes',
    description:
      'Suggested diagnosis and procedure codes exported for billing and claims.',
  },
  {
    category: 'push',
    label: 'Session Summaries',
    description:
      'Concise visit summaries sent for quick chart review and patient portal sharing.',
  },

  // Pull items (EHR/PMS → HeidiTJ)
  {
    category: 'pull',
    label: 'Patient Demographics',
    description:
      'Name, DOB, gender, contact info, and insurance details imported for session context.',
  },
  {
    category: 'pull',
    label: 'Medical History',
    description:
      'Past diagnoses, surgeries, and hospitalizations pulled to inform clinical decision support.',
  },
  {
    category: 'pull',
    label: 'Medications',
    description:
      'Active medication list imported to surface drug interactions and inform documentation.',
  },
  {
    category: 'pull',
    label: 'Allergies',
    description:
      'Known allergies and adverse reactions imported for safety alerts during sessions.',
  },
  {
    category: 'pull',
    label: 'Appointments',
    description:
      'Upcoming and past appointment schedules synced to auto-populate session context.',
  },

  // Bidirectional items (HeidiTJ ↔ EHR/PMS)
  {
    category: 'bidirectional',
    label: 'Progress Notes',
    description:
      'Progress notes flow both ways — pulled for history context and pushed after new sessions.',
  },
  {
    category: 'bidirectional',
    label: 'Treatment Plans',
    description:
      'Treatment plans synced bidirectionally to keep goals and interventions aligned across systems.',
  },
]

// ─── Magic Paste Fields (10 fields) ──────────────────────────────────────────

export const mockMagicPasteFields: MagicPasteField[] = [
  {
    id: 'mpf-1',
    name: 'Patient Name',
    ehrField: 'Patient.Name',
    value: 'Maria Santos',
    isDetected: true,
  },
  {
    id: 'mpf-2',
    name: 'Date of Birth',
    ehrField: 'Patient.DOB',
    value: '1985-04-12',
    isDetected: true,
  },
  {
    id: 'mpf-3',
    name: 'MRN',
    ehrField: 'Patient.MRN',
    value: 'MRN-2024-0847',
    isDetected: true,
  },
  {
    id: 'mpf-4',
    name: 'Chief Complaint',
    ehrField: 'Encounter.ChiefComplaint',
    value: 'Persistent headache and fatigue for 2 weeks',
    isDetected: true,
  },
  {
    id: 'mpf-5',
    name: 'Diagnosis',
    ehrField: 'Encounter.Diagnosis',
    value: 'Tension-type headache (G44.2), Fatigue (R53.83)',
    isDetected: true,
  },
  {
    id: 'mpf-6',
    name: 'Medications',
    ehrField: 'MedicationRequest.List',
    value: 'Ibuprofen 400mg PRN, Amitriptyline 10mg nightly',
    isDetected: true,
  },
  {
    id: 'mpf-7',
    name: 'Allergies',
    ehrField: 'Patient.Allergies',
    value: 'Penicillin (rash), Sulfa drugs (hives)',
    isDetected: true,
  },
  {
    id: 'mpf-8',
    name: 'Vitals',
    ehrField: 'Observation.Vitals',
    value: 'BP 128/82, HR 74, Temp 98.6F, SpO2 98%',
    isDetected: true,
  },
  {
    id: 'mpf-9',
    name: 'Assessment',
    ehrField: 'Encounter.Assessment',
    value: undefined,
    isDetected: false,
  },
  {
    id: 'mpf-10',
    name: 'Plan',
    ehrField: 'Encounter.Plan',
    value: undefined,
    isDetected: false,
  },
]
