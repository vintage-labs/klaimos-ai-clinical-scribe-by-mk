// =============================================================================
// KeyboardShortcutsHelp — src/components/shared/KeyboardShortcutsHelp.tsx
// A dialog showing all available keyboard shortcuts, grouped by category,
// with a search/filter input.
// =============================================================================

import { useState, useMemo } from 'react'
import { cn } from '@/lib/utils'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
  Input,
} from '@/components/ui'
import { Search, Keyboard } from 'lucide-react'
import { shortcutDefinitions } from '@/hooks/useKeyboardShortcuts'

interface KeyboardShortcutsHelpProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const isMac =
  typeof navigator !== 'undefined' && navigator.platform.toUpperCase().includes('MAC')
const modKey = isMac ? '\u2318' : 'Ctrl'
const shiftSymbol = isMac ? '\u21E7' : 'Shift'

function formatKey(def: (typeof shortcutDefinitions)[number]): string[] {
  const keys: string[] = []
  if (def.meta) keys.push(modKey)
  if (def.shift) keys.push(shiftSymbol)
  keys.push(def.key === ' ' ? 'Space' : def.key)
  return keys
}

const categories = ['Navigation', 'Recording', 'Editing', 'General'] as const

export function KeyboardShortcutsHelp({ open, onOpenChange }: KeyboardShortcutsHelpProps) {
  const [filter, setFilter] = useState('')

  const filteredByCategory = useMemo(() => {
    const lower = filter.toLowerCase()
    const filtered = shortcutDefinitions.filter(
      (s) =>
        s.label.toLowerCase().includes(lower) ||
        s.key.toLowerCase().includes(lower) ||
        s.category.toLowerCase().includes(lower)
    )

    return categories
      .map((cat) => ({
        category: cat,
        shortcuts: filtered.filter((s) => s.category === cat),
      }))
      .filter((g) => g.shortcuts.length > 0)
  }, [filter])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl max-h-[80vh] overflow-hidden flex flex-col">
        <DialogClose onClick={() => onOpenChange(false)} />
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Keyboard size={20} className="text-primary-600" />
            Keyboard Shortcuts
          </DialogTitle>
        </DialogHeader>

        {/* Search */}
        <div className="relative mt-3">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary"
          />
          <Input
            placeholder="Search shortcuts..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="pl-9"
            autoFocus
          />
        </div>

        {/* Shortcuts list */}
        <div className="mt-4 flex-1 overflow-y-auto -mx-6 px-6 pb-2">
          {filteredByCategory.length === 0 && (
            <p className="text-center text-sm text-text-tertiary py-8">
              No shortcuts match your search.
            </p>
          )}

          {filteredByCategory.map(({ category, shortcuts }) => (
            <div key={category} className="mb-5 last:mb-0">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-text-tertiary mb-2">
                {category}
              </h3>
              <div className="space-y-1">
                {shortcuts.map((shortcut, idx) => (
                  <div
                    key={`${shortcut.key}-${idx}`}
                    className="flex items-center justify-between rounded-lg px-3 py-2 hover:bg-surface-secondary transition-colors"
                  >
                    <span className="text-sm text-text-primary">
                      {shortcut.label}
                    </span>
                    <div className="flex items-center gap-1">
                      {formatKey(shortcut).map((k, i) => (
                        <kbd
                          key={i}
                          className={cn(
                            'inline-flex h-6 min-w-[24px] items-center justify-center rounded border border-border bg-surface-secondary px-1.5 text-xs font-mono font-medium text-text-secondary'
                          )}
                        >
                          {k}
                        </kbd>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}
