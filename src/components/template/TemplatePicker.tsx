// =============================================================================
// TemplatePicker — src/components/template/TemplatePicker.tsx
// Compact dropdown for selecting a template in the session view.
// =============================================================================

import { useState, useMemo, useRef, useEffect } from 'react'
import type { Template, TemplateCategory } from '@/types'
import { cn } from '@/lib/utils'
import { useTemplateStore } from '@/stores/template.store'
import { Input } from '@/components/ui'
import { ChevronDown, Search, Star, FileText } from 'lucide-react'

// ── Category order for grouping ──────────────────────────────────────────

const categoryLabels: Record<string, string> = {
  general: 'General',
  psychiatry: 'Psychiatry',
  therapy: 'Therapy',
  pediatrics: 'Pediatrics',
  surgery: 'Surgery',
  'internal-medicine': 'Internal Medicine',
  emergency: 'Emergency',
  dermatology: 'Dermatology',
  cardiology: 'Cardiology',
  custom: 'Custom',
}

// ── Props ──────────────────────────────────────────────────────────────────

interface TemplatePickerProps {
  selectedId?: string
  onSelect: (template: Template) => void
}

// ── Component ─────────────────────────────────────────────────────────────

export function TemplatePicker({ selectedId, onSelect }: TemplatePickerProps) {
  const { templates, favoriteTemplates } = useTemplateStore()

  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const containerRef = useRef<HTMLDivElement>(null)

  const selectedTemplate = useMemo(
    () => templates.find((t) => t.id === selectedId),
    [templates, selectedId],
  )

  const favorites = favoriteTemplates()

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return templates.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q),
    )
  }, [templates, search])

  // Group by category
  const grouped = useMemo(() => {
    const groups: Record<string, Template[]> = {}
    for (const t of filtered) {
      const cat = t.category
      if (!groups[cat]) groups[cat] = []
      groups[cat].push(t)
    }
    return groups
  }, [filtered])

  // Recent — top 5 by updatedAt
  const recent = useMemo(
    () =>
      [...templates]
        .sort(
          (a, b) =>
            new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
        )
        .slice(0, 5),
    [templates],
  )

  // Close on click outside
  useEffect(() => {
    if (!open) return
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [open])

  const handleSelect = (template: Template) => {
    onSelect(template)
    setOpen(false)
    setSearch('')
  }

  return (
    <div ref={containerRef} className="relative">
      {/* Trigger */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={cn(
          'flex items-center gap-1.5 rounded border border-border bg-surface px-2 py-1 text-xs transition-colors hover:bg-surface-secondary cursor-pointer w-full',
        )}
      >
        <FileText size={12} className="text-text-tertiary shrink-0" />
        <span className="flex-1 text-left truncate">
          {selectedTemplate ? selectedTemplate.name : 'Select template'}
        </span>
        <ChevronDown
          size={12}
          className={cn(
            'text-text-tertiary transition-transform shrink-0',
            open && 'rotate-180',
          )}
        />
      </button>

      {/* Dropdown content */}
      {open && (
        <div className="absolute z-50 mt-1 w-64 rounded-md border border-border bg-surface shadow-md animate-fade-in left-0">
          {/* Search */}
          <div className="p-2 border-b border-border">
            <div className="relative">
              <Search
                size={12}
                className="absolute left-2 top-1/2 -translate-y-1/2 text-text-tertiary"
              />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search templates..."
                className="pl-7 h-7 text-xs"
                autoFocus
              />
            </div>
          </div>

          <div className="max-h-72 overflow-y-auto p-1">
            {/* Recent */}
            {!search && recent.length > 0 && (
              <div className="mb-1">
                <p className="px-2 py-1 text-[10px] font-semibold text-text-tertiary uppercase tracking-wider">
                  Recent
                </p>
                {recent.map((t) => (
                  <PickerItem
                    key={t.id}
                    template={t}
                    isSelected={t.id === selectedId}
                    onClick={handleSelect}
                  />
                ))}
              </div>
            )}

            {/* Favourites */}
            {!search && favorites.length > 0 && (
              <div className="mb-1 border-t border-border pt-1">
                <p className="px-2 py-1 text-[10px] font-semibold text-text-tertiary uppercase tracking-wider flex items-center gap-1">
                  <Star size={10} className="fill-warning-400 text-warning-400" />
                  Favourites
                </p>
                {favorites.map((t) => (
                  <PickerItem
                    key={t.id}
                    template={t}
                    isSelected={t.id === selectedId}
                    onClick={handleSelect}
                  />
                ))}
              </div>
            )}

            {/* All / Grouped by category */}
            <div className={cn(!search && 'border-t border-border pt-1')}>
              {Object.entries(grouped).map(([cat, items]) => (
                <div key={cat} className="mb-1">
                  <p className="px-2 py-1 text-[10px] font-semibold text-text-tertiary uppercase tracking-wider">
                    {categoryLabels[cat] ?? cat}
                  </p>
                  {items.map((t) => (
                    <PickerItem
                      key={t.id}
                      template={t}
                      isSelected={t.id === selectedId}
                      onClick={handleSelect}
                    />
                  ))}
                </div>
              ))}
            </div>

            {filtered.length === 0 && (
              <p className="px-2 py-4 text-center text-xs text-text-tertiary">
                No templates found.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

// ── Internal item ─────────────────────────────────────────────────────────

function PickerItem({
  template,
  isSelected,
  onClick,
}: {
  template: Template
  isSelected: boolean
  onClick: (t: Template) => void
}) {
  return (
    <button
      type="button"
      onClick={() => onClick(template)}
      className={cn(
        'flex w-full items-center gap-1.5 rounded px-2 py-1 text-left text-[11px] transition-colors cursor-pointer',
        isSelected
          ? 'bg-primary-50 text-primary-700'
          : 'text-text-primary hover:bg-surface-secondary',
      )}
    >
      <FileText size={12} className="shrink-0 text-text-tertiary" />
      <span className="truncate flex-1">{template.name}</span>
      {template.isFavorite && (
        <Star size={10} className="fill-warning-400 text-warning-400 shrink-0" />
      )}
    </button>
  )
}
