// =============================================================================
// TemplatesPage — src/pages/TemplatesPage.tsx
// Full page for template management with library browsing and CRUD via dialogs.
// =============================================================================

import { useState, useEffect, useCallback } from 'react'
import type { Template } from '@/types'
import { useTemplateStore } from '@/stores/template.store'
import { TemplateLibrary, TemplateEditor } from '@/components/template'
import {
  Button,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
  Skeleton,
} from '@/components/ui'
import { Plus, FileText } from 'lucide-react'

export function TemplatesPage() {
  const { isLoading, loadTemplates, createTemplate, updateTemplate } =
    useTemplateStore()

  const [editorOpen, setEditorOpen] = useState(false)
  const [editingTemplate, setEditingTemplate] = useState<Template | undefined>(
    undefined,
  )

  useEffect(() => {
    loadTemplates()
  }, [loadTemplates])

  const handleCreate = useCallback(() => {
    setEditingTemplate(undefined)
    setEditorOpen(true)
  }, [])

  const handleEdit = useCallback((template: Template) => {
    setEditingTemplate(template)
    setEditorOpen(true)
  }, [])

  const handleSave = useCallback(
    (data: Partial<Template>) => {
      if (editingTemplate) {
        updateTemplate(editingTemplate.id, data)
      } else {
        createTemplate(data)
      }
      setEditorOpen(false)
      setEditingTemplate(undefined)
    },
    [editingTemplate, createTemplate, updateTemplate],
  )

  const handleCancel = useCallback(() => {
    setEditorOpen(false)
    setEditingTemplate(undefined)
  }, [])

  // ── Loading state ─────────────────────────────────────────────────────

  if (isLoading) {
    return (
      <div className="p-6 space-y-4">
        <div className="flex justify-between items-center">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-8 w-36" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-36 rounded-lg" />
          ))}
        </div>
      </div>
    )
  }

  // ── Render ──────────────────────────────────────────────────────────────

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-primary-50 p-2">
            <FileText size={20} className="text-primary-600" />
          </div>
          <div>
            <h1 className="font-heading text-lg font-semibold">Templates</h1>
            <p className="text-xs text-text-secondary">
              Browse, create, and manage clinical note templates
            </p>
          </div>
        </div>
        <Button size="sm" onClick={handleCreate}>
          <Plus size={14} />
          Create Template
        </Button>
      </div>

      {/* Library */}
      <div className="flex-1 overflow-y-auto p-6">
        <TemplateLibrary onEditTemplate={handleEdit} />
      </div>

      {/* Editor dialog */}
      <Dialog open={editorOpen} onOpenChange={(v) => !v && handleCancel()}>
        <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col">
          <DialogClose onClick={handleCancel} />
          <DialogHeader>
            <DialogTitle>
              {editingTemplate ? 'Edit Template' : 'Create Template'}
            </DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto min-h-0">
            <TemplateEditor
              template={editingTemplate}
              onSave={handleSave}
              onCancel={handleCancel}
            />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
