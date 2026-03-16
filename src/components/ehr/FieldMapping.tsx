// =============================================================================
// FieldMapping — src/components/ehr/FieldMapping.tsx
// Field mapping configuration dialog for EHR connections.
// =============================================================================

import { useState, useCallback } from 'react'
import type { EHRFieldMapping } from '@/types'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogClose,
  Button,
  Input,
  Select,
  Switch,
} from '@/components/ui'
import { Plus, Trash2 } from 'lucide-react'

const LOCAL_FIELD_OPTIONS = [
  { value: 'patientName', label: 'Patient Name' },
  { value: 'dateOfBirth', label: 'Date of Birth' },
  { value: 'mrn', label: 'MRN' },
  { value: 'diagnoses', label: 'Diagnoses' },
  { value: 'medications', label: 'Medications' },
  { value: 'allergies', label: 'Allergies' },
  { value: 'notes', label: 'Notes' },
  { value: 'vitals', label: 'Vitals' },
  { value: 'chiefComplaint', label: 'Chief Complaint' },
  { value: 'assessment', label: 'Assessment' },
  { value: 'plan', label: 'Plan' },
]

interface FieldMappingProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  mappings: EHRFieldMapping[]
  onSave: (mappings: EHRFieldMapping[]) => void
  systemName: string
}

export function FieldMapping({
  open,
  onOpenChange,
  mappings,
  onSave,
  systemName,
}: FieldMappingProps) {
  const [localMappings, setLocalMappings] = useState<EHRFieldMapping[]>(mappings)

  const handleAddRow = useCallback(() => {
    setLocalMappings((prev) => [
      ...prev,
      { ehrField: '', localField: 'patientName', isRequired: false },
    ])
  }, [])

  const handleRemoveRow = useCallback((index: number) => {
    setLocalMappings((prev) => prev.filter((_, i) => i !== index))
  }, [])

  const handleEhrFieldChange = useCallback((index: number, value: string) => {
    setLocalMappings((prev) =>
      prev.map((m, i) => (i === index ? { ...m, ehrField: value } : m))
    )
  }, [])

  const handleLocalFieldChange = useCallback((index: number, value: string) => {
    setLocalMappings((prev) =>
      prev.map((m, i) => (i === index ? { ...m, localField: value } : m))
    )
  }, [])

  const handleRequiredToggle = useCallback((index: number, checked: boolean) => {
    setLocalMappings((prev) =>
      prev.map((m, i) => (i === index ? { ...m, isRequired: checked } : m))
    )
  }, [])

  const handleSave = useCallback(() => {
    onSave(localMappings)
    onOpenChange(false)
  }, [localMappings, onSave, onOpenChange])

  const handleCancel = useCallback(() => {
    setLocalMappings(mappings)
    onOpenChange(false)
  }, [mappings, onOpenChange])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogClose onClick={handleCancel} />
        <DialogHeader>
          <DialogTitle>Field Mappings — {systemName}</DialogTitle>
          <DialogDescription>
            Configure how fields in {systemName} map to local HeidiTJ fields.
          </DialogDescription>
        </DialogHeader>

        {/* ── Mapping table ──────────────────────────────────────────── */}
        <div className="mt-4 space-y-2">
          {/* Header */}
          <div className="grid grid-cols-[1fr_1fr_60px_40px] gap-2 text-xs font-medium text-text-secondary px-1">
            <span>EHR Field</span>
            <span>Local Field</span>
            <span className="text-center">Req.</span>
            <span />
          </div>

          {/* Rows */}
          {localMappings.map((mapping, index) => (
            <div
              key={index}
              className="grid grid-cols-[1fr_1fr_60px_40px] gap-2 items-center"
            >
              <Input
                value={mapping.ehrField}
                onChange={(e) => handleEhrFieldChange(index, e.target.value)}
                placeholder="EHR field name"
              />
              <Select
                value={mapping.localField}
                onChange={(e) => handleLocalFieldChange(index, e.target.value)}
                options={LOCAL_FIELD_OPTIONS}
              />
              <div className="flex justify-center">
                <Switch
                  checked={mapping.isRequired}
                  onCheckedChange={(checked) => handleRequiredToggle(index, checked)}
                />
              </div>
              <button
                onClick={() => handleRemoveRow(index)}
                className="flex items-center justify-center rounded-md p-1.5 text-text-tertiary hover:text-danger-500 hover:bg-danger-50 transition-colors cursor-pointer"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>

        {/* ── Add row ────────────────────────────────────────────────── */}
        <Button variant="outline" size="sm" onClick={handleAddRow} className="mt-2">
          <Plus size={13} />
          Add Mapping
        </Button>

        {/* ── Actions ────────────────────────────────────────────────── */}
        <div className="flex justify-end gap-2 mt-6 pt-4 border-t border-border">
          <Button variant="outline" onClick={handleCancel}>
            Cancel
          </Button>
          <Button onClick={handleSave}>Save Mappings</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
