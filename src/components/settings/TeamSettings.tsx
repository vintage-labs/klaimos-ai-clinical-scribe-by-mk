// =============================================================================
// TeamSettings — src/components/settings/TeamSettings.tsx
// Team management panel: member list, invitations, role editing, and
// template sharing toggle.
// =============================================================================

import { useState } from 'react'
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Button,
  Input,
  Badge,
  Avatar,
  Select,
  Switch,
  Label,
} from '@/components/ui'
import { mockUsers } from '@/mock/data'
import { UserPlus, Trash2, Mail, X, Users, Shield } from 'lucide-react'
import type { UserRole } from '@/types'

// ── Types ────────────────────────────────────────────────────────────────────

interface PendingInvite {
  id: string
  email: string
  role: UserRole
  sentAt: string
}

// ── Role helpers ─────────────────────────────────────────────────────────────

const roleOptions: { value: UserRole; label: string }[] = [
  { value: 'admin', label: 'Admin' },
  { value: 'clinician', label: 'Clinician' },
  { value: 'assistant', label: 'Assistant' },
  { value: 'viewer', label: 'Viewer' },
]

const roleBadgeVariant: Record<UserRole, 'default' | 'secondary' | 'accent' | 'outline'> = {
  admin: 'default',
  clinician: 'accent',
  assistant: 'secondary',
  viewer: 'outline',
}

// ── Component ────────────────────────────────────────────────────────────────

export function TeamSettings() {
  const currentUserId = 'user-1' // mock current user
  const [teamName, setTeamName] = useState('Riverside Medical Clinic')
  const [isEditingName, setIsEditingName] = useState(false)
  const [shareTemplates, setShareTemplates] = useState(true)

  const [members, setMembers] = useState(
    mockUsers.map((u) => ({ ...u }))
  )

  const [pendingInvites, setPendingInvites] = useState<PendingInvite[]>([
    {
      id: 'invite-1',
      email: 'new.doctor@clinic.io',
      role: 'clinician',
      sentAt: '2026-03-12T14:00:00Z',
    },
  ])

  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState<UserRole>('clinician')

  // ── Handlers ────────────────────────────────────────────────────

  function handleChangeRole(userId: string, newRole: UserRole) {
    setMembers((prev) =>
      prev.map((m) => (m.id === userId ? { ...m, role: newRole } : m))
    )
  }

  function handleRemoveMember(userId: string) {
    setMembers((prev) => prev.filter((m) => m.id !== userId))
  }

  function handleSendInvite() {
    if (!inviteEmail.trim()) return
    const newInvite: PendingInvite = {
      id: `invite-${Date.now()}`,
      email: inviteEmail.trim(),
      role: inviteRole,
      sentAt: new Date().toISOString(),
    }
    setPendingInvites((prev) => [...prev, newInvite])
    setInviteEmail('')
  }

  function handleCancelInvite(inviteId: string) {
    setPendingInvites((prev) => prev.filter((i) => i.id !== inviteId))
  }

  return (
    <div className="space-y-6 max-w-3xl">
      {/* ── Team Identity ──────────────────────────────────────────── */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-primary-50 p-2">
              <Users size={18} className="text-primary-600" />
            </div>
            <div>
              <CardTitle className="text-base">Team</CardTitle>
              <CardDescription>Manage your practice team</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3">
            {isEditingName ? (
              <>
                <Input
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  className="max-w-xs"
                />
                <Button
                  size="sm"
                  onClick={() => setIsEditingName(false)}
                >
                  Save
                </Button>
              </>
            ) : (
              <>
                <h3 className="text-lg font-semibold text-text-primary">
                  {teamName}
                </h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsEditingName(true)}
                >
                  Edit
                </Button>
              </>
            )}
            <Badge variant="default" className="ml-auto">Professional Plan</Badge>
          </div>

          {/* Template sharing toggle */}
          <div className="flex items-center justify-between rounded-lg bg-surface-secondary p-3">
            <div className="flex items-center gap-2">
              <Shield size={16} className="text-primary-500" />
              <Label htmlFor="share-templates" className="text-sm cursor-pointer">
                Share templates across team
              </Label>
            </div>
            <Switch
              id="share-templates"
              checked={shareTemplates}
              onCheckedChange={setShareTemplates}
            />
          </div>
        </CardContent>
      </Card>

      {/* ── Member List ────────────────────────────────────────────── */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Members ({members.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {members.map((member) => {
            const isSelf = member.id === currentUserId
            const initials =
              (member.firstName?.[0] ?? '') + (member.lastName?.[0] ?? '')

            return (
              <div
                key={member.id}
                className="flex items-center gap-3 rounded-lg border border-border p-3"
              >
                <Avatar fallback={initials} size="md" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-text-primary truncate">
                    {member.firstName} {member.lastName}
                    {isSelf && (
                      <span className="ml-1.5 text-xs text-text-tertiary">(you)</span>
                    )}
                  </p>
                  <p className="text-xs text-text-secondary truncate">
                    {member.email}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {isSelf ? (
                    <Badge variant={roleBadgeVariant[member.role]}>
                      {member.role}
                    </Badge>
                  ) : (
                    <Select
                      options={roleOptions}
                      value={member.role}
                      onChange={(e) =>
                        handleChangeRole(
                          member.id,
                          e.target.value as UserRole
                        )
                      }
                      className="w-32"
                    />
                  )}

                  {!isSelf && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-danger-500 hover:text-danger-600 hover:bg-danger-50"
                      onClick={() => handleRemoveMember(member.id)}
                    >
                      <Trash2 size={14} />
                    </Button>
                  )}
                </div>
              </div>
            )
          })}
        </CardContent>
      </Card>

      {/* ── Invite Member ──────────────────────────────────────────── */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Invite Member</CardTitle>
          <CardDescription>
            Send an invitation to join your team
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-end gap-3">
            <div className="flex-1">
              <Label htmlFor="invite-email" className="text-xs mb-1 block">
                Email address
              </Label>
              <Input
                id="invite-email"
                type="email"
                placeholder="colleague@clinic.io"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
              />
            </div>
            <div className="w-36">
              <Label htmlFor="invite-role" className="text-xs mb-1 block">
                Role
              </Label>
              <Select
                id="invite-role"
                options={roleOptions}
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value as UserRole)}
              />
            </div>
            <Button onClick={handleSendInvite} disabled={!inviteEmail.trim()}>
              <UserPlus size={14} className="mr-1.5" />
              Send Invite
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* ── Pending Invitations ────────────────────────────────────── */}
      {pendingInvites.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Pending Invitations ({pendingInvites.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {pendingInvites.map((invite) => (
              <div
                key={invite.id}
                className="flex items-center gap-3 rounded-lg bg-surface-secondary p-3"
              >
                <Mail size={16} className="text-text-tertiary shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-text-primary truncate">
                    {invite.email}
                  </p>
                  <p className="text-xs text-text-tertiary">
                    Invited as {invite.role}
                  </p>
                </div>
                <Badge variant="warning">Pending</Badge>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-danger-500 hover:text-danger-600 hover:bg-danger-50"
                  onClick={() => handleCancelInvite(invite.id)}
                >
                  <X size={14} />
                  <span className="ml-1 text-xs">Cancel</span>
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
