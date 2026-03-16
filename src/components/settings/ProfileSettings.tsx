// =============================================================================
// ProfileSettings — src/components/settings/ProfileSettings.tsx
// User profile settings: avatar, name, email, specialty, default template.
// =============================================================================

import { useState, useCallback } from 'react'
import { Button, Input, Select, Label } from '@/components/ui'
import { User, Camera, Save, CheckCircle2 } from 'lucide-react'

const SPECIALTY_OPTIONS = [
  { value: 'general-practice', label: 'General Practice' },
  { value: 'psychiatry', label: 'Psychiatry' },
  { value: 'psychology', label: 'Psychology' },
  { value: 'pediatrics', label: 'Pediatrics' },
  { value: 'internal-medicine', label: 'Internal Medicine' },
  { value: 'surgery', label: 'Surgery' },
  { value: 'dermatology', label: 'Dermatology' },
  { value: 'cardiology', label: 'Cardiology' },
  { value: 'emergency', label: 'Emergency Medicine' },
  { value: 'other', label: 'Other' },
]

const TEMPLATE_OPTIONS = [
  { value: 'template-1', label: 'SOAP Note' },
  { value: 'template-2', label: 'Mental Health Assessment' },
  { value: 'template-3', label: 'Pediatric Well-Child Visit' },
  { value: 'template-4', label: 'Emergency Department Note' },
  { value: 'template-5', label: 'Surgical Consultation' },
]

export function ProfileSettings() {
  const [firstName, setFirstName] = useState('Dr. Sarah')
  const [lastName, setLastName] = useState('Chen')
  const [email, setEmail] = useState('sarah.chen@clinic.io')
  const [specialty, setSpecialty] = useState('general-practice')
  const [defaultTemplate, setDefaultTemplate] = useState('template-1')
  const [saved, setSaved] = useState(false)

  const handleSave = useCallback(() => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-heading text-lg font-semibold text-text-primary">
          Profile Settings
        </h3>
        <p className="text-sm text-text-secondary">
          Manage your personal information and preferences.
        </p>
      </div>

      {/* ── Avatar ────────────────────────────────────────────────────── */}
      <div className="flex items-center gap-4">
        <div className="relative">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary-100">
            <User size={32} className="text-primary-600" />
          </div>
          <button className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full bg-primary-600 text-white shadow-md hover:bg-primary-700 transition-colors cursor-pointer">
            <Camera size={14} />
          </button>
        </div>
        <div>
          <p className="text-sm font-medium text-text-primary">Profile Photo</p>
          <p className="text-xs text-text-secondary">
            Click the camera icon to upload a new photo.
          </p>
        </div>
      </div>

      {/* ── Name fields ───────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="firstName">First Name</Label>
          <Input
            id="firstName"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            placeholder="First name"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="lastName">Last Name</Label>
          <Input
            id="lastName"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            placeholder="Last name"
          />
        </div>
      </div>

      {/* ── Email ─────────────────────────────────────────────────────── */}
      <div className="space-y-1.5">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="your@email.com"
        />
      </div>

      {/* ── Specialty ─────────────────────────────────────────────────── */}
      <div className="space-y-1.5">
        <Label htmlFor="specialty">Specialty</Label>
        <Select
          id="specialty"
          value={specialty}
          onChange={(e) => setSpecialty(e.target.value)}
          options={SPECIALTY_OPTIONS}
        />
      </div>

      {/* ── Default template ──────────────────────────────────────────── */}
      <div className="space-y-1.5">
        <Label htmlFor="defaultTemplate">Default Template</Label>
        <Select
          id="defaultTemplate"
          value={defaultTemplate}
          onChange={(e) => setDefaultTemplate(e.target.value)}
          options={TEMPLATE_OPTIONS}
        />
      </div>

      {/* ── Save ──────────────────────────────────────────────────────── */}
      <Button onClick={handleSave}>
        {saved ? (
          <>
            <CheckCircle2 size={14} />
            Saved!
          </>
        ) : (
          <>
            <Save size={14} />
            Save Profile
          </>
        )}
      </Button>
    </div>
  )
}
