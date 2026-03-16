// =============================================================================
// EditCodeDialog — src/components/coding/EditCodeDialog.tsx
// Modal dialog for editing clinical code properties (code, description,
// code set, relevance, billable status, confidence, and evidence).
// =============================================================================

import { useState, useEffect } from 'react'
import type { ClinicalCode, CodeSet, RelevanceLevel } from '@/types'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
  Input,
  Textarea,
  Select,
  Checkbox,
  Label,
  Slider,
  Button,
} from '@/components/ui'

interface EditCodeDialogProps {
  code: ClinicalCode | null
  onClose: () => void
  onSave: (codeId: string, updates: Partial<Omit<ClinicalCode, 'id'>>) => void
}

const codeSetOptions = [
  { value: 'icd-10', label: 'ICD-10' },
  { value: 'cpt', label: 'CPT' },
  { value: 'snomed', label: 'SNOMED' },
  { value: 'hcpcs', label: 'HCPCS' },
]

const relevanceOptions = [
  { value: 'primary', label: 'Primary' },
  { value: 'secondary', label: 'Secondary' },
  { value: 'suggested', label: 'Suggested' },
]

export function EditCodeDialog({ code, onClose, onSave }: EditCodeDialogProps) {
  const [codeValue, setCodeValue] = useState('')
  const [description, setDescription] = useState('')
  const [codeSet, setCodeSet] = useState<CodeSet>('icd-10')
  const [relevance, setRelevance] = useState<RelevanceLevel>('primary')
  const [isBillable, setIsBillable] = useState(true)
  const [confidence, setConfidence] = useState(80)
  const [supportingEvidence, setSupportingEvidence] = useState('')

  // Sync form state when code prop changes
  useEffect(() => {
    if (code) {
      setCodeValue(code.code)
      setDescription(code.description)
      setCodeSet(code.codeSet)
      setRelevance(code.relevance)
      setIsBillable(code.isBillable)
      setConfidence(Math.round(code.confidence * 100))
      setSupportingEvidence(code.supportingEvidence ?? '')
    }
  }, [code])

  const isValid = codeValue.trim() !== '' && description.trim() !== ''

  const handleSave = () => {
    if (!code || !isValid) return

    onSave(code.id, {
      code: codeValue.trim(),
      description: description.trim(),
      codeSet,
      relevance,
      isBillable,
      confidence: confidence / 100,
      supportingEvidence: supportingEvidence.trim() || undefined,
    })
    onClose()
  }

  return (
    <Dialog open={code !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit Code</DialogTitle>
          <DialogClose onClick={onClose} />
        </DialogHeader>

        <div className="space-y-4 pt-2">
          {/* Code number + Code Set */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="edit-code-value">Code</Label>
              <Input
                id="edit-code-value"
                value={codeValue}
                onChange={(e) => setCodeValue(e.target.value)}
                placeholder="e.g., J06.9"
                className="font-mono"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-code-set">Code Set</Label>
              <Select
                id="edit-code-set"
                options={codeSetOptions}
                value={codeSet}
                onChange={(e) => setCodeSet(e.target.value as CodeSet)}
              />
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label htmlFor="edit-description">Description</Label>
            <Textarea
              id="edit-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Code description"
              rows={2}
            />
          </div>

          {/* Relevance + Billable */}
          <div className="grid grid-cols-2 gap-3 items-end">
            <div className="space-y-1.5">
              <Label htmlFor="edit-relevance">Relevance</Label>
              <Select
                id="edit-relevance"
                options={relevanceOptions}
                value={relevance}
                onChange={(e) => setRelevance(e.target.value as RelevanceLevel)}
              />
            </div>
            <div className="flex items-center gap-2 pb-1">
              <Checkbox
                id="edit-billable"
                checked={isBillable}
                onCheckedChange={(checked) => setIsBillable(checked)}
              />
              <Label htmlFor="edit-billable" className="cursor-pointer">
                Billable
              </Label>
            </div>
          </div>

          {/* Confidence slider */}
          <div className="space-y-1.5">
            <Slider
              label="Confidence"
              value={confidence}
              min={0}
              max={100}
              step={1}
              showValue
              onChange={setConfidence}
            />
          </div>

          {/* Supporting Evidence */}
          <div className="space-y-1.5">
            <Label htmlFor="edit-evidence">Supporting Evidence</Label>
            <Textarea
              id="edit-evidence"
              value={supportingEvidence}
              onChange={(e) => setSupportingEvidence(e.target.value)}
              placeholder="Clinical evidence supporting this code..."
              rows={2}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 pt-4 border-t border-border">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={!isValid}>
            Save Changes
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
