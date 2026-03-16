// =============================================================================
// TemplateEditor — src/components/template/TemplateEditor.tsx
// Three-mode template editor: Direct Structure, Edit Example, and Chat.
// =============================================================================

import { useState, useCallback, useMemo } from 'react'
import type { Template, TemplateCategory } from '@/types'
import { cn } from '@/lib/utils'
import { parseTemplate, renderTemplatePreview, validateTemplate } from '@/lib/template-parser'
import {
  Button,
  Input,
  Textarea,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  Select,
  Label,
  Badge,
  ScrollArea,
} from '@/components/ui'
import { Send, AlertCircle } from 'lucide-react'

// ── Category options ──────────────────────────────────────────────────────

const categoryOptions: { value: string; label: string }[] = [
  { value: 'general', label: 'General' },
  { value: 'psychiatry', label: 'Psychiatry' },
  { value: 'therapy', label: 'Therapy' },
  { value: 'pediatrics', label: 'Pediatrics' },
  { value: 'surgery', label: 'Surgery' },
  { value: 'internal-medicine', label: 'Internal Medicine' },
  { value: 'emergency', label: 'Emergency' },
  { value: 'dermatology', label: 'Dermatology' },
  { value: 'cardiology', label: 'Cardiology' },
  { value: 'custom', label: 'Custom' },
]

// ── Props ──────────────────────────────────────────────────────────────────

interface TemplateEditorProps {
  template?: Template
  onSave: (template: Partial<Template>) => void
  onCancel: () => void
}

// ── Component ─────────────────────────────────────────────────────────────

