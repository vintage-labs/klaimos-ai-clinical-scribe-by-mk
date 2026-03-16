// =============================================================================
// ExportMenu — src/components/note/ExportMenu.tsx
// Dropdown with export format options and a brief confirmation toast.
// =============================================================================

import type { ExportFormat } from '@/types'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
  Button,
} from '@/components/ui'
import {
  Download,
  FileText,
  FileDown,
  Code2,
  Clipboard,
  Hospital,
} from 'lucide-react'

interface ExportMenuProps {
  onExport: (format: ExportFormat) => void
}

const EXPORT_OPTIONS: {
  format: ExportFormat
  label: string
  icon: typeof FileText
}[] = [
  { format: 'pdf', label: 'Export as PDF', icon: FileDown },
  { format: 'docx', label: 'Export as Word', icon: FileText },
  { format: 'markdown', label: 'Export as Markdown', icon: Code2 },
  { format: 'clipboard', label: 'Copy to Clipboard', icon: Clipboard },
  { format: 'ehr', label: 'Send to EHR', icon: Hospital },
]

export function ExportMenu({ onExport }: ExportMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-1.5">
          <Download size={13} />
          Export
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Export note</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {EXPORT_OPTIONS.map(({ format, label, icon: Icon }) => (
          <DropdownMenuItem
            key={format}
            onClick={() => onExport(format)}
          >
            <Icon size={14} className="mr-2 text-text-tertiary" />
            {label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
