// =============================================================================
// FileUpload — src/components/context/FileUpload.tsx
// Drag-and-drop file upload with file list display.
// =============================================================================

import { useCallback, useRef, useState } from 'react'
import { Button } from '@/components/ui'
import { cn } from '@/lib/utils'
import { appConfig } from '@/config/app-config'
import { Upload, FileText, Image, File as FileIcon, X } from 'lucide-react'

const ACCEPTED_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/jpeg',
  'image/png',
  'text/plain',
]

const ACCEPTED_EXTENSIONS = '.pdf,.doc,.docx,.jpg,.jpeg,.png,.txt'

interface FileUploadProps {
  files: File[]
  onFilesChange: (files: File[]) => void
}

function getFileIcon(file: File) {
  if (file.type === 'application/pdf') return FileText
  if (file.type.startsWith('image/')) return Image
  return FileIcon
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function truncateFileName(name: string, maxLength = 30): string {
  if (name.length <= maxLength) return name
  const ext = name.split('.').pop() ?? ''
  const base = name.slice(0, maxLength - ext.length - 4)
  return `${base}...${ext ? `.${ext}` : ''}`
}

export function FileUpload({ files, onFilesChange }: FileUploadProps) {
  const [isDragOver, setIsDragOver] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const validateAndAddFiles = useCallback(
    (incoming: FileList | File[]) => {
      setError(null)
      const newFiles: File[] = []

      for (const file of Array.from(incoming)) {
        if (!ACCEPTED_TYPES.includes(file.type)) {
          setError(`"${file.name}" is not a supported file type.`)
          continue
        }
        if (file.size > appConfig.maxFileUploadSize) {
          setError(`"${file.name}" exceeds the 10 MB file size limit.`)
          continue
        }
        // Skip duplicates by name+size
        const isDuplicate = files.some(
          (f) => f.name === file.name && f.size === file.size
        )
        if (!isDuplicate) {
          newFiles.push(file)
        }
      }

      if (newFiles.length > 0) {
        onFilesChange([...files, ...newFiles])
      }
    },
    [files, onFilesChange]
  )

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragOver(false)
      if (e.dataTransfer.files.length > 0) {
        validateAndAddFiles(e.dataTransfer.files)
      }
    },
    [validateAndAddFiles]
  )

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files.length > 0) {
        validateAndAddFiles(e.target.files)
      }
      // Reset input so the same file can be re-selected
      e.target.value = ''
    },
    [validateAndAddFiles]
  )

  const handleRemove = useCallback(
    (index: number) => {
      onFilesChange(files.filter((_, i) => i !== index))
    },
    [files, onFilesChange]
  )

  return (
    <div className="flex flex-col gap-3">
      <label className="text-sm font-medium text-text-primary">
        File Uploads
      </label>

      {/* ── Drop zone ──────────────────────────────────────────────────── */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={cn(
          'flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-4 py-8 cursor-pointer transition-colors',
          isDragOver
            ? 'border-primary-400 bg-primary-50'
            : 'border-border hover:border-primary-300 hover:bg-surface-secondary'
        )}
      >
        <Upload
          size={24}
          className={cn(
            'transition-colors',
            isDragOver ? 'text-primary-600' : 'text-text-tertiary'
          )}
        />
        <p className="text-sm text-text-secondary text-center">
          <span className="font-medium text-primary-600">Click to upload</span>
          {' '}or drag and drop
        </p>
        <p className="text-xs text-text-tertiary">
          PDF, DOC, DOCX, JPG, PNG, TXT (max 10 MB)
        </p>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={ACCEPTED_EXTENSIONS}
          onChange={handleInputChange}
          className="hidden"
        />
      </div>

      {/* ── Error message ──────────────────────────────────────────────── */}
      {error && (
        <p className="text-xs text-danger-600">{error}</p>
      )}

      {/* ── Uploaded files list ────────────────────────────────────────── */}
      {files.length > 0 && (
        <ul className="flex flex-col gap-2">
          {files.map((file, index) => {
            const Icon = getFileIcon(file)
            return (
              <li
                key={`${file.name}-${file.size}-${index}`}
                className="flex items-center gap-3 rounded-md border border-border bg-surface px-3 py-2"
              >
                <Icon size={16} className="shrink-0 text-text-tertiary" />
                <div className="flex flex-col min-w-0 flex-1">
                  <span className="text-sm font-medium truncate">
                    {truncateFileName(file.name)}
                  </span>
                  <span className="text-xs text-text-tertiary">
                    {formatFileSize(file.size)}
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => handleRemove(index)}
                  className="shrink-0 text-text-tertiary hover:text-danger-600"
                >
                  <X size={14} />
                </Button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