export function TemplateEditor({ template, onSave, onCancel }: TemplateEditorProps) {
  const [name, setName] = useState(template?.name ?? '')
  const [description, setDescription] = useState(template?.description ?? '')
  const [category, setCategory] = useState<TemplateCategory>(template?.category ?? 'general')

  // Direct Structure mode raw text
  const [rawText, setRawText] = useState(() => {
    if (template?.sections.length) {
      return renderTemplatePreview(template.sections)
    }
    return '## Section Name\nType your template content here.\n\nUse [placeholder], (AI instruction), and "verbatim text" syntax.'
  })

  // Edit Example mode
  const [exampleText, setExampleText] = useState(() => {
    if (template) {
      return generateExampleFromTemplate(template)
    }
    return 'Write an example of your desired note output here...'
  })

  // Chat mode
  const [chatInput, setChatInput] = useState('')
  const [chatMessages, setChatMessages] = useState<
    { role: 'user' | 'ai'; content: string }[]
  >([])

  // ── Parsed preview ──────────────────────────────────────────────────

  const parsedSections = useMemo(() => parseTemplate(rawText), [rawText])
  const validation = useMemo(() => validateTemplate(parsedSections), [parsedSections])

  // ── Handlers ────────────────────────────────────────────────────────

  const handleSave = useCallback(() => {
    const sections = parseTemplate(rawText)
    onSave({
      name: name || 'Untitled Template',
      description,
      category,
      sections,
      creator: template?.creator ?? 'user',
    })
  }, [name, description, category, rawText, template, onSave])

  const handleChatSend = useCallback(() => {
    if (!chatInput.trim()) return
    const userMsg = chatInput.trim()
    setChatMessages((prev) => [...prev, { role: 'user', content: userMsg }])
    setChatInput('')

    // Mock AI response
    setTimeout(() => {
      setChatMessages((prev) => [
        ...prev,
        {
          role: 'ai',
          content: `Based on your description, here is a template structure:\n\n## ${name || 'Section 1'}\n[patient name] presents with [chief complaint].\n(Summarize findings from the transcript)\n\n## Assessment\n(Provide clinical assessment)\n\n## Plan\n(List treatment plan items)\n"Patient was counseled on the treatment plan and agrees to follow-up."`,
        },
      ])
    }, 800)
  }, [chatInput, name])

  // ── Render ──────────────────────────────────────────────────────────

  return (
    <div className="flex flex-col h-full gap-4">
      {/* Top fields */}
      <div className="space-y-3">
        <div>
          <Label htmlFor="template-name" className="text-xs mb-1 block">
            Template Name
          </Label>
          <Input
            id="template-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. SOAP Note, Intake Assessment..."
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="template-category" className="text-xs mb-1 block">
              Category
            </Label>
            <Select
              id="template-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as TemplateCategory)}
              options={categoryOptions}
            />
          </div>
          <div>
            <Label htmlFor="template-desc" className="text-xs mb-1 block">
              Description
            </Label>
            <Input
              id="template-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description..."
            />
          </div>
        </div>
      </div>

      {/* Editor modes */}
      <Tabs defaultValue="structure" className="flex-1 flex flex-col min-h-0">
        <TabsList>
          <TabsTrigger value="structure">Direct Structure</TabsTrigger>
          <TabsTrigger value="example">Edit Example</TabsTrigger>
          <TabsTrigger value="chat">Chat</TabsTrigger>
        </TabsList>

        {/* ── Direct Structure ──────────────────────────────────────── */}
        <TabsContent value="structure" className="flex-1 flex flex-col min-h-0">
          <div className="flex flex-1 gap-3 min-h-0">
            {/* Editor pane */}
            <div className="flex-1 flex flex-col min-h-0">
              <p className="text-[10px] text-text-tertiary mb-1">
                Use ## for sections, [brackets] for placeholders, (parens) for AI
                instructions, &quot;quotes&quot; for verbatim text.
              </p>
              <Textarea
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                className="flex-1 min-h-[200px] font-mono text-xs resize-none"
                placeholder="## Subjective&#10;[patient name] presents with [chief complaint].&#10;(Summarize history of present illness)"
              />
            </div>

            {/* Preview pane */}
            <div className="flex-1 flex flex-col min-h-0 border border-border rounded-md overflow-hidden">
              <div className="bg-surface-secondary px-3 py-1.5 border-b border-border">
                <span className="text-[10px] font-medium text-text-secondary uppercase tracking-wider">
                  Preview
                </span>
              </div>
              <ScrollArea className="flex-1 p-3 overflow-y-auto" maxHeight="300px">
                {parsedSections.length === 0 ? (
                  <p className="text-xs text-text-tertiary italic">
                    Start typing to see a preview...
                  </p>
                ) : (
                  <div className="space-y-3">
                    {parsedSections.map((section) => (
                      <div key={section.id}>
                        <h4 className="font-heading text-xs font-semibold border-b border-border pb-1 mb-1">
                          {section.name}
                        </h4>
                        <div className="text-xs leading-relaxed">
                          {section.components.map((c, i) => {
                            switch (c.type) {
                              case 'placeholder':
                                return (
                                  <span
                                    key={i}
                                    className="inline-flex items-center rounded bg-blue-50 px-1 py-0.5 text-[10px] font-medium text-blue-700 ring-1 ring-inset ring-blue-200"
                                  >
                                    [{c.content}]
                                  </span>
                                )
                              case 'instruction':
                                return (
                                  <span
                                    key={i}
                                    className="text-purple-600 italic text-[10px]"
                                  >
                                    ({c.content})
                                  </span>
                                )
                              case 'verbatim':
                                return (
                                  <span
                                    key={i}
                                    className="rounded bg-emerald-50 px-1 py-0.5 text-[10px] text-emerald-700 ring-1 ring-inset ring-emerald-200"
                                  >
                                    &ldquo;{c.content}&rdquo;
                                  </span>
                                )
                              default:
                                return (
                                  <span key={i} className="whitespace-pre-wrap">
                                    {c.content}
                                  </span>
                                )
                            }
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </ScrollArea>

              {/* Validation errors */}
              {!validation.valid && (
                <div className="border-t border-border px-3 py-2 bg-danger-50">
                  {validation.errors.map((err, i) => (
                    <p key={i} className="flex items-center gap-1 text-[10px] text-danger-600">
                      <AlertCircle size={10} />
                      {err}
                    </p>
                  ))}
                </div>
              )}
            </div>
          </div>
        </TabsContent>

        {/* ── Edit Example ──────────────────────────────────────────── */}
        <TabsContent value="example" className="flex-1 flex flex-col min-h-0">
          <p className="text-[10px] text-text-tertiary mb-1">
            Write a completed example of your ideal note. The AI will learn the
            structure from your example.
          </p>
          <Textarea
            value={exampleText}
            onChange={(e) => setExampleText(e.target.value)}
            className="flex-1 min-h-[250px] text-sm resize-none"
            placeholder="Write an example note here..."
          />
        </TabsContent>

        {/* ── Chat ──────────────────────────────────────────────────── */}
        <TabsContent value="chat" className="flex-1 flex flex-col min-h-0">
          <ScrollArea className="flex-1 overflow-y-auto" maxHeight="300px">
            {chatMessages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full py-8 text-center">
                <p className="text-sm text-text-secondary">
                  Describe what kind of template you need and the AI will help
                  create one.
                </p>
                <p className="text-xs text-text-tertiary mt-1">
                  e.g. &quot;I need a therapy progress note with sections for mood, interventions, and homework&quot;
                </p>
              </div>
            ) : (
              <div className="space-y-3 py-2">
                {chatMessages.map((msg, i) => (
                  <div
                    key={i}
                    className={cn(
                      'rounded-lg px-3 py-2 text-sm max-w-[85%]',
                      msg.role === 'user'
                        ? 'ml-auto bg-primary-600 text-white'
                        : 'bg-surface-secondary text-text-primary',
                    )}
                  >
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
          <div className="flex gap-2 pt-2 border-t border-border">
            <Input
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Describe your template..."
              onKeyDown={(e) => e.key === 'Enter' && handleChatSend()}
            />
            <Button size="icon" onClick={handleChatSend} disabled={!chatInput.trim()}>
              <Send size={16} />
            </Button>
          </div>
        </TabsContent>
      </Tabs>

      {/* Bottom actions */}
      <div className="flex justify-end gap-2 pt-2 border-t border-border">
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button onClick={handleSave} disabled={!name.trim()}>
          {template ? 'Save Changes' : 'Create Template'}
        </Button>
      </div>
    </div>
  )
}

// ── Utility ───────────────────────────────────────────────────────────────

function generateExampleFromTemplate(template: Template): string {
  return template.sections
    .map((section) => {
      const heading = `## ${section.name}`
      const body = section.components
        .map((c) => {
          switch (c.type) {
            case 'placeholder':
              return `[${c.content}]`
            case 'instruction':
              return `(${c.content})`
            case 'verbatim':
              return c.content
            default:
              return c.content
          }
        })
        .join('')
      return `${heading}\n${body}`
    })
    .join('\n\n')
}
