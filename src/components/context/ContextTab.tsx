// =============================================================================
// ContextTab — src/components/context/ContextTab.tsx
// Main context panel shown in the "Context" tab of the session workspace.
// Combines free-text input, file uploads, linked sessions, and sync button.
// =============================================================================

import { useCallback, useMemo, useState } from 'react'
import { useContextStore } from '@/stores/context.store'
import { useSessionStore } from '@/stores/session.store'
import { useNoteStore } from '@/stores/note.store'
import { Separator } from '@/components/ui'
import { ContextInput } from '@/components/context/ContextInput'
import { FileUpload } from '@/components/context/FileUpload'
import { LinkedSessions } from '@/components/context/LinkedSessions'
import { SyncButton } from '@/components/context/SyncButton'

// Stable defaults to prevent unnecessary re-renders from Zustand selectors
const EMPTY_FILES: File[] = []
const EMPTY_IDS: string[] = []

interface ContextTabProps {
  sessionId: string
}

export function ContextTab({ sessionId }: ContextTabProps) {
  const [isGenerating, setIsGenerating] = useState(false)

  // Context store — use stable defaults outside selectors
  const contextText = useContextStore((s) => s.contextTexts[sessionId]) ?? ''
  const setContextText = useContextStore((s) => s.setContextText)
  const uploadedFiles = useContextStore((s) => s.uploadedFiles[sessionId]) ?? EMPTY_FILES
  const setUploadedFiles = useContextStore((s) => s.setUploadedFiles)
  const linkedSessionIds = useContextStore((s) => s.linkedSessionIds[sessionId]) ?? EMPTY_IDS
  const addLinkedSession = useContextStore((s) => s.addLinkedSession)
  const removeLinkedSession = useContextStore((s) => s.removeLinkedSession)
  const hasContext = useContextStore((s) => s.hasContext(sessionId))

  // Session store
  const sessions = useSessionStore((s) => s.sessions)

  // Note store
  const generateNote = useNoteStore((s) => s.generateNote)

  const activeSession = useMemo(
    () => sessions.find((s) => s.id === sessionId),
    [sessions, sessionId],
  )

  const hasTranscript = (activeSession?.transcript.length ?? 0) > 0

  // ── Handlers ──────────────────────────────────────────────────────────

  const handleContextTextChange = useCallback(
    (text: string) => setContextText(sessionId, text),
    [sessionId, setContextText]
  )

  const handleFilesChange = useCallback(
    (files: File[]) => setUploadedFiles(sessionId, files),
    [sessionId, setUploadedFiles]
  )

  const handleLink = useCallback(
    (linkedId: string) => addLinkedSession(sessionId, linkedId),
    [sessionId, addLinkedSession]
  )

  const handleUnlink = useCallback(
    (linkedId: string) => removeLinkedSession(sessionId, linkedId),
    [sessionId, removeLinkedSession]
  )

  const handleSync = useCallback(async () => {
    setIsGenerating(true)
    await generateNote(sessionId)
    setIsGenerating(false)
  }, [sessionId, generateNote])

  // ── Render ────────────────────────────────────────────────────────────

  return (
    <div className="flex flex-col gap-6">
      {/* ── Free-text context ──────────────────────────────────────────── */}
      <ContextInput value={contextText} onChange={handleContextTextChange} />

      <Separator />

      {/* ── File uploads ───────────────────────────────────────────────── */}
      <FileUpload files={uploadedFiles} onFilesChange={handleFilesChange} />

      <Separator />

      {/* ── Linked sessions ────────────────────────────────────────────── */}
      <LinkedSessions
        currentSessionId={sessionId}
        linkedSessionIds={linkedSessionIds}
        onLink={handleLink}
        onUnlink={handleUnlink}
        sessions={sessions}
      />

      <Separator />

      {/* ── Sync / generate button ─────────────────────────────────────── */}
      <SyncButton
        hasTranscript={hasTranscript}
        hasContext={hasContext}
        isGenerating={isGenerating}
        onClick={handleSync}
      />
    </div>
  )
}
