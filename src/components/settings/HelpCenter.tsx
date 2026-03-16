// =============================================================================
// HelpCenter — src/components/settings/HelpCenter.tsx
// Searchable help center with expandable articles and category filters.
// =============================================================================

import { useState, useMemo, useCallback } from 'react'
import { Input, Badge } from '@/components/ui'
import { cn } from '@/lib/utils'
import {
  Search,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Mic,
  FileText,
  Headphones,
  Code2,
  Users,
  Plug,
  Keyboard,
  CreditCard,
  Shield,
} from 'lucide-react'

type ArticleCategory =
  | 'Getting Started'
  | 'Recording'
  | 'Templates'
  | 'Notes'
  | 'Coding'
  | 'Patients'
  | 'EHR'
  | 'Shortcuts'
  | 'Billing'
  | 'Security'

interface HelpArticle {
  id: string
  title: string
  description: string
  category: ArticleCategory
  icon: React.ReactNode
  content: string
}

const ARTICLES: HelpArticle[] = [
  {
    id: 'help-1',
    title: 'Getting Started with Medical AI',
    description: 'Learn the basics of the platform and set up your account.',
    category: 'Getting Started',
    icon: <BookOpen size={16} />,
    content:
      'Welcome to Medical AI, your intelligent clinical scribe. This guide walks you through the initial setup process, from creating your account to configuring your specialty and preferences.\n\nStart by selecting your clinical specialty in Profile Settings. This helps the AI tailor its note generation to your field-specific terminology and documentation standards.\n\nNext, explore the Template Library to find templates that match your workflow. You can favorite templates for quick access and even create custom ones.',
  },
  {
    id: 'help-2',
    title: 'How to Record a Session',
    description: 'Step-by-step guide to recording clinical encounters.',
    category: 'Recording',
    icon: <Mic size={16} />,
    content:
      'Recording a session is simple. Navigate to the Dashboard and click "New Session" or use the keyboard shortcut Ctrl+N. Select a template and patient, then click the record button.\n\nDuring recording, the AI transcribes the conversation in real-time, identifying speakers and separating clinician dialogue from patient responses.\n\nYou can pause and resume recording at any time. When finished, click Stop to end the session and trigger note generation.',
  },
  {
    id: 'help-3',
    title: 'Understanding Templates',
    description: 'How templates work and how to create custom ones.',
    category: 'Templates',
    icon: <FileText size={16} />,
    content:
      'Templates define the structure of your clinical notes. Each template contains sections with components: [placeholders] for dynamic data, (instructions) for AI guidance, and "verbatim" text that appears as-is.\n\nBrowse the Template Library to find pre-built templates for SOAP notes, psychiatric assessments, pediatric visits, and more. You can mark templates as favorites for quick access.\n\nTo create a custom template, navigate to Templates and click "Create Template." Use the component DSL to define sections with the right mix of structure and flexibility.',
  },
  {
    id: 'help-4',
    title: 'Note Generation and Voice Settings',
    description: 'Configure AI voice style and note quality.',
    category: 'Notes',
    icon: <Headphones size={16} />,
    content:
      'After recording, the AI generates clinical notes based on your selected template and voice preset. Voice presets control the tone and level of detail: "Brief" for concise notes, "Goldilocks" for balanced output, and "Detailed" for comprehensive documentation.\n\nYou can also configure quality tiers: "Fast" for quick drafts and "Best" for higher-quality notes with more nuanced clinical language.\n\nReview generated notes in the Note panel. You can edit any section, regenerate specific parts, or copy the full note to your clipboard.',
  },
  {
    id: 'help-5',
    title: 'Clinical Coding Guide',
    description: 'Understanding ICD-10, CPT, and SNOMED code suggestions.',
    category: 'Coding',
    icon: <Code2 size={16} />,
    content:
      'The Clinical Coding feature suggests relevant ICD-10, CPT, and SNOMED codes based on your session transcript and generated notes. Each suggestion includes a relevance score and brief rationale.\n\nCodes are organized by code set and sorted by relevance. Click on any code to see its full description, inclusion/exclusion criteria, and related codes.\n\nYou can accept, reject, or modify suggested codes before exporting them to your billing system or EHR.',
  },
  {
    id: 'help-6',
    title: 'Patient Management',
    description: 'Managing patient profiles, progress, and treatment plans.',
    category: 'Patients',
    icon: <Users size={16} />,
    content:
      'The Patients section lets you maintain detailed profiles for each patient, including demographics, consent status, and clinical history. Progress metrics track outcomes over time with visual charts.\n\nTreatment plans can be created with specific goals, interventions, and target dates. Track goal completion, monitor progress, and update plans as clinical needs evolve.\n\nAll patient data is encrypted and access-controlled. Only authorized team members can view patient records.',
  },
  {
    id: 'help-7',
    title: 'EHR Integration Setup',
    description: 'Connect your Electronic Health Record system.',
    category: 'EHR',
    icon: <Plug size={16} />,
    content:
      'Medical AI integrates with major EHR systems including Epic, Cerner, Athena Health, Best Practice, and Medical Director. Navigate to Settings > EHR to manage connections.\n\nFor each connection, configure sync direction (push, pull, or bidirectional) and field mappings to ensure data flows correctly between systems.\n\nThe Magic Paste feature auto-detects clinical data from your notes and formats it for easy pasting into EHR fields, reducing double-entry and transcription errors.',
  },
  {
    id: 'help-8',
    title: 'Keyboard Shortcuts',
    description: 'Speed up your workflow with keyboard shortcuts.',
    category: 'Shortcuts',
    icon: <Keyboard size={16} />,
    content:
      'Keyboard shortcuts help you navigate and operate the platform efficiently. Here are the most common shortcuts:\n\nCtrl+N: New session | Ctrl+S: Save | Ctrl+R: Start/stop recording | Ctrl+G: Generate note | Ctrl+E: Export note | Ctrl+/: Toggle sidebar\n\nYou can enable or disable keyboard shortcuts in Profile Settings. All shortcuts use Ctrl on Windows/Linux and Cmd on macOS.',
  },
  {
    id: 'help-9',
    title: 'Billing and Plans',
    description: 'Understanding subscription tiers and billing.',
    category: 'Billing',
    icon: <CreditCard size={16} />,
    content:
      'Medical AI offers four subscription tiers: Free (5 AI actions/month), Plus ($29/month for unlimited actions), Pro ($59/month with EHR integration and coding), and Team ($99/month with collaboration features).\n\nUpgrade or downgrade at any time from Settings > Billing. Changes take effect at the start of the next billing cycle.\n\nView billing history and download invoices from the same page. All payments are processed securely via Stripe.',
  },
  {
    id: 'help-10',
    title: 'Privacy and Security',
    description: 'How we protect your data and ensure HIPAA compliance.',
    category: 'Security',
    icon: <Shield size={16} />,
    content:
      'Medical AI is built with security first. All data is encrypted at rest (AES-256) and in transit (TLS 1.3). We are fully HIPAA-compliant and maintain a BAA with all customers.\n\nTwo-factor authentication adds an extra layer of account security. Session timeouts automatically log you out after a period of inactivity.\n\nData retention policies let you control how long session data is stored. You can export or delete all your data at any time from Settings > Data Retention.',
  },
]

