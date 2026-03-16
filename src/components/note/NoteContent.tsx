// =============================================================================
// NoteContent — src/components/note/NoteContent.tsx
// Main note display with editable sections, confidence indicators,
// and unverified claim highlighting.
// =============================================================================

import { useState, useCallback } from 'react'
import type { Note, NoteSection, UnverifiedClaim } from '@/types'
import { cn } from '@/lib/utils'
import { ConfidenceIndicator } from './ConfidenceIndicator'
import { Tooltip } from '@/components/ui'
import { AlertTriangle, Link2 } from 'lucide-react'

interface NoteContentProps {
  note: Note
  onSectionUpdate: (sectionId: string, content: string) => void
}

export function NoteContent({ note, onSectionUpdate }: NoteContentProps) {
  return (
    <div className="space-y-6">
      {note.sections.map((section) => (
        <SectionBlock
          key={section.id}
          section={section}
          onUpdate={(content) => onSectionUpdate(section.id, content)}
        />
      ))}
    </div>
  )
}

// ── Section Block ───────────────────────────────────────────────────────────

function SectionBlock({
  section,
  onUpdate,
}: {
  section: NoteSection
  onUpdate: (content: string) => void
}) {
  const [isEditing, setIsEditing] = useState(false)
  const [editValue, setEditValue] = useState(section.content)
  const [showSources, setShowSources] = useState(false)

  const handleBlur = useCallback(() => {
    setIsEditing(false)
    if (editValue !== section.content) {
      onUpdate(editValue)
    }
  }, [editValue, section.content, onUpdate])

  const handleFocus = useCallback(() => {
    setIsEditing(true)
    setEditValue(section.content)
  }, [section.content])

  // Highlight unverified claims in the displayed content
  const renderContent = () => {
    if (isEditing) return null

    if (section.unverifiedClaims.length === 0) {
      return (
        <div className="text-sm text-text-primary leading-relaxed whitespace-pre-wrap">
          {section.content}
        </div>
      )
    }

    return (
      <div className="text-sm text-text-primary leading-relaxed whitespace-pre-wrap">
        <HighlightedContent
          content={section.content}
          claims={section.unverifiedClaims}
        />
      </div>
    )
  }

  return (
    <div
      className={cn(
        'rounded-lg border border-border bg-surface transition-colors',
        isEditing && 'ring-2 ring-primary-200 border-primary-300',
      )}
    >
      {/* Section header */}
      <div className="flex items-center justify-between border-b border-border-light px-4 py-2.5">
        <h3 className="font-heading text-sm font-semibold text-text-primary">
          {section.title}
        </h3>

        <div className="flex items-center gap-2">
          <ConfidenceIndicator
            confidence={section.confidence}
            score={
              // Compute a numeric score from the confidence level
              section.confidence === 'high'
                ? 0.85
                : section.confidence === 'medium'
                  ? 0.55
                  : section.confidence === 'low'
                    ? 0.25
                    : 0.05
            }
            unverifiedCount={section.unverifiedClaims.length}
          />

          {section.sourceSegmentIds.length > 0 && (
            <Tooltip
              content={`${section.sourceSegmentIds.length} source segment${section.sourceSegmentIds.length > 1 ? 's' : ''}`}
              side="top"
            >
              <button
                type="button"
                onClick={() => setShowSources(!showSources)}
                className={cn(
                  'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs transition-colors cursor-pointer',
                  showSources
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-text-tertiary hover:bg-surface-secondary hover:text-text-secondary',
                )}
              >
                <Link2 size={11} />
                <span>{section.sourceSegmentIds.length}</span>
              </button>
            </Tooltip>
          )}
        </div>
      </div>

      {/* Content area */}
      <div className="px-4 py-3">
        {renderContent()}

        {isEditing && (
          <textarea
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onBlur={handleBlur}
            autoFocus
            className="w-full min-h-[120px] text-sm text-text-primary leading-relaxed bg-transparent border-none outline-none resize-y"
          />
        )}

        {!isEditing && (
          <button
            type="button"
            onClick={handleFocus}
            className="mt-2 text-xs text-text-tertiary hover:text-primary-600 transition-colors cursor-pointer"
          >
            Click to edit
          </button>
        )}
      </div>

      {/* Source segments panel */}
      {showSources && section.sourceSegmentIds.length > 0 && (
        <div className="border-t border-border-light px-4 py-2.5 bg-surface-secondary">
          <p className="text-xs font-medium text-text-secondary mb-1.5">
            Source transcript segments
          </p>
          <div className="flex flex-wrap gap-1">
            {section.sourceSegmentIds.map((id) => (
              <span
                key={id}
                className="inline-flex items-center rounded bg-primary-50 px-1.5 py-0.5 text-[10px] font-mono text-primary-600"
              >
                {id}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Unverified claims warning */}
      {section.unverifiedClaims.length > 0 && (
        <div className="border-t border-border-light px-4 py-2.5 bg-warning-50/50">
          <div className="flex items-start gap-2">
            <AlertTriangle size={14} className="text-warning-600 mt-0.5 shrink-0" />
            <div>
              <p className="text-xs font-medium text-warning-700">
                {section.unverifiedClaims.length} unverified claim
                {section.unverifiedClaims.length > 1 ? 's' : ''} — please review
              </p>
              <ul className="mt-1 space-y-1">
                {section.unverifiedClaims.map((claim) => (
                  <li
                    key={claim.id}
                    className="text-xs text-warning-600 flex items-start gap-1.5"
                  >
                    <span className="mt-1.5 h-1 w-1 rounded-full bg-warning-400 shrink-0" />
                    <span>
                      {claim.text.length > 120
                        ? claim.text.slice(0, 120) + '...'
                        : claim.text}
                      <span className="ml-1 text-warning-500">
                        ({claim.reason})
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ── Highlighted Content ─────────────────────────────────────────────────────

/**
 * Renders note content with unverified claims highlighted in warning colours.
 */
function HighlightedContent({
  content,
  claims,
}: {
  content: string
  claims: UnverifiedClaim[]
}) {
  if (claims.length === 0) return <>{content}</>

  // Find claim text positions in the content
  const highlights: { start: number; end: number; claim: UnverifiedClaim }[] = []

  for (const claim of claims) {
    const idx = content.indexOf(claim.text)
    if (idx !== -1) {
      highlights.push({ start: idx, end: idx + claim.text.length, claim })
    }
  }

  // Sort by position
  highlights.sort((a, b) => a.start - b.start)

  if (highlights.length === 0) return <>{content}</>

  // Build segments
  const parts: React.ReactNode[] = []
  let lastIndex = 0

  for (let i = 0; i < highlights.length; i++) {
    const h = highlights[i]

    // Text before highlight
    if (h.start > lastIndex) {
      parts.push(
        <span key={`text-${i}`}>{content.slice(lastIndex, h.start)}</span>,
      )
    }

    // Highlighted claim
    parts.push(
      <Tooltip key={`claim-${i}`} content={h.claim.reason} side="bottom">
        <span className="bg-warning-100 border-b-2 border-warning-400 rounded-sm px-0.5 cursor-help">
          {content.slice(h.start, h.end)}
        </span>
      </Tooltip>,
    )

    lastIndex = h.end
  }

  // Remaining text
  if (lastIndex < content.length) {
    parts.push(<span key="text-end">{content.slice(lastIndex)}</span>)
  }

  return <>{parts}</>
}
