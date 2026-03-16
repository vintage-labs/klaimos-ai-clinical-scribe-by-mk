// =============================================================================
// ConsentCheckbox — src/components/session/ConsentCheckbox.tsx
// Recording consent requirement. Must be checked before a session can begin.
// =============================================================================

import { Checkbox, Label, Tooltip } from '@/components/ui'
import { Info } from 'lucide-react'

interface ConsentCheckboxProps {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}

export function ConsentCheckbox({ checked, onCheckedChange }: ConsentCheckboxProps) {
  return (
    <div className="flex items-center gap-2">
      <Checkbox
        id="consent"
        checked={checked}
        onCheckedChange={onCheckedChange}
      />
      <Label
        htmlFor="consent"
        className="text-xs leading-snug text-text-secondary cursor-pointer select-none"
      >
        Consent given
      </Label>
      <Tooltip
        content="Recording consent is required by healthcare regulations. All participants must be notified before recording begins."
        side="top"
      >
        <Info size={12} className="shrink-0 text-text-tertiary/60 hover:text-primary-500 transition-colors cursor-help" />
      </Tooltip>
    </div>
  )
}
