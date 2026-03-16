// =============================================================================
// CodeCard — src/components/coding/CodeCard.tsx
// Individual clinical code display with confirm/remove actions.
// =============================================================================

import { useState } from 'react'
import type { ClinicalCode } from '@/types'
import { Button, Badge } from '@/components/ui'
import { RelevanceBadge } from './RelevanceBadge'
import { cn } from '@/lib/utils'
import { Check, X, ChevronDown, ChevronUp, DollarSign, Pencil } from 'lucide-react'

interface CodeCardProps {
  code: ClinicalCode
  onConfirm: () => void
  onUnconfirm: () => void
  onRemove: () => void
  onEdit: () => void
}

const codeSetStyles: Record<string, { bg: string; text: string; label: string }> = {
  'icd-10': {
    bg: 'bg-primary-50 border-primary-200',
    text: 'text-primary-700',
    label: 'ICD-10',
  },
  cpt: {
    bg: 'bg-success-50 border-success-200',
    text: 'text-success-700',
    label: 'CPT',
  },
  snomed: {
    bg: 'bg-accent-50 border-accent-200',
    text: 'text-accent-700',
    label: 'SNOMED',
  },
  hcpcs: {
    bg: 'bg-warning-50 border-warning-200',
    text: 'text-warning-700',
    label: 'HCPCS',
  },
}

export function CodeCard({ code, onConfirm, onUnconfirm, onRemove, onEdit }: CodeCardProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  const style = codeSetStyles[code.codeSet] ?? codeSetStyles['icd-10']
  const confidencePercent = Math.round(code.confidence * 100)

  return (
    <div
      className={cn(
        'rounded-lg border bg-surface p-3 transition-all duration-200',
        code.isConfirmed
          ? 'border-success-300 bg-success-50/30'
          : 'border-border hover:border-border-light',
      )}
    >
      {/* ── Top row: badge, code, actions ─────────────────────────── */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 flex-wrap min-w-0">
          {/* Code set badge */}
          <Badge
            variant="outline"
            className={cn('text-[10px] px-1.5 py-0 border', style.bg, style.text)}
          >
            {style.label}
          </Badge>

          {/* Code number */}
          <span className="font-mono text-sm font-bold text-text-primary">
            {code.code}
          </span>

          {/* Relevance */}
          <RelevanceBadge relevance={code.relevance} />

          {/* Billable indicator */}
          {code.isBillable && (
            <span className="inline-flex items-center text-success-500" title="Billable">
              <DollarSign className="h-3.5 w-3.5" />
            </span>
          )}
        </div>

        {/* ── Action buttons ──────────────────────────────────────── */}
        <div className="flex items-center gap-1 shrink-0">
          <Button
            variant={code.isConfirmed ? 'success' : 'outline'}
            size="icon-sm"
            onClick={code.isConfirmed ? onUnconfirm : onConfirm}
            title={code.isConfirmed ? 'Unconfirm code' : 'Confirm code'}
            className="h-7 w-7"
          >
            <Check className={cn('h-3.5 w-3.5', code.isConfirmed && 'text-white')} />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onEdit}
            title="Edit code"
            className="h-7 w-7 text-text-tertiary hover:text-primary-500"
          >
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onRemove}
            title="Remove code"
            className="h-7 w-7 text-text-tertiary hover:text-danger-500"
          >
            <X className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* ── Description ──────────────────────────────────────────── */}
      <p className="mt-1.5 text-sm text-text-secondary leading-snug">
        {code.description}
      </p>

      {/* ── Confidence ───────────────────────────────────────────── */}
      <div className="mt-2 flex items-center gap-3">
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] text-text-tertiary whitespace-nowrap">Confidence</span>
          <div className="relative h-1.5 w-[80px] overflow-hidden rounded-full bg-surface-tertiary">
            <div
              className={cn(
                'h-full rounded-full transition-all duration-300',
                confidencePercent >= 85
                  ? 'bg-success-500'
                  : confidencePercent >= 70
                    ? 'bg-warning-500'
                    : 'bg-danger-500',
              )}
              style={{ width: `${confidencePercent}%` }}
            />
          </div>
          <span
            className={cn(
              'text-[11px] font-semibold tabular-nums',
              confidencePercent >= 85
                ? 'text-success-600'
                : confidencePercent >= 70
                  ? 'text-warning-600'
                  : 'text-danger-600',
            )}
          >
            {confidencePercent}%
          </span>
        </div>

        {/* Expand/collapse evidence */}
        {code.supportingEvidence && (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="inline-flex items-center gap-0.5 text-[11px] text-primary-600 hover:text-primary-700 transition-colors"
          >
            {isExpanded ? 'Hide' : 'Show'} evidence
            {isExpanded ? (
              <ChevronUp className="h-3 w-3" />
            ) : (
              <ChevronDown className="h-3 w-3" />
            )}
          </button>
        )}
      </div>

      {/* ── Supporting evidence (collapsible) ─────────────────────── */}
      {isExpanded && code.supportingEvidence && (
        <div className="mt-2 rounded-md bg-surface-secondary p-2.5 text-xs text-text-secondary leading-relaxed border border-border-light">
          {code.supportingEvidence}
        </div>
      )}
    </div>
  )
}
