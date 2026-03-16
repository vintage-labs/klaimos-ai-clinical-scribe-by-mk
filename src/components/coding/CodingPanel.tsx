// =============================================================================
// CodingPanel — src/components/coding/CodingPanel.tsx
// Main clinical coding panel: generates codes, filters, confirms, and searches.
// =============================================================================

import { useState, useCallback } from 'react'
import type { ClinicalCode } from '@/types'
import { useCodingStore } from '@/stores/coding.store'
import { useNoteStore } from '@/stores/note.store'
import { Button, Select, Input, ScrollArea, Skeleton, Slider } from '@/components/ui'
import { CodeCard } from './CodeCard'
import { CodeProgress } from './CodeProgress'
import { CodeSearch } from './CodeSearch'
import { EditCodeDialog } from './EditCodeDialog'
import { cn } from '@/lib/utils'
import { Sparkles, Search, FileCode2 } from 'lucide-react'

interface CodingPanelProps {
  sessionId: string
}

const codeSetOptions = [
  { value: 'all', label: 'All Code Sets' },
  { value: 'icd-10', label: 'ICD-10' },
  { value: 'cpt', label: 'CPT' },
  { value: 'snomed', label: 'SNOMED' },
]

export function CodingPanel({ sessionId }: CodingPanelProps) {
  const suggestedCodes = useCodingStore((s) => s.suggestedCodes)
  const isLoading = useCodingStore((s) => s.isLoading)
  const searchQuery = useCodingStore((s) => s.searchQuery)
  const codeSetFilter = useCodingStore((s) => s.codeSetFilter)
  const filteredCodes = useCodingStore((s) => s.filteredCodes)
  const confirmationProgress = useCodingStore((s) => s.confirmationProgress)
  const generateCodes = useCodingStore((s) => s.generateCodes)
  const confirmCode = useCodingStore((s) => s.confirmCode)
  const unconfirmCode = useCodingStore((s) => s.unconfirmCode)
  const removeCode = useCodingStore((s) => s.removeCode)
  const addCode = useCodingStore((s) => s.addCode)
  const updateCode = useCodingStore((s) => s.updateCode)
  const setSearchQuery = useCodingStore((s) => s.setSearchQuery)
  const setCodeSetFilter = useCodingStore((s) => s.setCodeSetFilter)
  const confidenceThreshold = useCodingStore((s) => s.confidenceThreshold)
  const setConfidenceThreshold = useCodingStore((s) => s.setConfidenceThreshold)

  const currentNote = useNoteStore((s) => s.currentNote)

  const [editingCode, setEditingCode] = useState<ClinicalCode | null>(null)

  const handleGenerate = useCallback(async () => {
    await generateCodes(sessionId)
  }, [generateCodes, sessionId])

  const codes = filteredCodes()
  const progress = confirmationProgress()
  const confirmedCount = suggestedCodes.filter((c) => c.isConfirmed).length
  const hasCodes = suggestedCodes.length > 0

  // ── Loading state ─────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary-500 animate-pulse" />
          <h3 className="font-heading text-lg font-semibold">Generating Codes...</h3>
        </div>
        <p className="text-sm text-text-secondary">
          Analyzing clinical note to suggest relevant ICD-10, CPT, and SNOMED codes.
        </p>
        <div className="space-y-3 mt-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-lg" />
          ))}
        </div>
      </div>
    )
  }

  // ── Empty state: no codes yet ─────────────────────────────────────────────
  if (!hasCodes) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <FileCode2 className="h-12 w-12 text-text-tertiary mb-4" />
        <h3 className="font-heading text-lg font-semibold mb-2">Clinical Coding</h3>
        <p className="text-sm text-text-secondary max-w-sm mb-5">
          {currentNote
            ? 'Generate AI-suggested ICD-10, CPT, and SNOMED codes based on the clinical note.'
            : 'ICD-10, CPT, and SNOMED codes will be available after a clinical note is generated.'}
        </p>
        {currentNote && (
          <Button onClick={handleGenerate} className="gap-2">
            <Sparkles className="h-4 w-4" />
            Generate Codes
          </Button>
        )}
      </div>
    )
  }

  // ── Codes view ────────────────────────────────────────────────────────────
  return (
    <>
      <div className="flex flex-col gap-4 h-full">
        {/* ── Header ─────────────────────────────────────────────────────── */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileCode2 className="h-5 w-5 text-primary-600" />
            <h3 className="font-heading text-lg font-semibold">Clinical Codes</h3>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleGenerate}
            className="gap-1.5 text-xs"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Regenerate
          </Button>
        </div>

        {/* ── Progress bar ───────────────────────────────────────────────── */}
        <CodeProgress confirmed={confirmedCount} total={suggestedCodes.length} />

        {/* ── Filters row ────────────────────────────────────────────────── */}
        <div className="flex items-center gap-2">
          <div className="w-36">
            <Select
              options={codeSetOptions}
              value={codeSetFilter}
              onChange={(e) =>
                setCodeSetFilter(e.target.value as typeof codeSetFilter)
              }
              className="h-8 text-xs"
            />
          </div>
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-tertiary" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter codes..."
              className="pl-8 h-8 text-xs"
            />
          </div>
        </div>

        {/* ── Confidence threshold ───────────────────────────────────────── */}
        <Slider
          label="Min confidence"
          value={Math.round(confidenceThreshold * 100)}
          min={0}
          max={100}
          step={5}
          showValue
          onChange={(v) => setConfidenceThreshold(v / 100)}
        />

        {/* ── Add code search ────────────────────────────────────────────── */}
        <CodeSearch onAddCode={addCode} />

        {/* ── Code cards list ────────────────────────────────────────────── */}
        <ScrollArea className="flex-1 -mx-1 px-1">
          <div className="space-y-2 pb-2">
            {codes.length === 0 ? (
              <div className="py-6 text-center text-sm text-text-tertiary">
                No codes match the current filter.
              </div>
            ) : (
              codes.map((code) => (
                <CodeCard
                  key={code.id}
                  code={code}
                  onConfirm={() => confirmCode(code.id)}
                  onUnconfirm={() => unconfirmCode(code.id)}
                  onRemove={() => removeCode(code.id)}
                  onEdit={() => setEditingCode(code)}
                />
              ))
            )}
          </div>
        </ScrollArea>

        {/* ── Summary footer ─────────────────────────────────────────────── */}
        <div
          className={cn(
            'border-t border-border pt-3 flex items-center justify-between text-sm',
          )}
        >
          <span className="text-text-secondary">
            <span className="font-semibold text-text-primary">{confirmedCount}</span>
            {' '}of{' '}
            <span className="font-semibold text-text-primary">{suggestedCodes.length}</span>
            {' '}codes confirmed
          </span>
          <span
            className={cn(
              'font-semibold tabular-nums',
              progress === 100
                ? 'text-success-600'
                : progress >= 50
                  ? 'text-warning-600'
                  : 'text-text-tertiary',
            )}
          >
            {progress}%
          </span>
        </div>
      </div>

      {/* ── Edit Code Dialog ───────────────────────────────────────────── */}
      <EditCodeDialog
        code={editingCode}
        onClose={() => setEditingCode(null)}
        onSave={(codeId, updates) => updateCode(codeId, updates)}
      />
    </>
  )
}
