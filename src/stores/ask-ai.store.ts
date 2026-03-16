// =============================================================================
// Ask AI Store — src/stores/ask-ai.store.ts
// Manages the "Ask Medical AI" assistant chat, message history, and actions.
// =============================================================================

import { create } from 'zustand'
import { featureFlags } from '@/config/feature-flags'
import { useNoteStore } from '@/stores/note.store'
import { useSessionStore } from '@/stores/session.store'
import { useAuthStore } from '@/stores/auth.store'

// ── Types ─────────────────────────────────────────────────────────────────────

export interface AIAction {
  id: string
  type: 'copy' | 'add-to-note' | 'replace-note' | 'new-tab' | 'thumbs-up' | 'thumbs-down'
  label: string
}

export interface AskAIMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
  actions?: AIAction[]
}

interface AskAIState {
  messages: AskAIMessage[]
  isThinking: boolean
  actionsUsed: number
  actionsLimit: number
  isOpen: boolean

  // Actions
  sendMessage: (content: string) => Promise<void>
  clearMessages: () => void
  toggleOpen: () => void
  setOpen: (open: boolean) => void
  performAction: (messageId: string, actionType: AIAction['type']) => void
}

// ── Mock response generator ───────────────────────────────────────────────────

function generateMockResponse(userMessage: string): { content: string; actions: AIAction[] } {
  const msg = userMessage.toLowerCase()

  const baseActions: AIAction[] = [
    { id: crypto.randomUUID(), type: 'copy', label: 'Copy' },
    { id: crypto.randomUUID(), type: 'add-to-note', label: 'Add to Note' },
    { id: crypto.randomUUID(), type: 'thumbs-up', label: 'Helpful' },
    { id: crypto.randomUUID(), type: 'thumbs-down', label: 'Not Helpful' },
  ]

  if (msg.includes('split') || msg.includes('separate')) {
    return {
      content:
        'I can help split this note into separate documents. Based on the current note structure, I suggest splitting into:\n\n' +
        '1. **Clinical Summary** - Chief complaint, HPI, and assessment\n' +
        '2. **Examination Findings** - Physical exam and vital signs\n' +
        '3. **Treatment Plan** - Medications, follow-up, and patient instructions\n\n' +
        'Would you like me to proceed with this split?',
      actions: [
        ...baseActions,
        { id: crypto.randomUUID(), type: 'replace-note', label: 'Replace Note' },
      ],
    }
  }

  if (msg.includes('referral') || msg.includes('refer')) {
    return {
      content:
        '**Referral Letter**\n\n' +
        'Dear Colleague,\n\n' +
        'I am writing to refer the above-named patient for specialist evaluation. ' +
        'The patient presented with symptoms of persistent lower back pain radiating to the left leg, ' +
        'which has been unresponsive to conservative management over the past 6 weeks.\n\n' +
        '**Relevant History:** No prior spinal surgery, negative red flags.\n' +
        '**Current Medications:** Ibuprofen 400mg TDS, Paracetamol 1g QDS.\n' +
        '**Investigations:** Lumbar X-ray unremarkable. MRI pending.\n\n' +
        'I would be grateful for your assessment and management recommendations.\n\n' +
        'Kind regards,\nDr. Smith',
      actions: [
        ...baseActions,
        { id: crypto.randomUUID(), type: 'new-tab', label: 'Open in New Tab' },
      ],
    }
  }

  if (msg.includes('billing') || msg.includes('code') || msg.includes('cpt')) {
    return {
      content:
        'Based on the current note, I suggest the following billing codes:\n\n' +
        '| Code | Description | Confidence |\n' +
        '|------|-------------|------------|\n' +
        '| **99214** | Office visit, established patient, moderate complexity | High |\n' +
        '| **M54.5** | Low back pain (ICD-10) | High |\n' +
        '| **M54.41** | Lumbago with sciatica, left side (ICD-10) | Medium |\n' +
        '| **72148** | MRI lumbar spine without contrast (CPT) | High |\n\n' +
        'Total estimated reimbursement: **$142 - $178**',
      actions: baseActions,
    }
  }

  if (msg.includes('reformat') || msg.includes('format')) {
    return {
      content:
        'I can reformat the current note in the following ways:\n\n' +
        '- **SOAP Format** - Subjective, Objective, Assessment, Plan\n' +
        '- **Problem-Oriented** - Organized by each clinical problem\n' +
        '- **Bullet Points** - Condensed format for quick review\n' +
        '- **Narrative** - Flowing prose style for detailed documentation\n\n' +
        'Which format would you prefer? I\'ll restructure the note while preserving all clinical information.',
      actions: [
        ...baseActions,
        { id: crypto.randomUUID(), type: 'replace-note', label: 'Replace Note' },
      ],
    }
  }

  if (msg.includes('bmi') || msg.includes('calculate')) {
    return {
      content:
        'Based on height 5\'10" and weight 185 lbs:\n\n' +
        '**BMI = 26.6 (Overweight)**\n\n' +
        '| Category | BMI Range |\n' +
        '|----------|----------|\n' +
        '| Underweight | < 18.5 |\n' +
        '| Normal | 18.5 - 24.9 |\n' +
        '| **Overweight** | **25.0 - 29.9** |\n' +
        '| Obese | >= 30.0 |\n\n' +
        'Recommendation: Encourage balanced diet and regular physical activity. ' +
        'Consider referral to dietitian if BMI continues to trend upward.',
      actions: baseActions,
    }
  }

  if (msg.includes('translate') || msg.includes('spanish') || msg.includes('french')) {
    const isSpanish = msg.includes('spanish') || !msg.includes('french')
    if (isSpanish) {
      return {
        content:
          '**Spanish Translation:**\n\n' +
          'Estimado paciente,\n\n' +
          'Gracias por su visita de hoy. Basado en nuestra consulta, le he recetado ' +
          'ibuprofeno 400mg tres veces al dia con las comidas. Por favor, siga tomando ' +
          'paracetamol segun sea necesario para el dolor.\n\n' +
          'Su cita de seguimiento esta programada para dentro de dos semanas. ' +
          'Si sus sintomas empeoran antes de esa fecha, por favor contacte la clinica.\n\n' +
          'Atentamente,\nDr. Smith',
        actions: [
          ...baseActions,
          { id: crypto.randomUUID(), type: 'new-tab', label: 'Open in New Tab' },
        ],
      }
    }
    return {
      content:
        '**French Translation:**\n\n' +
        'Cher patient,\n\n' +
        'Merci pour votre visite aujourd\'hui. Suite a notre consultation, je vous ai prescrit ' +
        'de l\'ibuprofene 400mg trois fois par jour pendant les repas. Veuillez continuer ' +
        'a prendre du paracetamol selon les besoins pour la douleur.\n\n' +
        'Votre rendez-vous de suivi est prevu dans deux semaines. ' +
        'Si vos symptomes s\'aggravent avant cette date, veuillez contacter la clinique.\n\n' +
        'Cordialement,\nDr. Smith',
      actions: [
        ...baseActions,
        { id: crypto.randomUUID(), type: 'new-tab', label: 'Open in New Tab' },
      ],
    }
  }

  if (msg.includes('summarize') || msg.includes('summary')) {
    return {
      content:
        '**Session Summary:**\n\n' +
        'A 45-year-old male presented with a 6-week history of progressive lower back pain ' +
        'radiating to the left lower extremity. Pain is rated 6/10, worse with prolonged sitting ' +
        'and bending. No neurological deficits on examination. Conservative management with ' +
        'NSAIDs initiated, MRI ordered to rule out disc pathology. Follow-up in 2 weeks.\n\n' +
        '**Key Points:**\n' +
        '- No red flags identified\n' +
        '- Straight leg raise positive on left at 45 degrees\n' +
        '- Referral to physiotherapy recommended',
      actions: baseActions,
    }
  }

  if (msg.includes('letter') || msg.includes('patient letter')) {
    return {
      content:
        '**Patient-Friendly Letter:**\n\n' +
        'Dear Patient,\n\n' +
        'Thank you for coming in today. Here\'s a summary of what we discussed:\n\n' +
        '**What\'s going on:** You have been experiencing back pain that travels down your left leg. ' +
        'This is likely due to irritation of a nerve in your lower back.\n\n' +
        '**What we\'re doing about it:**\n' +
        '- I\'ve prescribed anti-inflammatory medication (ibuprofen) to help with the pain\n' +
        '- We\'ve ordered an MRI scan to get a clearer picture of what\'s happening\n' +
        '- I\'d recommend seeing a physiotherapist for targeted exercises\n\n' +
        '**What to watch for:** Please come back sooner or call us if you experience numbness, ' +
        'weakness in your legs, or any bladder/bowel changes.\n\n' +
        'Your next appointment is in two weeks. Take care!\n\n' +
        'Dr. Smith',
      actions: [
        ...baseActions,
        { id: crypto.randomUUID(), type: 'new-tab', label: 'Open in New Tab' },
      ],
    }
  }

  // Default response
  return {
    content:
      'I\'m **Ask Klaimos AI**, your clinical assistant. Here are some things I can help you with:\n\n' +
      '- **Split notes** into separate documents\n' +
      '- **Write referral letters** for specialist consultations\n' +
      '- **Suggest billing codes** (CPT, ICD-10)\n' +
      '- **Reformat notes** into different clinical formats\n' +
      '- **Calculate BMI** and other clinical values\n' +
      '- **Translate** notes into Spanish, French, and more\n' +
      '- **Summarize** sessions for quick review\n' +
      '- **Write patient letters** in plain language\n\n' +
      'Try asking me something specific, or click one of the suggestion chips below!',
    actions: baseActions,
  }
}

