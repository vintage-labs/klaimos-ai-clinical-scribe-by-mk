import * as React from 'react'
import { cn } from '@/lib/utils'
import { Check } from 'lucide-react'

interface CheckboxProps {
  checked?: boolean
  onCheckedChange?: (checked: boolean) => void
  disabled?: boolean
  id?: string
  className?: string
}

function Checkbox({ checked = false, onCheckedChange, disabled, id, className }: CheckboxProps) {
  return (
    <button
      role="checkbox"
      aria-checked={checked}
      id={id}
      disabled={disabled}
      onClick={() => onCheckedChange?.(!checked)}
      className={cn(
        'peer h-4 w-4 shrink-0 rounded-sm border border-border shadow-sm transition-colors cursor-pointer',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2',
        'disabled:cursor-not-allowed disabled:opacity-50',
        checked && 'border-primary-600 bg-primary-600 text-white',
        className
      )}
    >
      {checked && <Check className="h-3 w-3 mx-auto" strokeWidth={3} />}
    </button>
  )
}

export { Checkbox }
