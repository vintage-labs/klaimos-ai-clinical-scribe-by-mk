// =============================================================================
// TemplateCard — src/components/template/TemplateCard.tsx
// Displays a single template in either grid (card) or list (row) layout.
// =============================================================================

import type { Template } from '@/types'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui'
import { Star, BarChart3 } from 'lucide-react'

// ── Helpers ────────────────────────────────────────────────────────────────

const categoryLabels: Record<string, string> = {
  general: 'General',
  psychiatry: 'Psychiatry',
  therapy: 'Therapy',
  pediatrics: 'Pediatrics',
  surgery: 'Surgery',
  'internal-medicine': 'Internal Med',
  emergency: 'Emergency',
  dermatology: 'Dermatology',
  cardiology: 'Cardiology',
  custom: 'Custom',
}

const creatorConfig: Record<string, { label: string; className: string }> = {
  'medical-ai': {
    label: 'Klaimos.ai',
    className: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  user: {
    label: 'My Template',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  team: {
    label: 'Team',
    className: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  community: {
    label: 'Community',
    className: 'bg-purple-50 text-purple-700 border-purple-200',
  },
}

// ── Props ──────────────────────────────────────────────────────────────────

interface TemplateCardProps {
  template: Template
  viewMode: 'grid' | 'list'
  onFavoriteToggle: (id: string) => void
  onClick: (template: Template) => void
}

// ── Component ─────────────────────────────────────────────────────────────

export function TemplateCard({
  template,
  viewMode,
  onFavoriteToggle,
  onClick,
}: TemplateCardProps) {
  const creator = creatorConfig[template.creator] ?? creatorConfig.user

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    onFavoriteToggle(template.id)
  }

  if (viewMode === 'list') {
    return (
      <button
        type="button"
        onClick={() => onClick(template)}
        className={cn(
          'flex w-full items-center gap-4 rounded-lg border border-border bg-surface px-4 py-3 text-left transition-colors hover:bg-surface-secondary cursor-pointer',
        )}
      >
        {/* Name + description */}
        <div className="flex-1 min-w-0">
          <p className="font-heading text-sm font-semibold truncate">
            {template.name}
          </p>
          <p className="text-xs text-text-secondary truncate mt-0.5">
            {template.description}
          </p>
        </div>

        {/* Category badge */}
        <Badge variant="secondary" className="shrink-0 text-[10px]">
          {categoryLabels[template.category] ?? template.category}
        </Badge>

        {/* Creator badge */}
        <span
          className={cn(
            'inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold shrink-0',
            creator.className,
          )}
        >
          {creator.label}
        </span>

        {/* Usage count */}
        <span className="flex items-center gap-1 text-xs text-text-tertiary shrink-0 w-16 justify-end">
          <BarChart3 size={12} />
          {template.usageCount}
        </span>

        {/* Favorite star */}
        <button
          type="button"
          onClick={handleFavoriteClick}
          className="shrink-0 p-1 rounded hover:bg-surface-tertiary transition-colors cursor-pointer"
          aria-label={template.isFavorite ? 'Remove from favourites' : 'Add to favourites'}
        >
          <Star
            size={14}
            className={cn(
              template.isFavorite
                ? 'fill-warning-400 text-warning-400'
                : 'text-text-tertiary',
            )}
          />
        </button>
      </button>
    )
  }

  // ── Grid card ──────────────────────────────────────────────────────────

  return (
    <button
      type="button"
      onClick={() => onClick(template)}
      className={cn(
        'flex flex-col rounded-lg border border-border bg-surface p-4 text-left shadow-sm transition-all hover:shadow-md hover:border-primary-200 cursor-pointer h-full',
      )}
    >
      {/* Header: badges + star */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex flex-wrap gap-1.5">
          <Badge variant="secondary" className="text-[10px]">
            {categoryLabels[template.category] ?? template.category}
          </Badge>
          <span
            className={cn(
              'inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold',
              creator.className,
            )}
          >
            {creator.label}
          </span>
        </div>
        <button
          type="button"
          onClick={handleFavoriteClick}
          className="shrink-0 p-1 -mt-1 -mr-1 rounded hover:bg-surface-tertiary transition-colors cursor-pointer"
          aria-label={template.isFavorite ? 'Remove from favourites' : 'Add to favourites'}
        >
          <Star
            size={14}
            className={cn(
              template.isFavorite
                ? 'fill-warning-400 text-warning-400'
                : 'text-text-tertiary',
            )}
          />
        </button>
      </div>

      {/* Name */}
      <h3 className="font-heading text-sm font-semibold leading-snug mb-1">
        {template.name}
      </h3>

      {/* Description — truncated */}
      <p className="text-xs text-text-secondary line-clamp-2 mb-3 flex-1">
        {template.description}
      </p>

      {/* Footer: usage count */}
      <div className="flex items-center gap-1 text-xs text-text-tertiary pt-2 border-t border-border">
        <BarChart3 size={12} />
        <span>{template.usageCount} uses</span>
      </div>
    </button>
  )
}
