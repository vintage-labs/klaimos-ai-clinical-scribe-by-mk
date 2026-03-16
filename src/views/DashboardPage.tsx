import { useCallback, useEffect, useMemo, useRef } from 'react'
import { useSessionStore } from '@/stores/session.store'
import { useAudioStore } from '@/stores/audio.store'
import { useNoteStore } from '@/stores/note.store'
import { useTemplateStore } from '@/stores/template.store'
import { useCodingStore } from '@/stores/coding.store'
import { useAudioRecorder, useTranscription, useTimer } from '@/hooks'
import { featureFlags } from '@/config/feature-flags'
import { Orb } from '@/components/brand'
import { Tabs, TabsList, TabsTrigger, TabsContent, Button } from '@/components/ui'
import { RecordingControls, ConsentCheckbox, DictationToggle } from '@/components/session'
import { TranscriptPanel } from '@/components/transcription'
import { NoteContent, NoteToolbar } from '@/components/note'
import { TemplatePicker } from '@/components/template'
import { ContextTab } from '@/components/context'
import { CodingPanel } from '@/components/coding'
import { AskAIBar } from '@/components/ask-ai'

export function DashboardPage() {
  const allSessions = useSessionStore((s) => s.sessions)
  const activeSessionId = useSessionStore((s) => s.activeSessionId)
  const activeSession = useMemo(
    () => allSessions.find((s) => s.id === activeSessionId),
    [allSessions, activeSessionId],
  )
  const updateSession = useSessionStore((s) => s.updateSession)

  const consentGiven = useAudioStore((s) => s.consentGiven)
  const setConsentGiven = useAudioStore((s) => s.setConsentGiven)
  const isDictation = useAudioStore((s) => s.isDictation)
  const setDictation = useAudioStore((s) => s.setDictation)
  const addCheckpoint = useAudioStore((s) => s.addCheckpoint)
  const clearCheckpoints = useAudioStore((s) => s.clearCheckpoints)

  // Note store
  const currentNote = useNoteStore((s) => s.currentNote)
  const isGenerating = useNoteStore((s) => s.isGenerating)
  const voicePreset = useNoteStore((s) => s.voicePreset)
  const customVoice = useNoteStore((s) => s.customVoice)
  const noteQuality = useNoteStore((s) => s.quality)
  const lastExportMessage = useNoteStore((s) => s.lastExportMessage)
  const generateNote = useNoteStore((s) => s.generateNote)
  const setVoicePreset = useNoteStore((s) => s.setVoicePreset)
  const setCustomVoice = useNoteStore((s) => s.setCustomVoice)
  const setNoteQuality = useNoteStore((s) => s.setQuality)
  const updateNoteSection = useNoteStore((s) => s.updateNoteSection)
  const exportNote = useNoteStore((s) => s.exportNote)
  const setExportFormat = useNoteStore((s) => s.setExportFormat)

  // Coding store
  const codingSuggestedCodes = useCodingStore((s) => s.suggestedCodes)
  const generateCodes = useCodingStore((s) => s.generateCodes)

  // Template store
  const templates = useTemplateStore((s) => s.templates)
  const loadTemplates = useTemplateStore((s) => s.loadTemplates)

  const timer = useTimer()
  const recorder = useAudioRecorder(addCheckpoint)
  const sessionId = activeSession?.id ?? ''
  const isActivelyRecording = recorder.isRecording && !recorder.isPaused
  const { segments, isProcessing, transcribeAudio } = useTranscription(sessionId, isActivelyRecording)

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleStart = useCallback(async () => {
    if (!activeSession) return
    clearCheckpoints()
    await recorder.start(activeSession.id)
    timer.reset()
    timer.start()
    updateSession(activeSession.id, { status: 'recording' })
  }, [activeSession, recorder, timer, updateSession, clearCheckpoints])

  const handleStop = useCallback(async () => {
    if (!activeSession) return
    const audioBlob = recorder.stop()
    timer.stop()

    if (featureFlags.useRealTranscription && audioBlob && audioBlob.size > 0) {
      // Real mode: send audio to ElevenLabs STT
      updateSession(activeSession.id, { status: 'transcribing', duration: timer.seconds })
      const realSegments = await transcribeAudio(audioBlob)
      updateSession(activeSession.id, {
        status: 'completed',
        duration: timer.seconds,
        transcript: realSegments,
      })
    } else {
      // Mock mode: use pre-scripted segments
      updateSession(activeSession.id, {
        status: 'completed',
        duration: timer.seconds,
        transcript: segments,
      })
    }
  }, [activeSession, recorder, timer, updateSession, segments, transcribeAudio])

  const handlePause = useCallback(() => {
    recorder.pause()
    timer.stop()
    if (activeSession) {
      updateSession(activeSession.id, { status: 'paused' })
    }
  }, [activeSession, recorder, timer, updateSession])

  const handleResume = useCallback(() => {
    recorder.resume()
    timer.start()
    if (activeSession) {
      updateSession(activeSession.id, { status: 'recording' })
    }
  }, [activeSession, recorder, timer, updateSession])

  const handleGenerateNote = useCallback(async () => {
    if (!activeSession) return
    await generateNote(activeSession.id)
  }, [activeSession, generateNote])

  const handleRegenerate = useCallback(async () => {
    if (!activeSession) return
    await generateNote(activeSession.id)
  }, [activeSession, generateNote])

  const handleExport = useCallback(
    (format: import('@/types').ExportFormat) => {
      setExportFormat(format)
      setTimeout(() => exportNote(), 0)
    },
    [setExportFormat, exportNote],
  )

  const handleTemplateSelect = useCallback(
    (template: import('@/types').Template) => {
      if (!activeSession) return
      updateSession(activeSession.id, { templateId: template.id })
    },
    [activeSession, updateSession],
  )

  // ── Auto-generate codes when a note is generated ─────────────────────────
  const prevNoteIdRef = useRef<string | null>(null)
  useEffect(() => {
    if (
      currentNote &&
      currentNote.id !== prevNoteIdRef.current &&
      codingSuggestedCodes.length === 0
    ) {
      prevNoteIdRef.current = currentNote.id
      generateCodes(currentNote.sessionId)
    }
  }, [currentNote, codingSuggestedCodes.length, generateCodes])

  // ── Load templates on mount ──────────────────────────────────────────────
  useEffect(() => {
    if (templates.length === 0) loadTemplates()
  }, [templates.length, loadTemplates])

  // ── Empty state: no session selected ──────────────────────────────────────

  if (!activeSession) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 p-8">
        <Orb state="idle" size="lg" />
        <h2 className="font-heading text-xl font-semibold">Welcome to Klaimos.ai</h2>
        <p className="text-sm text-text-secondary text-center max-w-md">
          Select a session from the list or create a new one to start recording,
          transcribing, and generating clinical notes.
        </p>
      </div>
    )
  }

  // ── Active session view ───────────────────────────────────────────────────

  return (
    <div className="flex h-full flex-col">
      {/* ── Recording controls bar ─────────────────────────────────────── */}
      <div className="border-b border-slate-200 bg-white px-4 py-2 flex flex-col gap-1.5">
        {activeSession.status !== 'completed' && (
          <div className="flex items-center gap-3 overflow-x-auto">
            {!recorder.isRecording && (
              <ConsentCheckbox
                checked={consentGiven}
                onCheckedChange={setConsentGiven}
              />
            )}
            <div className="h-4 w-px bg-border" />
            <DictationToggle
              isDictation={isDictation}
              onToggle={setDictation}
            />
            <div className="h-4 w-px bg-border" />
            <RecordingControls
              isRecording={recorder.isRecording}
              isPaused={recorder.isPaused}
              audioLevel={recorder.audioLevel}
              seconds={timer.seconds}
              canStart={consentGiven}
              onStart={handleStart}
              onStop={handleStop}
              onPause={handlePause}
              onResume={handleResume}
              error={recorder.error}
            />
          </div>
        )}

        {activeSession.status !== 'completed' && templates.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-text-secondary shrink-0">
              Template:
            </span>
            <div className="max-w-xs">
              <TemplatePicker
                selectedId={activeSession.templateId}
                onSelect={handleTemplateSelect}
              />
            </div>
          </div>
        )}

        {activeSession.status === 'completed' && !recorder.isRecording && (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span>Completed</span>
              <span className="text-slate-300">·</span>
              <span>{activeSession.transcript.length} segments</span>
            </div>
            {templates.length > 0 && (
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-slate-400">Template:</span>
                <div className="max-w-xs">
                  <TemplatePicker
                    selectedId={activeSession.templateId}
                    onSelect={handleTemplateSelect}
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Tab panels ─────────────────────────────────────────────────── */}
      <Tabs defaultValue="transcript" className="flex flex-1 flex-col overflow-hidden">
        <div className="border-b border-slate-200 px-4">
          <TabsList>
            <TabsTrigger value="notes">Notes</TabsTrigger>
            <TabsTrigger value="transcript">Transcript</TabsTrigger>
            <TabsTrigger value="context">Context</TabsTrigger>
            <TabsTrigger value="coding">Coding</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="notes" className="flex-1 px-5 py-4 overflow-auto">
          <div className="flex flex-col gap-4">
            {activeSession.status === 'new' && !currentNote && (
              <div className="rounded-lg border border-border p-8 text-center">
                <Orb state="idle" size="lg" className="mx-auto mb-4" />
                <h3 className="font-heading text-lg font-semibold mb-2">
                  Clinical Note
                </h3>
                <p className="text-sm text-text-secondary max-w-md mx-auto">
                  Start a recording to generate a clinical note from the
                  transcript. Select a template above to structure your note.
                </p>
              </div>
            )}

            {(activeSession.status === 'recording' ||
              activeSession.status === 'paused' ||
              activeSession.status === 'transcribing') &&
              !currentNote && (
                <div className="rounded-lg border border-border p-8 text-center">
                  <Orb state="listening" size="lg" className="mx-auto mb-4" />
                  <h3 className="font-heading text-lg font-semibold mb-2">
                    Recording in Progress
                  </h3>
                  <p className="text-sm text-text-secondary max-w-md mx-auto">
                    The clinical note will be generated when the recording is
                    complete. You can select or change the template while
                    recording.
                  </p>
                </div>
              )}

            {activeSession.status === 'completed' &&
              !currentNote &&
              !isGenerating && (
                <div className="rounded-lg border border-border p-8 text-center">
                  <Orb state="idle" size="lg" className="mx-auto mb-4" />
                  <h3 className="font-heading text-lg font-semibold mb-3">
                    Ready to Generate Note
                  </h3>
                  <p className="text-sm text-text-secondary max-w-md mx-auto mb-5">
                    {activeSession.transcript.length > 0
                      ? `${activeSession.transcript.length} transcript segments are ready for note generation.`
                      : 'No transcript segments found. Generate a note with default content.'}
                  </p>
                  <Button onClick={handleGenerateNote} size="lg">
                    Generate Clinical Note
                  </Button>
                </div>
              )}

            {isGenerating && (
              <div className="rounded-lg border border-border p-8 text-center">
                <Orb state="thinking" size="lg" className="mx-auto mb-4" />
                <h3 className="font-heading text-lg font-semibold mb-2">
                  Generating Note...
                </h3>
                <p className="text-sm text-text-secondary max-w-md mx-auto">
                  Analysing transcript and applying template structure.
                  This typically takes a few seconds.
                </p>
              </div>
            )}

            {currentNote && !isGenerating && (
              <>
                <NoteToolbar
                  voicePreset={voicePreset}
                  customVoice={customVoice}
                  quality={noteQuality}
                  onVoiceChange={setVoicePreset}
                  onCustomVoiceChange={setCustomVoice}
                  onQualityChange={setNoteQuality}
                  onExport={handleExport}
                  onRegenerate={handleRegenerate}
                  isGenerating={isGenerating}
                  exportMessage={lastExportMessage}
                />
                <NoteContent
                  note={currentNote}
                  onSectionUpdate={updateNoteSection}
                />
              </>
            )}
          </div>
        </TabsContent>

        <TabsContent value="transcript" className="flex-1 overflow-hidden">
          <div className="h-full px-4 pt-2">
            <TranscriptPanel
              segments={
                recorder.isRecording
                  ? segments
                  : activeSession.transcript
              }
              isRecording={recorder.isRecording}
              isProcessing={isProcessing}
            />
          </div>
        </TabsContent>

        <TabsContent value="context" className="flex-1 px-5 py-4 overflow-auto">
          <ContextTab sessionId={activeSession.id} />
        </TabsContent>

        <TabsContent value="coding" className="flex-1 px-5 py-4 overflow-auto">
          <CodingPanel sessionId={activeSession.id} />
        </TabsContent>
      </Tabs>

      {/* ── Ask Medical AI bar ───────────────────────────────────────── */}
      <AskAIBar />
    </div>
  )
}
