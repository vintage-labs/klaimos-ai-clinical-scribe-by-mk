// =============================================================================
// VoicePicker — src/components/note/VoicePicker.tsx
// Dropdown selector for voice presets with custom slider panel.
// =============================================================================

import { useState, useRef, useEffect, useCallback } from 'react'
import type { VoicePreset, CustomVoiceSettings } from '@/types'
import { cn } from '@/lib/utils'
import { Slider } from '@/components/ui'
import { ChevronDown, Volume2 } from 'lucide-react'

interface VoicePickerProps {
  preset: VoicePreset
  customSettings: CustomVoiceSettings
  onPresetChange: (preset: VoicePreset) => void
  onCustomChange: (settings: CustomVoiceSettings) => void
}

const PRESETS: { value: VoicePreset; label: string; description: string }[] = [
  { value: 'brief', label: 'Brief', description: 'Key findings only, minimal prose' },
  { value: 'goldilocks', label: 'Goldilocks', description: 'Standard clinical note length' },
  { value: 'detailed', label: 'Detailed', description: 'Comprehensive documentation' },
  { value: 'super-detailed', label: 'Super Detailed', description: 'Exhaustive, all findings included' },
  { value: 'custom', label: 'Custom', description: 'Fine-tune with sliders' },
]

export function VoicePicker({
  preset,
  customSettings,
  onPresetChange,
  onCustomChange,
}: VoicePickerProps) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const [dropdownPos, setDropdownPos] = useState({ top: 0, left: 0 })

  const selectedPreset = PRESETS.find((p) => p.value === preset)

  const updatePosition = useCallback(() => {
    if (triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect()
      setDropdownPos({
        top: rect.bottom + 4,
        left: rect.left,
      })
    }
  }, [])

  // Close on click outside
  useEffect(() => {
    if (!open) return
    updatePosition()
    const handler = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [open, updatePosition])

  const handleSliderChange = (key: keyof CustomVoiceSettings, value: number) => {
    onCustomChange({ ...customSettings, [key]: value })
  }

  return (
    <div ref={containerRef} className="relative">
      {/* Trigger */}
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(!open)}
        className={cn(
          'flex items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-surface-secondary cursor-pointer',
        )}
      >
        <Volume2 size={13} className="text-text-tertiary" />
        <span>{selectedPreset?.label ?? 'Voice'}</span>
        <ChevronDown
          size={12}
          className={cn(
            'text-text-tertiary transition-transform',
            open && 'rotate-180',
          )}
        />
      </button>

      {/* Dropdown */}
      {open && (
        <div
          className="fixed z-50 w-72 rounded-lg border border-border bg-surface shadow-lg animate-fade-in"
          style={{ top: dropdownPos.top, left: dropdownPos.left }}>
          <div className="p-1">
            {PRESETS.map((p) => (
              <button
                key={p.value}
                type="button"
                onClick={() => {
                  onPresetChange(p.value)
                  if (p.value !== 'custom') setOpen(false)
                }}
                className={cn(
                  'flex w-full flex-col items-start rounded-md px-3 py-2 text-left transition-colors cursor-pointer',
                  preset === p.value
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-text-primary hover:bg-surface-secondary',
                )}
              >
                <span className="text-sm font-medium">{p.label}</span>
                <span
                  className={cn(
                    'text-xs',
                    preset === p.value
                      ? 'text-primary-500'
                      : 'text-text-tertiary',
                  )}
                >
                  {p.description}
                </span>
              </button>
            ))}
          </div>

          {/* Custom sliders */}
          {preset === 'custom' && (
            <div className="border-t border-border p-3 space-y-3">
              <Slider
                label="Formality"
                value={customSettings.formality}
                onChange={(v) => handleSliderChange('formality', v)}
              />
              <Slider
                label="Verbosity"
                value={customSettings.verbosity}
                onChange={(v) => handleSliderChange('verbosity', v)}
              />
              <Slider
                label="Clinical Detail"
                value={customSettings.clinicalDetail}
                onChange={(v) => handleSliderChange('clinicalDetail', v)}
              />
              <Slider
                label="Patient Friendly"
                value={customSettings.patientFriendly}
                onChange={(v) => handleSliderChange('patientFriendly', v)}
              />
            </div>
          )}
        </div>
      )}
    </div>
  )
}
