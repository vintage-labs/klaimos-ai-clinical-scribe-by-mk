// =============================================================================
// MagicPaste — src/components/ehr/MagicPaste.tsx
// Smart clipboard for auto-detecting and pasting clinical data into EHR fields.
// =============================================================================

import { useState, useCallback } from 'react'
import type { MagicPasteField } from '@/types'
import { mockMagicPasteFields } from '@/mock/data'
import { Badge, Button } from '@/components/ui'
import {
  Wand2,
  Copy,
  ClipboardPaste,
  CheckCircle2,
  Circle,
} from 'lucide-react'

export function MagicPaste() {
  const [fields] = useState<MagicPasteField[]>(mockMagicPasteFields)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [pasteSuccess, setPasteSuccess] = useState(false)
  const [allCopied, setAllCopied] = useState(false)

  const handleCopyField = useCallback((field: MagicPasteField) => {
    if (!field.value) return
    navigator.clipboard.writeText(field.value).catch(() => {
      // Clipboard API may not be available in all contexts
    })
    setCopiedId(field.id)
    setTimeout(() => setCopiedId(null), 2000)
  }, [])

  const handleCopyAll = useCallback(() => {
    const detectedFields = fields.filter((f) => f.isDetected && f.value)
    const text = detectedFields
      .map((f) => `${f.name}: ${f.value}`)
      .join('\n')
    navigator.clipboard.writeText(text).catch(() => {})
    setAllCopied(true)
    setTimeout(() => setAllCopied(false), 2000)
  }, [fields])

  const handlePasteToEHR = useCallback(() => {
    setPasteSuccess(true)
    setTimeout(() => setPasteSuccess(false), 3000)
  }, [])

  const detectedCount = fields.filter((f) => f.isDetected).length

  return (
    <div className="space-y-4">
      {/* ── Header ──────────────────────────────────────────────────── */}
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-100">
          <Wand2 size={18} className="text-accent-700" />
        </div>
        <div>
          <h3 className="font-heading text-lg font-semibold text-text-primary">
            Magic Paste
          </h3>
          <p className="text-sm text-text-secondary">
            Automatically detect and paste clinical data into your EHR fields.
          </p>
        </div>
      </div>

      {/* ── Detection summary ───────────────────────────────────────── */}
      <div className="flex items-center gap-2 text-sm text-text-secondary">
        <Badge variant="success">{detectedCount} detected</Badge>
        <span>of {fields.length} fields</span>
      </div>

      {/* ── Fields list ─────────────────────────────────────────────── */}
      <div className="space-y-2">
        {fields.map((field) => (
          <div
            key={field.id}
            className="flex items-start gap-3 rounded-lg border border-border bg-surface p-3"
          >
            {/* Detection icon */}
            <div className="mt-0.5">
              {field.isDetected ? (
                <CheckCircle2 size={16} className="text-success-600" />
              ) : (
                <Circle size={16} className="text-text-tertiary" />
              )}
            </div>

            {/* Field info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-text-primary">
                  {field.name}
                </span>
                <Badge variant={field.isDetected ? 'success' : 'secondary'} className="text-[10px]">
                  {field.isDetected ? 'Detected' : 'Not detected'}
                </Badge>
              </div>

              {field.value ? (
                <p className="mt-1 text-sm text-text-secondary truncate">
                  {field.value}
                </p>
              ) : (
                <p className="mt-1 text-sm text-text-tertiary italic">
                  No value detected
                </p>
              )}

              <p className="mt-0.5 text-xs text-text-tertiary">
                EHR Field: {field.ehrField}
              </p>
            </div>

            {/* Copy button */}
            <Button
              size="sm"
              variant="ghost"
              disabled={!field.value}
              onClick={() => handleCopyField(field)}
              className="shrink-0"
            >
              {copiedId === field.id ? (
                <CheckCircle2 size={13} className="text-success-600" />
              ) : (
                <Copy size={13} />
              )}
              {copiedId === field.id ? 'Copied' : 'Copy'}
            </Button>
          </div>
        ))}
      </div>

      {/* ── Bulk actions ────────────────────────────────────────────── */}
      <div className="flex gap-2 pt-2">
        <Button variant="outline" className="flex-1" onClick={handleCopyAll}>
          <Copy size={14} />
          {allCopied ? 'Copied!' : 'Copy All to Clipboard'}
        </Button>
        <Button className="flex-1" onClick={handlePasteToEHR}>
          <ClipboardPaste size={14} />
          Paste to EHR
        </Button>
      </div>

      {/* ── Success toast ───────────────────────────────────────────── */}
      {pasteSuccess && (
        <div className="flex items-center gap-2 rounded-lg bg-success-50 px-4 py-3 text-sm text-success-700 animate-fade-in">
          <CheckCircle2 size={16} />
          All detected fields have been pasted to the EHR successfully.
        </div>
      )}
    </div>
  )
}
