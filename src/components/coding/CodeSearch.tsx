// =============================================================================
// CodeSearch — src/components/coding/CodeSearch.tsx
// Debounced search for clinical codes with results dropdown.
// =============================================================================

import { useState, useRef, useEffect, useCallback } from 'react'
import type { ClinicalCode } from '@/types'
import { Input, Badge, Button } from '@/components/ui'
import { cn } from '@/lib/utils'
import { Search, Plus, X } from 'lucide-react'
import { useCodingStore } from '@/stores/coding.store'

interface CodeSearchProps {
  onAddCode: (code: ClinicalCode) => void
}

const codeSetLabels: Record<string, { label: string; className: string }> = {
  'icd-10': { label: 'ICD-10', className: 'bg-primary-50 text-primary-700 border-primary-200' },
  cpt: { label: 'CPT', className: 'bg-success-50 text-success-700 border-success-200' },
  snomed: { label: 'SNOMED', className: 'bg-accent-50 text-accent-700 border-accent-200' },
  hcpcs: { label: 'HCPCS', className: 'bg-warning-50 text-warning-700 border-warning-200' },
}

export function CodeSearch({ onAddCode }: CodeSearchProps) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<ClinicalCode[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const searchCodes = useCodingStore((s) => s.searchCodes)
  const containerRef = useRef<HTMLDivElement>(null)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Debounced search
  const handleSearch = useCallback(
    (value: string) => {
      setQuery(value)

      if (debounceRef.current) {
        clearTimeout(debounceRef.current)
      }

      if (!value.trim()) {
        setResults([])
        setIsOpen(false)
        return
      }

      debounceRef.current = setTimeout(() => {
        const found = searchCodes(value)
        setResults(found)
        setIsOpen(found.length > 0)
      }, 250)
    },
    [searchCodes],
  )

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Cleanup debounce on unmount
  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [])

  const handleAdd = (code: ClinicalCode) => {
    onAddCode(code)
    // Remove from results
    setResults((prev) => prev.filter((c) => c.id !== code.id))
    if (results.length <= 1) {
      setIsOpen(false)
    }
  }

  const handleClear = () => {
    setQuery('')
    setResults([])
    setIsOpen(false)
  }

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-tertiary" />
        <Input
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder="Search codes to add..."
          className="pl-8 pr-8 h-8 text-xs"
        />
        {query && (
          <button
            onClick={handleClear}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-text-tertiary hover:text-text-secondary"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* ── Results dropdown ────────────────────────────────────────── */}
      {isOpen && results.length > 0 && (
        <div className="absolute z-50 mt-1 w-full rounded-md border border-border bg-surface shadow-lg max-h-64 overflow-auto">
          {results.map((code) => {
            const setInfo = codeSetLabels[code.codeSet] ?? codeSetLabels['icd-10']
            return (
              <div
                key={code.id}
                className="flex items-center justify-between gap-2 px-3 py-2 hover:bg-surface-secondary border-b border-border-light last:border-b-0"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <Badge
                      variant="outline"
                      className={cn('text-[9px] px-1 py-0 border shrink-0', setInfo.className)}
                    >
                      {setInfo.label}
                    </Badge>
                    <span className="font-mono text-xs font-bold text-text-primary shrink-0">
                      {code.code}
                    </span>
                  </div>
                  <p className="text-[11px] text-text-secondary mt-0.5 truncate">
                    {code.description}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => handleAdd(code)}
                  title="Add code"
                  className="h-6 w-6 shrink-0 text-primary-600 hover:text-primary-700 hover:bg-primary-50"
                >
                  <Plus className="h-3.5 w-3.5" />
                </Button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
