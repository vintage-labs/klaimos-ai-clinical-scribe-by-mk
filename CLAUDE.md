# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build & Development Commands

```bash
npm run dev        # Start Next.js dev server (port 3000)
npm run build      # Next.js production build
npm run start      # Start production server
npm run lint       # ESLint (flat config, ESLint 9+)
```

No test framework is currently configured.

## Architecture

HeidiTJ (Klaimos.ai) is an **AI clinical scribe platform** built with **Next.js 16** (App Router), React 19, TypeScript, Zustand 5, and Tailwind CSS v4. The app supports dual-mode operation: mock-first (no API keys needed) or real integrations with Clerk (auth), Supabase (database), OpenAI/Gemini (LLM), ElevenLabs (STT/TTS).

### Path Alias

`@/*` maps to `./src/*` (configured in tsconfig.json).

### Project Structure

```
app/                    # Next.js App Router pages & API routes
├── layout.tsx          # Root layout (ClerkProvider, globals.css)
├── page.tsx            # Redirect → /dashboard
├── sign-in/            # Clerk sign-in
├── sign-up/            # Clerk sign-up
├── login/              # Redirect → /sign-in
├── (protected)/        # Auth-guarded route group
│   ├── layout.tsx      # AppShell wrapper + Clerk sync + session loading
│   ├── dashboard/      # Main workspace
│   ├── session/[id]/   # Session-specific view
│   ├── templates/
│   ├── connectors/
│   └── settings/
└── api/                # Server-side API routes (LLM, STT, TTS)
src/
├── components/         # All UI components (client-side, "use client")
├── stores/             # Zustand state stores (10 stores)
├── hooks/              # Custom hooks (transcription, audio, Clerk sync, etc.)
├── lib/                # Utilities, note generator, code extractor, prompts
├── types/              # TypeScript type definitions
├── config/             # Feature flags, app config
├── mock/               # Mock data & services (fallback)
├── services/           # Service interfaces & registry
└── views/              # Page-level components (DashboardPage, etc.)
```

### Authentication (Clerk)

- `@clerk/nextjs` provides auth via `middleware.ts` route protection
- `app/layout.tsx` wraps with `<ClerkProvider>`
- `src/hooks/useClerkSync.ts` bridges Clerk user → Zustand auth store (and upserts to Supabase when enabled)
- Sign-in/up at `/sign-in`, `/sign-up` (Clerk hosted components)
- API routes use `auth()` from `@clerk/nextjs/server`
- `middleware.ts` marks `/api/*` as public (no auth required for API routes)
- Requires `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` in `.env.local`

### State Management (Zustand)

10 stores in `src/stores/` follow a consistent pattern:
- Interface defines state + computed methods + actions
- `create<StateType>()((set, get) => ({...}))` with typed getters
- Computed values are functions called like `filteredCodes()` (not selectors)
- Cross-store access uses `useOtherStore.getState()` (see `note.store.ts` accessing session/template stores)
- Feature flags control mock vs real API paths in each store action

Key stores and their responsibilities:
- **session.store** — Session CRUD, filtering, search; persists to Supabase when enabled
- **note.store** — Note generation, voice presets (goldilocks/custom with sliders), quality settings, export
- **coding.store** — AI-suggested clinical codes (ICD-10, CPT, SNOMED), confirmation workflow, confidence threshold
- **ask-ai.store** — "Ask Medical AI" chat with action system (copy, add-to-note, replace-note), action limits
- **template.store** — Template library CRUD, favorites, category filtering
- **connector.store** — EHR/PMS connections, sync operations, credentials, field mappings
- **context.store** — Per-session context (free text, uploaded files, linked sessions) keyed by sessionId
- **audio.store** — Recording consent, dictation mode, audio checkpoints for crash recovery
- **auth.store** — Auth state synced from Clerk
- **ui.store** — Sidebar, active panel, command palette state

### API Routes (Dual-Engine LLM)

All LLM routes support an `engine` parameter for switching between OpenAI (GPT-4o) and Google Gemini (2.0 Flash):

| Route | Method | Purpose | Temperature | Max Tokens |
|-------|--------|---------|-------------|------------|
| `/api/generate-note` | POST | Transcript + template → structured clinical note | 0.3 | 4000 |
| `/api/extract-codes` | POST | Note → clinical codes (ICD-10, CPT, SNOMED) | 0.2 | 3000 |
| `/api/ask-ai` | POST | Medical AI chat with note/transcript context | 0.5 | 2000 |
| `/api/transcribe` | POST (FormData) | Audio → transcript segments (ElevenLabs Scribe) | — | — |
| `/api/tts` | POST | Text → audio/mpeg stream (ElevenLabs TTS) | — | 5000 chars |

