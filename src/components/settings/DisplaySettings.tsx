// =============================================================================
// DisplaySettings — src/components/settings/DisplaySettings.tsx
// Display preferences: font size, compact mode, timestamps, auto-scroll, etc.
// =============================================================================

import { useState, useCallback } from 'react'
import { Button, Select, Switch, Label } from '@/components/ui'
import { cn } from '@/lib/utils'
import { Monitor, Save, CheckCircle2 } from 'lucide-react'

export function DisplaySettings() {
  const [fontSize, setFontSize] = useState('medium')
  const [compactMode, setCompactMode] = useState(false)
  const [showTimestamps, setShowTimestamps] = useState(true)
  const [autoScroll, setAutoScroll] = useState(true)
  const [sidebarDefault, setSidebarDefault] = useState('expanded')
  const [sessionListView, setSessionListView] = useState('list')
  const [saved, setSaved] = useState(false)

  const handleSave = useCallback(() => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-heading text-lg font-semibold text-text-primary">
          Display Settings
        </h3>
        <p className="text-sm text-text-secondary">
          Customise the look and feel of the interface.
        </p>
      </div>

      {/* ── Font size ─────────────────────────────────────────────────── */}
      <div className="space-y-2">
        <Label>Font Size</Label>
        <div className="flex gap-2">
          {(['small', 'medium', 'large'] as const).map((size) => (
            <button
              key={size}
              onClick={() => setFontSize(size)}
              className={cn(
                'flex-1 rounded-lg border px-4 py-2.5 text-sm font-medium capitalize transition-all cursor-pointer',
                fontSize === size
                  ? 'border-primary-500 bg-primary-50 text-primary-700 ring-1 ring-primary-500'
                  : 'border-border bg-surface text-text-secondary hover:border-primary-200'
              )}
            >
              {size}
            </button>
          ))}
        </div>
        <p className="text-xs text-text-tertiary">
          Preview:{' '}
          <span
            className={cn(
              fontSize === 'small' && 'text-xs',
              fontSize === 'medium' && 'text-sm',
              fontSize === 'large' && 'text-base'
            )}
          >
            The quick brown fox jumps over the lazy dog.
          </span>
        </p>
      </div>

      {/* ── Toggles ───────────────────────────────────────────────────── */}
      <div className="space-y-4">
        <div className="flex items-center justify-between rounded-lg border border-border p-3">
          <div>
            <Label htmlFor="compact-mode">Compact Mode</Label>
            <p className="text-xs text-text-tertiary">
              Reduce spacing and padding throughout the UI.
            </p>
          </div>
          <Switch
            id="compact-mode"
            checked={compactMode}
            onCheckedChange={setCompactMode}
          />
        </div>

        <div className="flex items-center justify-between rounded-lg border border-border p-3">
          <div>
            <Label htmlFor="show-timestamps">Show Timestamps in Transcript</Label>
            <p className="text-xs text-text-tertiary">
              Display time markers next to each transcript segment.
            </p>
          </div>
          <Switch
            id="show-timestamps"
            checked={showTimestamps}
            onCheckedChange={setShowTimestamps}
          />
        </div>

        <div className="flex items-center justify-between rounded-lg border border-border p-3">
          <div>
            <Label htmlFor="auto-scroll">Auto-scroll Transcript</Label>
            <p className="text-xs text-text-tertiary">
              Automatically scroll to the latest transcript entry during recording.
            </p>
          </div>
          <Switch
            id="auto-scroll"
            checked={autoScroll}
            onCheckedChange={setAutoScroll}
          />
        </div>
      </div>

      {/* ── Sidebar default ───────────────────────────────────────────── */}
      <div className="space-y-1.5">
        <Label htmlFor="sidebar-default">Sidebar Default State</Label>
        <Select
          id="sidebar-default"
          value={sidebarDefault}
          onChange={(e) => setSidebarDefault(e.target.value)}
          options={[
            { value: 'expanded', label: 'Expanded' },
            { value: 'collapsed', label: 'Collapsed' },
          ]}
        />
      </div>

      {/* ── Session list view ─────────────────────────────────────────── */}
      <div className="space-y-1.5">
        <Label htmlFor="session-view">Session List Default View</Label>
        <Select
          id="session-view"
          value={sessionListView}
          onChange={(e) => setSessionListView(e.target.value)}
          options={[
            { value: 'list', label: 'List View' },
            { value: 'grid', label: 'Grid View' },
          ]}
        />
      </div>

      {/* ── Save ──────────────────────────────────────────────────────── */}
      <Button onClick={handleSave}>
        {saved ? (
          <>
            <CheckCircle2 size={14} />
            Saved!
          </>
        ) : (
          <>
            <Save size={14} />
            Save Display Settings
          </>
        )}
      </Button>
    </div>
  )
}
