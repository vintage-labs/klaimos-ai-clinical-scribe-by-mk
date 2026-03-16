import { useState, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { Eye, EyeOff, Loader2, CheckCircle2, XCircle } from 'lucide-react'
import type {
  ConnectorDefinition,
  ConnectorConnection,
  ConnectorEnvironment,
  SyncDirection,
  SyncFrequency,
} from '@/types'

interface ConnectorConfigModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  definition: ConnectorDefinition
  connection: ConnectorConnection | null
  onSave: (data: {
    credentials: Record<string, string>
    environment: ConnectorEnvironment
    syncDirection: SyncDirection
    syncFrequency: SyncFrequency
  }) => void
  onTestConnection: () => Promise<boolean>
  onDisconnect?: () => void
  isTesting: boolean
  testResult: 'success' | 'error' | null
}

const ENVIRONMENT_OPTIONS = [
  { value: 'sandbox', label: 'Sandbox' },
  { value: 'production', label: 'Production' },
]

const SYNC_DIRECTION_OPTIONS = [
  { value: 'push', label: 'Push to EHR' },
  { value: 'pull', label: 'Pull from EHR' },
  { value: 'bidirectional', label: 'Bidirectional' },
]

const SYNC_FREQUENCY_OPTIONS = [
  { value: 'realtime', label: 'Real-time' },
  { value: '15min', label: 'Every 15 min' },
  { value: 'hourly', label: 'Hourly' },
  { value: 'manual', label: 'Manual' },
]

export function ConnectorConfigModal({
  open,
  onOpenChange,
  definition,
  connection,
  onSave,
  onTestConnection,
  onDisconnect,
  isTesting,
  testResult,
}: ConnectorConfigModalProps) {
  const [credentials, setCredentials] = useState<Record<string, string>>({})
  const [environment, setEnvironment] = useState<ConnectorEnvironment>('sandbox')
  const [syncDirection, setSyncDirection] = useState<SyncDirection>('bidirectional')
  const [syncFrequency, setSyncFrequency] = useState<SyncFrequency>('manual')
  const [visiblePasswords, setVisiblePasswords] = useState<Record<string, boolean>>({})

  // Initialize form state when modal opens or connection changes
  useEffect(() => {
    if (open) {
      if (connection) {
        setCredentials({ ...connection.credentials })
        setEnvironment(connection.environment)
        setSyncDirection(connection.syncDirection)
        setSyncFrequency(connection.syncFrequency)
      } else {
        setCredentials({})
        setEnvironment('sandbox')
        setSyncDirection('bidirectional')
        setSyncFrequency('manual')
      }
      setVisiblePasswords({})
    }
  }, [open, connection])

  const togglePasswordVisibility = (key: string) => {
    setVisiblePasswords((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const handleCredentialChange = (key: string, value: string) => {
    setCredentials((prev) => ({ ...prev, [key]: value }))
  }

  const handleSave = () => {
    onSave({ credentials, environment, syncDirection, syncFrequency })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto">
        <DialogClose onClick={() => onOpenChange(false)} />
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div
              className={cn(
                'flex h-9 w-9 items-center justify-center rounded-lg text-sm font-bold',
                definition.iconColor
              )}
            >
              {definition.displayName.charAt(0)}
            </div>
            <DialogTitle>{definition.displayName}</DialogTitle>
          </div>
        </DialogHeader>

        <div className="mt-4 space-y-5">
          {/* Credentials Section */}
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-text-primary">Credentials</h4>
            {definition.fields.map((field) => (
              <div key={field.key} className="space-y-1.5">
                <Label htmlFor={field.key}>
                  {field.label}
                  {field.required && (
                    <span className="text-red-500 ml-0.5">*</span>
                  )}
                </Label>
                <div className="relative">
                  <Input
                    id={field.key}
                    type={
                      field.type === 'password' && !visiblePasswords[field.key]
                        ? 'password'
                        : field.type === 'url'
                          ? 'url'
                          : 'text'
                    }
                    placeholder={field.placeholder}
                    value={credentials[field.key] ?? ''}
                    onChange={(e) =>
                      handleCredentialChange(field.key, e.target.value)
                    }
                  />
                  {field.type === 'password' && (
                    <button
                      type="button"
                      onClick={() => togglePasswordVisibility(field.key)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-text-tertiary hover:text-text-primary cursor-pointer"
                    >
                      {visiblePasswords[field.key] ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Environment */}
          <div className="space-y-1.5">
            <Label htmlFor="environment">Environment</Label>
            <Select
              id="environment"
              options={ENVIRONMENT_OPTIONS}
              value={environment}
              onChange={(e) =>
                setEnvironment(e.target.value as ConnectorEnvironment)
              }
            />
          </div>

          {/* Sync Direction */}
          <div className="space-y-1.5">
            <Label htmlFor="syncDirection">Sync Direction</Label>
            <Select
              id="syncDirection"
              options={SYNC_DIRECTION_OPTIONS}
              value={syncDirection}
              onChange={(e) =>
                setSyncDirection(e.target.value as SyncDirection)
              }
            />
          </div>

          {/* Sync Frequency */}
          <div className="space-y-1.5">
            <Label htmlFor="syncFrequency">Sync Frequency</Label>
            <Select
              id="syncFrequency"
              options={SYNC_FREQUENCY_OPTIONS}
              value={syncFrequency}
              onChange={(e) =>
                setSyncFrequency(e.target.value as SyncFrequency)
              }
            />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="mt-6 flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onTestConnection}
            disabled={isTesting}
          >
            {isTesting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {!isTesting && testResult === 'success' && (
              <CheckCircle2 className="h-3.5 w-3.5 text-green-600" />
            )}
            {!isTesting && testResult === 'error' && (
              <XCircle className="h-3.5 w-3.5 text-red-600" />
            )}
            Test Connection
          </Button>

          <div className="flex-1" />

          {connection && onDisconnect && (
            <Button variant="destructive" size="sm" onClick={onDisconnect}>
              Disconnect
            </Button>
          )}

          <Button
            variant="ghost"
            size="sm"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>

          <Button size="sm" onClick={handleSave}>
            Save
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