// ── Store ─────────────────────────────────────────────────────────────────────

export const useAskAIStore = create<AskAIState>()((set, get) => ({
  messages: [],
  isThinking: false,
  actionsUsed: 0,
  actionsLimit: featureFlags.freeAIActionsLimit,
  isOpen: false,

  sendMessage: async (content: string) => {
    const { actionsUsed, actionsLimit, messages } = get()

    // Skip limit check in real mode
    if (!featureFlags.useRealAskAI && actionsUsed >= actionsLimit) return

    const userMessage: AskAIMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
    }

    set((state) => ({
      messages: [...state.messages, userMessage],
      isThinking: true,
    }))

    if (featureFlags.useRealAskAI) {
      try {
        // Build context from current note/session
        const note = useNoteStore.getState().currentNote
        const session = useSessionStore.getState().activeSession()
        const user = useAuthStore.getState().user

        const noteContent = note?.sections.map((s) => `## ${s.title}\n${s.content}`).join('\n\n')
        const transcript = session?.transcript.map((s) => `[${s.speaker}]: ${s.text}`).join('\n')

        const chatMessages = [...messages, userMessage].map((m) => ({
          role: m.role,
          content: m.content,
        }))

        const response = await fetch('/api/ask-ai', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: chatMessages,
            context: {
              noteContent,
              transcript,
              sessionTitle: session?.title,
            },
            engine: user?.preferences?.aiEngine ?? 'gpt-4',
          }),
        })

        if (!response.ok) throw new Error(`API error: ${response.status}`)

        const data = await response.json()

        const baseActions: AIAction[] = [
          { id: crypto.randomUUID(), type: 'copy', label: 'Copy' },
          { id: crypto.randomUUID(), type: 'add-to-note', label: 'Add to Note' },
          { id: crypto.randomUUID(), type: 'thumbs-up', label: 'Helpful' },
          { id: crypto.randomUUID(), type: 'thumbs-down', label: 'Not Helpful' },
        ]

        const assistantMessage: AskAIMessage = {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: data.content ?? 'Sorry, I could not generate a response.',
          timestamp: new Date().toISOString(),
          actions: baseActions,
        }

        set((state) => ({
          messages: [...state.messages, assistantMessage],
          isThinking: false,
          actionsUsed: state.actionsUsed + 1,
        }))
        return
      } catch (err) {
        console.warn('Real Ask AI failed, falling back to mock:', err)
      }
    }

    // Mock fallback
    await new Promise((resolve) =>
      setTimeout(resolve, 1000 + Math.random() * 1000),
    )

    const response = generateMockResponse(content)

    const assistantMessage: AskAIMessage = {
      id: crypto.randomUUID(),
      role: 'assistant',
      content: response.content,
      timestamp: new Date().toISOString(),
      actions: response.actions,
    }

    set((state) => ({
      messages: [...state.messages, assistantMessage],
      isThinking: false,
      actionsUsed: state.actionsUsed + 1,
    }))
  },

  clearMessages: () =>
    set({ messages: [], isThinking: false }),

  toggleOpen: () =>
    set((state) => ({ isOpen: !state.isOpen })),

  setOpen: (open: boolean) =>
    set({ isOpen: open }),

  performAction: (messageId: string, actionType: AIAction['type']) => {
    const { messages } = get()
    const message = messages.find((m) => m.id === messageId)
    if (!message) return

    switch (actionType) {
      case 'copy':
        navigator.clipboard?.writeText(message.content).catch(() => {
          // Clipboard API may not be available
        })
        break

      case 'add-to-note': {
        const note = useNoteStore.getState().currentNote
        if (note && note.sections.length > 0) {
          // Append AI content to the last section
          const lastSection = note.sections[note.sections.length - 1]
          useNoteStore.getState().updateNoteSection(
            lastSection.id,
            lastSection.content + '\n\n' + message.content,
          )
        }
        break
      }

      case 'replace-note': {
        const currentNote = useNoteStore.getState().currentNote
        if (currentNote && currentNote.sections.length > 0) {
          // Replace first section content with AI response
          const firstSection = currentNote.sections[0]
          useNoteStore.getState().updateNoteSection(
            firstSection.id,
            message.content,
          )
        }
        break
      }

      case 'new-tab':
        // Open content in a new browser tab
        {
          const blob = new Blob([message.content], { type: 'text/plain' })
          const url = URL.createObjectURL(blob)
          window.open(url, '_blank')
        }
        break

      case 'thumbs-up':
      case 'thumbs-down':
        // Feedback acknowledged via UI confirmation
        break
    }
  },
}))
