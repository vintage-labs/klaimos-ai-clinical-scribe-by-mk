// =============================================================================
// TemplateLibrary — src/components/template/TemplateLibrary.tsx
// Main template browsing component with search, filters, favourites, and
// grid/list views.
// =============================================================================

import { useState, useCallback } from 'react'
import type { Template, TemplateCategory, TemplateCreator } from '@/types'
import { cn } from '@/lib/utils'
import { useTemplateStore } from '@/stores/template.store'
import { TemplateCard } from '@/components/template/TemplateCard'
import { TemplatePreview } from '@/components/template/TemplatePreview'
import { Input, Select, Button } from '@/components/ui'
import { Search, LayoutGrid, List, ChevronDown, ChevronRight, Star } from 'lucide-react'

// ── Filter options ────────────────────────────────────────────────────────

const categoryOptions = [
  { value: 'all', label: 'All Categories' },
  { value: 'general', label: 'General' },
  { value: 'psychiatry', label: 'Psychiatry' },
  { value: 'therapy', label: 'Therapy' },
  { value: 'pediatrics', label: 'Pediatrics' },
  { value: 'surgery', label: 'Surgery' },
  { value: 'internal-medicine', label: 'Internal Medicine' },
  { value: 'emergency', label: 'Emergency' },
  { value: 'dermatology', label: 'Dermatology' },
  { value: 'cardiology', label: 'Cardiology' },
  { value: 'custom', label: 'Custom' },
]

const creatorOptions = [
  { value: 'all', label: 'All Creators' },
  { value: 'user', label: 'My Templates' },
  { value: 'team', label: 'Team' },
  { value: 'medical-ai', label: 'Klaimos.ai' },
  { value: 'community', label: 'Community' },
]

// ── Props ──────────────────────────────────────────────────────────────────

interface TemplateLibraryProps {
  onEditTemplate?: (template: Template) => void
}

// ── Component ─────────────────────────────────────────────────────────────

export function TemplateLibrary({ onEditTemplate }: TemplateLibraryProps) {
  const {
    searchQuery,
    categoryFilter,
    creatorFilter,
    viewMode,
    filteredTemplates,
    favoriteTemplates,
    setSearchQuery,
    setCategoryFilter,
    setCreatorFilter,
    setViewMode,
    toggleFavorite,
  } = useTemplateStore()

  const [previewTemplate, setPreviewTemplate] = useState<Template | null>(null)
  const [showFavorites, setShowFavorites] = useState(true)

  const templates = filteredTemplates()
  const favorites = favoriteTemplates()

  const handleUseTemplate = useCallback((_template: Template) => {
    // In a full implementation this would navigate to a session with this template selected
  }, [])

  // ── Render ──────────────────────────────────────────────────────────

  return (
    <div className="flex flex-col gap-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search
            size={14}
            className="absolute left-2.5 top-1/2 -translate-y-1/2 text-text-tertiary"
          />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search templates..."
            className="pl-8 h-8 text-xs"
          />
        </div>

        {/* Filters + view toggle */}
        <div className="flex items-center gap-2">
          <Select
            value={categoryFilter}
            onChange={(e) =>
              setCategoryFilter(e.target.value as TemplateCategory | 'all')
            }
            options={categoryOptions}
            className="h-8 text-xs w-36"
          />
          <Select
            value={creatorFilter}
            onChange={(e) =>
              setCreatorFilter(e.target.value as TemplateCreator | 'all')
            }
            options={creatorOptions}
            className="h-8 text-xs w-36"
          />

          <div className="flex items-center rounded-md border border-border bg-surface">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={cn(
                'p-1.5 rounded-l-md transition-colors cursor-pointer',
                viewMode === 'grid'
                  ? 'bg-primary-100 text-primary-700'
                  : 'text-text-tertiary hover:text-text-primary',
              )}
              aria-label="Grid view"
            >
              <LayoutGrid size={14} />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={cn(
                'p-1.5 rounded-r-md transition-colors cursor-pointer',
                viewMode === 'list'
                  ? 'bg-primary-100 text-primary-700'
                  : 'text-text-tertiary hover:text-text-primary',
              )}
              aria-label="List view"
            >
              <List size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Favourites section */}
      {favorites.length > 0 && (
        <div>
          <button
            type="button"
            onClick={() => setShowFavorites(!showFavorites)}
            className="flex items-center gap-1.5 text-xs font-semibold text-text-secondary hover:text-text-primary transition-colors mb-2 cursor-pointer"
          >
            {showFavorites ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            <Star size={12} className="fill-warning-400 text-warning-400" />
            Favourites ({favorites.length})
          </button>
          {showFavorites && (
            <div
              className={cn(
                viewMode === 'grid'
                  ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3'
                  : 'flex flex-col gap-2',
                'mb-4 pb-4 border-b border-border',
              )}
            >
              {favorites.map((t) => (
                <TemplateCard
                  key={t.id}
                  template={t}
                  viewMode={viewMode}
                  onFavoriteToggle={toggleFavorite}
                  onClick={setPreviewTemplate}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* All templates */}
      <div>
        <p className="text-xs font-semibold text-text-secondary mb-2">
          All Templates ({templates.length})
        </p>
        {templates.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <p className="text-sm text-text-secondary">No templates found.</p>
            <p className="text-xs text-text-tertiary mt-1">
              Try adjusting your search or filters.
            </p>
          </div>
        ) : (
          <div
            className={cn(
              viewMode === 'grid'
                ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3'
                : 'flex flex-col gap-2',
            )}
          >
            {templates.map((t) => (
              <TemplateCard
                key={t.id}
                template={t}
                viewMode={viewMode}
                onFavoriteToggle={toggleFavorite}
                onClick={setPreviewTemplate}
              />
            ))}
          </div>
        )}
      </div>

      {/* Preview dialog */}
      <TemplatePreview
        template={previewTemplate}
        open={!!previewTemplate}
        onClose={() => setPreviewTemplate(null)}
        onUse={handleUseTemplate}
        onEdit={onEditTemplate}
      />
    </div>
  )
}
