// =============================================================================
// NoteToolbar — src/components/note/NoteToolbar.tsx
// Toolbar above the note content with formatting, voice/quality selection,
// export, and regeneration controls.
// =============================================================================

import type { VoicePreset, CustomVoiceSettings, ScribeQuality, ExportFormat } from '@/types'
import { cn } from '@/lib/utils'
import { Button, Separator } from '@/components/ui'
import { VoicePicker } from './VoicePicker'
import { ExportMenu } from './ExportMenu'
import { useTextToSpeech } from '@/hooks/useTextToSpeech'
import { useNoteStore } from '@/stores/note.store'
import { featureFlags } from '@/config/feature-flags'
import {
  Bold,
  Italic,
  Underline,
  RefreshCw,
  Sparkles,
  Zap,
  Crown,
  Volume2,
  Square,
  Loader2,
} from 'lucide-react'

interface NoteToolbarProps {
  voicePreset: VoicePreset
  customVoice: CustomVoiceSettings
  quality: ScribeQuality
  onVoiceChange: (preset: VoicePreset) => void
  onCustomVoiceChange: (settings: CustomVoiceSettings) => void
  onQualityChange: (quality: ScribeQuality) => void
  onExport: (format: ExportFormat) => void
  onRegenerate: () => void
  isGenerating?: boolean
  exportMessage?: string | null
}

const QUALITY_OPTIONS: {
  value: ScribeQuality
  label: string
  icon: typeof Sparkles
}[] = [
  { value: 'free', label: 'Free', icon: Sparkles },
  { value: 'fast', label: 'Fast', icon: Zap },
  { value: 'best', label: 'Best', icon: Crown },
]

export function NoteToolbar({
  voicePreset,
  customVoice,
  quality,
  onVoiceChange,
  onCustomVoiceChange,
  onQualityChange,
  onExport,
  onRegenerate,
  isGenerating = false,
  exportMessage,
}: NoteToolbarProps) {
  return (
    <div className="flex items-center gap-2 flex-wrap overflow-visible relative z-10">
      {/* ── Formatting buttons (visual only for now) ─────────────────────── */}
      <div className="flex items-center gap-0.5">
        <ToolbarButton icon={Bold} label="Bold" />
        <ToolbarButton icon={Italic} label="Italic" />
        <ToolbarButton icon={Underline} label="Underline" />
      </div>

      <Separator orientation="vertical" className="h-6" />

      {/* ── Voice picker ──────────────────────────────────────────────────── */}
      <VoicePicker
        preset={voicePreset}
        customSettings={customVoice}
        onPresetChange={onVoiceChange}
        onCustomChange={onCustomVoiceChange}
      />

      {/* ── Quality selector ──────────────────────────────────────────────── */}
      <div className="flex items-center rounded-md border border-border bg-surface">
        {QUALITY_OPTIONS.map(({ value, label, icon: Icon }) => (
          <button
            key={value}
            type="button"
            onClick={() => onQualityChange(value)}
            className={cn(
              'flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer first:rounded-l-md last:rounded-r-md',
              quality === value
                ? 'bg-primary-50 text-primary-700'
                : 'text-text-tertiary hover:bg-surface-secondary hover:text-text-secondary',
            )}
          >
            <Icon size={12} />
            <span>{label}</span>
          </button>
        ))}
      </div>

      <div className="flex-1" />

      {/* ── Export toast ──────────────────────────────────────────────────── */}
      {exportMessage && (
        <span className="text-xs font-medium text-success-600 animate-fade-in">
          {exportMessage}
        </span>
      )}

      {/* ── Export menu ──────────────────────────────────────────────────── */}
      <ExportMenu onExport={onExport} />

      {/* ── Read Aloud button ──────────────────────────────────────────── */}
      {featureFlags.textToSpeech && <ReadAloudButton />}

      {/* ── Regenerate button ────────────────────────────────────────────── */}
      <Button
        variant="outline"
        size="sm"
        onClick={onRegenerate}
        disabled={isGenerating}
        className="gap-1.5"
      >
        <RefreshCw
          size={13}
          className={cn(isGenerating && 'animate-spin')}
        />
        {isGenerating ? 'Generating...' : 'Regenerate'}
      </Button>
    </div>
  )
}

// ── Read Aloud button ───────────────────────────────────────────────────────

function ReadAloudButton() {
  const { state, speak, stop } = useTextToSpeech()
  const currentNote = useNoteStore((s) => s.currentNote)

  const handleClick = () => {
    if (state === 'playing') {
      stop()
      return
    }
    if (!currentNote) return
    const text = currentNote.sections.map((s) => `${s.title}. ${s.content}`).join('\n\n')
    speak(text)
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleClick}
      className="gap-1.5"
    >
      {state === 'loading' ? (
        <Loader2 size={13} className="animate-spin" />
      ) : state === 'playing' ? (
        <Square size={13} />
      ) : (
        <Volume2 size={13} />
      )}
      {state === 'loading' ? 'Loading...' : state === 'playing' ? 'Stop' : 'Read Aloud'}
    </Button>
  )
}

// ── Internal toolbar button ─────────────────────────────────────────────────

function ToolbarButton({
  icon: Icon,
  label,
  active = false,
}: {
  icon: typeof Bold
  label: string
  active?: boolean
}) {
  return (
    <button
      type="button"
      title={label}
      className={cn(
        'inline-flex items-center justify-center h-8 w-8 rounded-md text-text-tertiary transition-colors cursor-pointer',
        active
          ? 'bg-primary-50 text-primary-700'
          : 'hover:bg-surface-secondary hover:text-text-secondary',
      )}
    >
      <Icon size={14} />
    </button>
  )
}