### Clinical Note Pipeline

1. Audio recording → transcript segments (mock via `useTranscription` hook, or real ElevenLabs STT via `/api/transcribe`)
2. Transcript + template → structured note via LLM (`/api/generate-note`) or `src/lib/note-generator.ts` (mock)
3. Confidence scoring via `src/lib/confidence-scorer.ts` (keyword overlap against transcript)
4. Clinical code extraction via LLM (`/api/extract-codes`) or `src/lib/code-extractor.ts` (mock)

### Custom Hooks

- **useTranscription** — Real (sends audio to `/api/transcribe`) or mock (pre-scripted segments with 2-4s delays); resets on session change
- **useAudioRecorder** — Web Audio API with MediaRecorder, audio level sampling at ~60fps, 30s checkpoints, pause/resume
- **useClerkSync** — Bridges Clerk user → Zustand auth store, upserts to Supabase when enabled
- **useTextToSpeech** — Streams audio from `/api/tts`, manages idle/loading/playing states
- **useTimer** — Simple start/stop/reset timer with formatted output (MM:SS or HH:MM:SS)
- **useOfflineSync** — Tracks navigator.onLine, auto-syncs 2s after reconnection
- **useKeyboardShortcuts** — 20+ global shortcuts (Cmd+N, Cmd+K, Cmd+Shift+R, etc.); ignores in text inputs except Escape/Cmd+K

### Feature Flags & Mock/Real Switching

`src/config/feature-flags.ts` — Controls both UI features and real API integration:

**Real API flags** (currently all `true` — set to `false` for full mock mode):
- `useRealTranscription` — ElevenLabs STT
- `useRealNoteGen` — LLM note generation
- `useRealCodeExtraction` — LLM code extraction
- `useRealAskAI` — LLM Ask AI chat
- `textToSpeech` — ElevenLabs TTS
- `useSupabase` — Supabase persistence

**Fallback pattern**: Every real API call is wrapped in try-catch; on error, falls back to mock with `console.warn`. Stores always load mock data as initial state. Mock data lives in `src/mock/data/` (30 sessions, 15 templates, 105 clinical codes, 10 connectors).

### Mock Data & Services

- `src/mock/data/` — Static datasets (sessions, templates, 105 clinical codes, EHR connectors, users)
- `src/mock/services/base.ts` — `MockAPIBase` class with simulated latency (600-800ms), error rate (5%), pagination, and search
- `src/services/service-registry.ts` — Singleton factory toggled by `NEXT_PUBLIC_USE_MOCKS` env var; real service implementations are TODO

### Component Organization

Feature-based directories under `src/components/`:
- `ui/` — Shadcn-style primitives (Button, Dialog, Tabs, Badge, Slider, etc.) using CVA for variants and `cn()` from `src/lib/utils.ts` for class merging
- Feature dirs (`note/`, `coding/`, `session/`, `template/`, etc.) — domain components
- `layout/` — AppShell, Sidebar, SessionList, TopBar
- `brand/` — Logo, Orb animation, AudioBars

### Type System

All domain types are in `src/types/` with barrel export via `src/types/index.ts`. Key types: `Session`, `Note`, `NoteSection`, `ClinicalCode`, `Template`, `TranscriptSegment`, `User`.

### Styling

Tailwind v4 with `@theme` directives in `src/styles/globals.css`. Design tokens: primary (blue), secondary (pink), accent (purple), success/warning/danger semantic colors. Fonts: Petrona (headings), DM Sans (body), JetBrains Mono (mono). No dark mode.

## Key Conventions

- **Feature-flagged**: New real API features must be gated by feature flags with mock fallback and try-catch wrapping
- **Store pattern**: Follow existing Zustand interface → computed → actions structure
- **UI components**: Use existing Shadcn primitives from `src/components/ui/` — check component props before using (e.g., `Checkbox` uses `onCheckedChange` not `onChange`, `DialogClose` takes `onClick` directly)
- **Imports**: Use `@/` path alias, import types from `@/types`
- **Client components**: Components using hooks/state need `"use client"` directive
- **API routes**: Server-side code in `app/api/` — API keys never exposed to client. Support `engine` param for OpenAI/Gemini switching
- **Navigation**: Use `useRouter()` and `usePathname()` from `next/navigation` (not react-router)
- **LLM prompts**: System prompts for API routes live in `src/lib/prompts.ts` (code extraction) and inline builders (note gen, ask-ai)

## Environment Setup

Copy `.env.example` to `.env.local` and fill in API keys. See `.env.example` for all required variables. Set `NEXT_PUBLIC_USE_MOCKS=true` to bypass all external service dependencies.
