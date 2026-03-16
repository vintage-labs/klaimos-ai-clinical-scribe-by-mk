// =============================================================================
// TemplatePreview — src/components/template/TemplatePreview.tsx
// Preview dialog showing a template's full content with syntax highlighting.
// =============================================================================

import type { Template, TemplateComponent } from '@/types'
import { cn } from '@/lib/utils'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
  Button,
  Badge,
  ScrollArea,
} from '@/components/ui'

// ── Helpers ────────────────────────────────────────────────────────────────

function HighlightedComponent({ component }: { component: TemplateComponent }) {
  switch (component.type) {
    case 'placeholder':
      return (
        <span className="inline-flex items-center rounded-md bg-blue-50 px-1.5 py-0.5 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-200">
          [{component.content}]
        </span>
      )
    case 'instruction':
      return (
        <span className="inline text-purple-600 italic text-xs">
          ({component.content})
        </span>
      )
    case 'verbatim':
      return (
        <span className="inline rounded bg-emerald-50 px-1 py-0.5 text-xs text-emerald-700 ring-1 ring-inset ring-emerald-200">
          &ldquo;{component.content}&rdquo;
        </span>
      )
    case 'text':
    default:
      return <span className="text-sm text-text-primary whitespace-pre-wrap">{component.content}</span>
  }
}

// ── Props ──────────────────────────────────────────────────────────────────

interface TemplatePreviewProps {
  template: Template | null
  open: boolean
  onClose: () => void
  onUse: (template: Template) => void
  onEdit?: (template: Template) => void
}

// ── Component ─────────────────────────────────────────────────────────────

export function TemplatePreview({
  template,
  open,
  onClose,
  onUse,
  onEdit,
}: TemplatePreviewProps) {
  if (!template) return null

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col">
        <DialogClose onClick={onClose} />
        <DialogHeader>
          <DialogTitle>{template.name}</DialogTitle>
          <div className="flex items-center gap-2 mt-1">
            <Badge variant="secondary" className="text-[10px]">
              {template.category}
            </Badge>
            <span className="text-xs text-text-tertiary">
              {template.sections.length} sections
            </span>
            <span className="text-xs text-text-tertiary">
              &middot; {template.usageCount} uses
            </span>
          </div>
          <p className="text-sm text-text-secondary mt-1">
            {template.description}
          </p>
        </DialogHeader>

        {/* Legend */}
        <div className="flex flex-wrap gap-3 py-2 border-y border-border text-[10px]">
          <span className="flex items-center gap-1">
            <span className="inline-block w-2.5 h-2.5 rounded bg-blue-100 ring-1 ring-blue-300" />
            [Placeholder]
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block w-2.5 h-2.5 rounded bg-purple-100 ring-1 ring-purple-300" />
            (AI Instruction)
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block w-2.5 h-2.5 rounded bg-emerald-100 ring-1 ring-emerald-300" />
            &ldquo;Verbatim&rdquo;
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block w-2.5 h-2.5 rounded bg-gray-100 ring-1 ring-gray-300" />
            Plain text
          </span>
        </div>

        {/* Sections */}
        <ScrollArea className="flex-1 -mx-6 px-6 overflow-y-auto" maxHeight="50vh">
          <div className="space-y-5 py-2">
            {template.sections.map((section) => (
              <div key={section.id}>
                <h4 className="font-heading text-sm font-semibold text-text-primary mb-2 border-b border-border pb-1">
                  {section.name}
                </h4>
                <div className="leading-relaxed">
                  {section.components.map((component, idx) => (
                    <HighlightedComponent key={idx} component={component} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>

        {/* Actions */}
        <div className="flex justify-end gap-2 pt-3 border-t border-border">
          {onEdit && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                onClose()
                onEdit(template)
              }}
            >
              Edit
            </Button>
          )}
          <Button
            size="sm"
            onClick={() => {
              onClose()
              onUse(template)
            }}
          >
            Use Template
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
