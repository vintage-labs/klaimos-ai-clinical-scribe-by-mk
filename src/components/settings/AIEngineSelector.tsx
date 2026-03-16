// =============================================================================
// AIEngineSelector — src/components/settings/AIEngineSelector.tsx
// AI engine selection: GPT-4, Claude, Gemini with radio-style cards.
// =============================================================================

import { useState, useCallback } from 'react'
import type { AIEngine } from '@/types'
import { Button, Badge } from '@/components/ui'
import { cn } from '@/lib/utils'
import { Brain, Sparkles, Zap, CheckCircle2, Save } from 'lucide-react'

interface EngineOption {
  id: AIEngine
  name: string
  icon: React.ReactNode
  description: string
  strengths: string[]
  color: string
}

const ENGINE_OPTIONS: EngineOption[] = [
  {
    id: 'gpt-4',
    name: 'GPT-4',
    icon: <Zap size={24} />,
    description:
      'OpenAI\'s flagship model with strong general reasoning and broad clinical knowledge coverage.',
    strengths: [
      'Broad medical knowledge',
      'Strong reasoning',
      'Excellent summarisation',
    ],
    color: 'border-emerald-400 bg-emerald-50',
  },
  {
    id: 'claude',
    name: 'Claude',
    icon: <Brain size={24} />,
    description:
      'Anthropic\'s model excelling at nuanced clinical language, long document analysis, and safety-conscious outputs.',
    strengths: [
      'Nuanced clinical language',
      'Long-form analysis',
      'Safety-first outputs',
    ],
    color: 'border-orange-400 bg-orange-50',
  },
  {
    id: 'gemini',
    name: 'Gemini',
    icon: <Sparkles size={24} />,
    description:
      'Google\'s multimodal model with strong integration capabilities and fast inference for real-time scribe scenarios.',
    strengths: [
      'Multimodal support',
      'Fast inference',
      'Integration-friendly',
    ],
    color: 'border-blue-400 bg-blue-50',
  },
]

export function AIEngineSelector() {
  const [selectedEngine, setSelectedEngine] = useState<AIEngine>('claude')
  const [saved, setSaved] = useState(false)

  const handleSelect = useCallback((engine: AIEngine) => {
    setSelectedEngine(engine)
    setSaved(false)
  }, [])

  const handleSave = useCallback(() => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-heading text-lg font-semibold text-text-primary">
          AI Engine
        </h3>
        <p className="text-sm text-text-secondary">
          Choose the AI model that powers note generation, coding suggestions,
          and clinical decision support.
        </p>
      </div>

      {/* ── Engine cards ─────────────────────────────────────────────── */}
      <div className="grid gap-4 sm:grid-cols-3">
        {ENGINE_OPTIONS.map((engine) => {
          const isSelected = selectedEngine === engine.id
          return (
            <button
              key={engine.id}
              onClick={() => handleSelect(engine.id)}
              className={cn(
                'relative flex flex-col items-start gap-3 rounded-lg border-2 p-4 text-left transition-all cursor-pointer',
                isSelected
                  ? `${engine.color} ring-2 ring-primary-500 ring-offset-1`
                  : 'border-border bg-surface hover:border-primary-200 hover:bg-surface-secondary'
              )}
            >
              {/* Selected indicator */}
              {isSelected && (
                <div className="absolute right-3 top-3">
                  <CheckCircle2 size={18} className="text-primary-600" />
                </div>
              )}

              {/* Icon */}
              <div
                className={cn(
                  'flex h-10 w-10 items-center justify-center rounded-lg',
                  isSelected ? 'bg-white/80' : 'bg-surface-secondary'
                )}
              >
                {engine.icon}
              </div>

              {/* Name */}
              <div className="flex items-center gap-2">
                <span className="font-heading text-base font-semibold text-text-primary">
                  {engine.name}
                </span>
                {isSelected && (
                  <Badge variant="default" className="text-[10px]">
                    Selected
                  </Badge>
                )}
              </div>

              {/* Description */}
              <p className="text-xs text-text-secondary leading-relaxed">
                {engine.description}
              </p>

              {/* Strengths */}
              <ul className="space-y-1 mt-auto">
                {engine.strengths.map((s) => (
                  <li key={s} className="flex items-center gap-1.5 text-xs text-text-secondary">
                    <div className="h-1 w-1 rounded-full bg-primary-400" />
                    {s}
                  </li>
                ))}
              </ul>
            </button>
          )
        })}
      </div>

      {/* ── What changes ─────────────────────────────────────────────── */}
      <div className="rounded-lg border border-border bg-surface-secondary p-4 text-sm text-text-secondary">
        <p className="font-medium text-text-primary mb-1">
          What changes with each engine?
        </p>
        <p>
          The selected AI engine powers all note generation, template
          processing, clinical coding suggestions, and decision support. Each
          engine has different strengths in reasoning style, speed, and clinical
          knowledge depth. Your choice does not affect data privacy or
          security&mdash;all engines process data under the same HIPAA-compliant
          infrastructure.
        </p>
      </div>

      {/* ── Save ─────────────────────────────────────────────────────── */}
      <Button onClick={handleSave}>
        {saved ? (
          <>
            <CheckCircle2 size={14} />
            Saved!
          </>
        ) : (
          <>
            <Save size={14} />
            Save Selection
          </>
        )}
      </Button>
    </div>
  )
}
