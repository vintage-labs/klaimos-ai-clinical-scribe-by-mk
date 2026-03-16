// =============================================================================
// SecuritySettings — src/components/settings/SecuritySettings.tsx
// Security settings: password, 2FA, session timeout, encryption, API keys.
// =============================================================================

import { useState, useCallback } from 'react'
import { Button, Input, Select, Switch, Label, Badge } from '@/components/ui'
import {
  Shield,
  Key,
  Eye,
  EyeOff,
  RefreshCw,
  Lock,
  CheckCircle2,
  Save,
} from 'lucide-react'

export function SecuritySettings() {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [twoFactor, setTwoFactor] = useState(false)
  const [sessionTimeout, setSessionTimeout] = useState('30')
  const [showApiKey, setShowApiKey] = useState(false)
  const [saved, setSaved] = useState(false)

  const mockApiKey = 'hdi_sk_a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6'

  const handleSavePassword = useCallback(() => {
    if (newPassword !== confirmPassword) return
    setCurrentPassword('')
    setNewPassword('')
    setConfirmPassword('')
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }, [newPassword, confirmPassword])

  const handleRegenerateKey = useCallback(() => {
    // Mock regeneration
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }, [])

  const passwordMismatch =
    confirmPassword.length > 0 && newPassword !== confirmPassword

  return (
    <div className="space-y-8">
      <div>
        <h3 className="font-heading text-lg font-semibold text-text-primary">
          Security Settings
        </h3>
        <p className="text-sm text-text-secondary">
          Manage your account security and authentication preferences.
        </p>
      </div>

      {/* ── Change password ───────────────────────────────────────────── */}
      <div className="space-y-4 rounded-lg border border-border p-4">
        <div className="flex items-center gap-2">
          <Lock size={16} className="text-text-secondary" />
          <h4 className="font-medium text-text-primary">Change Password</h4>
        </div>

        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="current-password">Current Password</Label>
            <Input
              id="current-password"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter current password"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="new-password">New Password</Label>
            <Input
              id="new-password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Enter new password"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="confirm-password">Confirm New Password</Label>
            <Input
              id="confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              className={passwordMismatch ? 'border-danger-500 focus-visible:ring-danger-500' : ''}
            />
            {passwordMismatch && (
              <p className="text-xs text-danger-500">Passwords do not match.</p>
            )}
          </div>

          <Button
            onClick={handleSavePassword}
            disabled={!currentPassword || !newPassword || passwordMismatch}
          >
            <Save size={14} />
            Update Password
          </Button>
        </div>
      </div>

      {/* ── Two-factor authentication ─────────────────────────────────── */}
      <div className="flex items-center justify-between rounded-lg border border-border p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-50">
            <Shield size={18} className="text-primary-600" />
          </div>
          <div>
            <Label htmlFor="two-factor">Two-Factor Authentication</Label>
            <p className="text-xs text-text-tertiary">
              Add an extra layer of security to your account.
            </p>
          </div>
        </div>
        <Switch
          id="two-factor"
          checked={twoFactor}
          onCheckedChange={setTwoFactor}
        />
      </div>

      {/* ── Session timeout ───────────────────────────────────────────── */}
      <div className="space-y-1.5">
        <Label htmlFor="session-timeout">Session Timeout</Label>
        <Select
          id="session-timeout"
          value={sessionTimeout}
          onChange={(e) => setSessionTimeout(e.target.value)}
          options={[
            { value: '15', label: '15 minutes' },
            { value: '30', label: '30 minutes' },
            { value: '60', label: '1 hour' },
            { value: '240', label: '4 hours' },
          ]}
        />
        <p className="text-xs text-text-tertiary">
          Automatically log out after this period of inactivity.
        </p>
      </div>

      {/* ── Data encryption status ────────────────────────────────────── */}
      <div className="flex items-center justify-between rounded-lg border border-border p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-success-50">
            <Lock size={18} className="text-success-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-text-primary">
              Data Encryption
            </p>
            <p className="text-xs text-text-tertiary">
              All data is encrypted at rest and in transit using AES-256.
            </p>
          </div>
        </div>
        <Badge variant="success">
          <Lock size={10} />
          Always On
        </Badge>
      </div>

      {/* ── API key management ────────────────────────────────────────── */}
      <div className="space-y-3 rounded-lg border border-border p-4">
        <div className="flex items-center gap-2">
          <Key size={16} className="text-text-secondary" />
          <h4 className="font-medium text-text-primary">API Key</h4>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex-1 rounded-md border border-border bg-surface-secondary px-3 py-2 font-mono text-xs text-text-secondary">
            {showApiKey ? mockApiKey : '\u2022'.repeat(36)}
          </div>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setShowApiKey(!showApiKey)}
          >
            {showApiKey ? <EyeOff size={14} /> : <Eye size={14} />}
          </Button>
        </div>

        <Button size="sm" variant="outline" onClick={handleRegenerateKey}>
          <RefreshCw size={13} />
          Regenerate Key
        </Button>
        <p className="text-xs text-text-tertiary">
          Regenerating your API key will invalidate the current key. Update any
          integrations that use this key.
        </p>
      </div>

      {/* ── Saved indicator ───────────────────────────────────────────── */}
      {saved && (
        <div className="flex items-center gap-2 rounded-lg bg-success-50 px-4 py-3 text-sm text-success-700 animate-fade-in">
          <CheckCircle2 size={16} />
          Settings updated successfully.
        </div>
      )}
    </div>
  )
}
