// =============================================================================
// DataRetentionSettings — src/components/settings/DataRetentionSettings.tsx
// Data retention: retention period, auto-delete, export, delete account.
// =============================================================================

import { useState, useCallback } from 'react'
import { Button, Select, Switch, Label, Badge } from '@/components/ui'
import {
  Database,
  Trash2,
  Download,
  AlertTriangle,
  CheckCircle2,
  Save,
} from 'lucide-react'

export function DataRetentionSettings() {
  const [retentionPeriod, setRetentionPeriod] = useState('365')
  const [autoDelete, setAutoDelete] = useState(false)
  const [saved, setSaved] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [exporting, setExporting] = useState(false)

  const handleSave = useCallback(() => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }, [])

  const handleExport = useCallback(() => {
    setExporting(true)
    setTimeout(() => setExporting(false), 2000)
  }, [])

  return (
    <div className="space-y-8">
      <div>
        <h3 className="font-heading text-lg font-semibold text-text-primary">
          Data Retention
        </h3>
        <p className="text-sm text-text-secondary">
          Control how long your data is stored and manage data exports.
        </p>
      </div>

      {/* ── Retention period ──────────────────────────────────────────── */}
      <div className="space-y-1.5">
        <Label htmlFor="retention-period">Retention Period</Label>
        <Select
          id="retention-period"
          value={retentionPeriod}
          onChange={(e) => setRetentionPeriod(e.target.value)}
          options={[
            { value: '30', label: '30 days' },
            { value: '90', label: '90 days' },
            { value: '365', label: '1 year' },
            { value: 'forever', label: 'Forever' },
          ]}
        />
        <p className="text-xs text-text-tertiary">
          Session data and notes will be retained for this duration after
          archival. Deleted data cannot be recovered.
        </p>
      </div>

      {/* ── Auto-delete archived sessions ─────────────────────────────── */}
      <div className="flex items-center justify-between rounded-lg border border-border p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-warning-50">
            <Trash2 size={18} className="text-warning-600" />
          </div>
          <div>
            <Label htmlFor="auto-delete">Auto-delete Archived Sessions</Label>
            <p className="text-xs text-text-tertiary">
              Automatically delete sessions after the retention period expires.
            </p>
          </div>
        </div>
        <Switch
          id="auto-delete"
          checked={autoDelete}
          onCheckedChange={setAutoDelete}
        />
      </div>

      {/* ── Export all data ────────────────────────────────────────────── */}
      <div className="space-y-2 rounded-lg border border-border p-4">
        <div className="flex items-center gap-2">
          <Database size={16} className="text-text-secondary" />
          <h4 className="font-medium text-text-primary">Export All Data</h4>
        </div>
        <p className="text-xs text-text-tertiary">
          Download a complete export of your sessions, notes, patient data,
          templates, and settings in JSON format.
        </p>
        <Button
          size="sm"
          variant="outline"
          onClick={handleExport}
          disabled={exporting}
        >
          {exporting ? (
            <>
              <Download size={13} className="animate-bounce" />
              Preparing Export...
            </>
          ) : (
            <>
              <Download size={13} />
              Export All Data
            </>
          )}
        </Button>
        {exporting && (
          <p className="text-xs text-success-600 animate-fade-in">
            Your data export is being prepared. This may take a moment.
          </p>
        )}
      </div>

      {/* ── Save retention settings ───────────────────────────────────── */}
      <Button onClick={handleSave}>
        {saved ? (
          <>
            <CheckCircle2 size={14} />
            Saved!
          </>
        ) : (
          <>
            <Save size={14} />
            Save Retention Settings
          </>
        )}
      </Button>

      {/* ── Danger zone: delete account ───────────────────────────────── */}
      <div className="space-y-3 rounded-lg border-2 border-danger-200 p-4">
        <div className="flex items-center gap-2">
          <AlertTriangle size={16} className="text-danger-500" />
          <h4 className="font-medium text-danger-600">Danger Zone</h4>
        </div>
        <p className="text-sm text-text-secondary">
          Permanently delete your account and all associated data. This action
          cannot be undone.
        </p>

        {!showDeleteConfirm ? (
          <Button
            size="sm"
            variant="outline"
            onClick={() => setShowDeleteConfirm(true)}
            className="text-danger-500 border-danger-300 hover:bg-danger-50 hover:text-danger-600"
          >
            <Trash2 size={13} />
            Delete Account
          </Button>
        ) : (
          <div className="space-y-2 rounded-md bg-danger-50 p-3 animate-fade-in">
            <p className="text-sm font-medium text-danger-600">
              Are you sure? This will permanently delete:
            </p>
            <ul className="text-xs text-danger-600 space-y-1 ml-4 list-disc">
              <li>All sessions and recordings</li>
              <li>All notes and templates</li>
              <li>All patient profiles</li>
              <li>Your account and preferences</li>
            </ul>
            <div className="flex gap-2 pt-1">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowDeleteConfirm(false)}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                className="bg-danger-600 hover:bg-danger-700 text-white"
                onClick={() => setShowDeleteConfirm(false)}
              >
                <Trash2 size={13} />
                Yes, Delete My Account
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