const ALL_CATEGORIES: ArticleCategory[] = [
  'Getting Started',
  'Recording',
  'Templates',
  'Notes',
  'Coding',
  'Patients',
  'EHR',
  'Shortcuts',
  'Billing',
  'Security',
]

const CATEGORY_COLORS: Record<ArticleCategory, string> = {
  'Getting Started': 'bg-primary-100 text-primary-700',
  Recording: 'bg-red-100 text-red-700',
  Templates: 'bg-blue-100 text-blue-700',
  Notes: 'bg-purple-100 text-purple-700',
  Coding: 'bg-amber-100 text-amber-700',
  Patients: 'bg-emerald-100 text-emerald-700',
  EHR: 'bg-orange-100 text-orange-700',
  Shortcuts: 'bg-slate-100 text-slate-700',
  Billing: 'bg-pink-100 text-pink-700',
  Security: 'bg-teal-100 text-teal-700',
}

export function HelpCenter() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<ArticleCategory | null>(null)
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const filteredArticles = useMemo(() => {
    return ARTICLES.filter((article) => {
      const matchesSearch =
        !searchQuery ||
        article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        article.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        article.content.toLowerCase().includes(searchQuery.toLowerCase())

      const matchesCategory = !selectedCategory || article.category === selectedCategory

      return matchesSearch && matchesCategory
    })
  }, [searchQuery, selectedCategory])

  const toggleExpand = useCallback((id: string) => {
    setExpandedId((prev) => (prev === id ? null : id))
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-heading text-lg font-semibold text-text-primary">
          Help Center
        </h3>
        <p className="text-sm text-text-secondary">
          Find answers, guides, and tips for using Medical AI effectively.
        </p>
      </div>

      {/* ── Search ────────────────────────────────────────────────────── */}
      <div className="relative">
        <Search
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary"
        />
        <Input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search help articles..."
          className="pl-9"
        />
      </div>

      {/* ── Category filter ───────────────────────────────────────────── */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setSelectedCategory(null)}
          className={cn(
            'rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer',
            !selectedCategory
              ? 'border-primary-500 bg-primary-50 text-primary-700'
              : 'border-border text-text-secondary hover:border-primary-200'
          )}
        >
          All
        </button>
        {ALL_CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(selectedCategory === cat ? null : cat)}
            className={cn(
              'rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer',
              selectedCategory === cat
                ? 'border-primary-500 bg-primary-50 text-primary-700'
                : 'border-border text-text-secondary hover:border-primary-200'
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* ── Articles ──────────────────────────────────────────────────── */}
      <div className="space-y-2">
        {filteredArticles.length === 0 && (
          <div className="flex flex-col items-center gap-3 py-12 text-center">
            <Search size={32} className="text-text-tertiary" />
            <p className="text-sm text-text-secondary">
              No articles found matching your search.
            </p>
          </div>
        )}

        {filteredArticles.map((article) => {
          const isExpanded = expandedId === article.id
          return (
            <div
              key={article.id}
              className="rounded-lg border border-border bg-surface overflow-hidden"
            >
              {/* ── Article header ──────────────────────────────────── */}
              <button
                onClick={() => toggleExpand(article.id)}
                className="flex w-full items-start gap-3 p-4 text-left hover:bg-surface-secondary transition-colors cursor-pointer"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface-secondary mt-0.5">
                  {article.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-medium text-text-primary">
                      {article.title}
                    </span>
                    <span
                      className={cn(
                        'inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold',
                        CATEGORY_COLORS[article.category]
                      )}
                    >
                      {article.category}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-text-secondary">
                    {article.description}
                  </p>
                </div>
                <div className="shrink-0 mt-1">
                  {isExpanded ? (
                    <ChevronDown size={16} className="text-text-tertiary" />
                  ) : (
                    <ChevronRight size={16} className="text-text-tertiary" />
                  )}
                </div>
              </button>

              {/* ── Article content ─────────────────────────────────── */}
              {isExpanded && (
                <div className="border-t border-border bg-surface-secondary px-4 py-4 animate-fade-in">
                  {article.content.split('\n\n').map((paragraph, i) => (
                    <p
                      key={i}
                      className="text-sm text-text-secondary leading-relaxed mb-3 last:mb-0"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
