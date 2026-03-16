import { AudioBars } from '@/components/brand'
import { Badge } from '@/components/ui'
import type { Session } from '@/types'
import {
  MoreHorizontal,
  Download,
  Trash2,
  Share2,
  Edit3,
  Menu,
} from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@/components/ui'
import { formatDuration } from '@/lib/utils'

interface TopBarProps {
  session?: Session
  onMenuClick?: () => void
  onDelete?: () => void
  showMobileMenu?: boolean
}

const statusConfig: Record<string, { label: string; variant: 'default' | 'success' | 'warning' | 'secondary' | 'destructive' }> = {
  new: { label: 'New', variant: 'secondary' },
  recording: { label: 'Recording', variant: 'destructive' },
  transcribing: { label: 'Transcribing', variant: 'warning' },
  paused: { label: 'Paused', variant: 'warning' },
  completed: { label: 'Completed', variant: 'success' },
  archived: { label: 'Archived', variant: 'secondary' },
}

export function TopBar({ session, onMenuClick, onDelete, showMobileMenu }: TopBarProps) {
  if (!session) {
    return (
      <div className="flex h-16 items-center border-b border-border px-6">
        {showMobileMenu && (
          <button onClick={onMenuClick} className="mr-3 lg:hidden cursor-pointer">
            <Menu size={20} />
          </button>
        )}
        <p className="text-sm text-text-secondary">Select a session to get started</p>
      </div>
    )
  }

  const status = statusConfig[session.status] || statusConfig.new
  const isRecording = session.status === 'recording' || session.status === 'transcribing'

  return (
    <div className="flex h-16 items-center justify-between border-b border-border px-6">
      <div className="flex items-center gap-3 min-w-0">
        {showMobileMenu && (
          <button onClick={onMenuClick} className="mr-1 lg:hidden cursor-pointer">
            <Menu size={20} />
          </button>
        )}

        {isRecording && <AudioBars isActive barCount={5} className="shrink-0" />}

        <h1 className="font-heading text-base font-semibold truncate">
          {session.title}
        </h1>

        <Badge variant={status.variant}>{status.label}</Badge>

        {session.duration > 0 && (
          <span className="text-xs text-text-tertiary shrink-0">
            {formatDuration(session.duration)}
          </span>
        )}
      </div>

      <div className="flex items-center gap-1">
        <DropdownMenu>
          <DropdownMenuTrigger className="rounded-md p-2 hover:bg-surface-secondary transition-colors">
            <MoreHorizontal size={18} className="text-text-secondary" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>
              <Edit3 size={14} className="mr-2" /> Rename
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Download size={14} className="mr-2" /> Export
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Share2 size={14} className="mr-2" /> Share
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={onDelete}
              className="text-danger-600 hover:text-danger-700"
            >
              <Trash2 size={14} className="mr-2" /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}
