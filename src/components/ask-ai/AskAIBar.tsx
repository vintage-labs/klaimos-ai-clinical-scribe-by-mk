// =============================================================================
// AskAIBar — src/components/ask-ai/AskAIBar.tsx
// Bottom bar and expandable chat panel for "Ask Klaimos AI" assistant.
// =============================================================================

import { useState, useRef, useEffect, useCallback } from 'react'
import { Send, ChevronDown, ChevronUp, Sparkles, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAskAIStore } from '@/stores/ask-ai.store'
import { Orb } from '@/components/brand'
import { Button } from '@/components/ui'
import { AIMessageBubble } from './AIMessageBubble'
import { SuggestionChips } from './SuggestionChips'

export function AskAIBar() {
  const [inputValue, setInputValue] = useState('')
  const [justFinished, setJustFinished] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const messages = useAskAIStore((s) => s.messages)
  const isThinking = useAskAIStore((s) => s.isThinking)
  const isOpen = useAskAIStore((s) => s.isOpen)
  const actionsUsed = useAskAIStore((s) => s.actionsUsed)
  const actionsLimit = useAskAIStore((s) => s.actionsLimit)
  const sendMessage = useAskAIStore((s) => s.sendMessage)
  const clearMessages = useAskAIStore((s) => s.clearMessages)
  const toggleOpen = useAskAIStore((s) => s.toggleOpen)
  const performAction = useAskAIStore((s) => s.performAction)

  const isExhausted = actionsUsed >= actionsLimit
  const prevThinking = useRef(isThinking)

  // Track when thinking transitions from true → false
  useEffect(() => {
    if (prevThinking.current && !isThinking) {
      setJustFinished(true)
      const timer = setTimeout(() => setJustFinished(false), 600)
      return () => clearTimeout(timer)
    }
    prevThinking.current = isThinking
  }, [isThinking])

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isThinking])

  // Focus input when panel opens
  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus()
    }
  }, [isOpen])

  const handleSend = useCallback(
    async (text?: string) => {
      const content = (text ?? inputValue).trim()
      if (!content || isThinking || isExhausted) return

      setInputValue('')
      await sendMessage(content)
    },
    [inputValue, isThinking, isExhausted, sendMessage],
  )

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleChipSend = (message: string) => {
    handleSend(message)
  }

  return (
    <div className="border-t border-border/60 bg-surface flex flex-col shrink-0">
      {/* ── Expanded chat panel ──────────────────────────────────────────── */}
      <div
        className={cn(
          'overflow-hidden transition-all duration-300 ease-in-out',
          isOpen ? 'max-h-[360px] opacity-100' : 'max-h-0 opacity-0',
        )}
      >
        <div className="flex flex-col h-[360px]">
          {/* Chat header */}
          <div className="flex items-center justify-between px-4 py-2 border-b border-border-light">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary-500" />
              <span className="text-sm font-semibold text-text-primary">
                Ask Klaimos AI
              </span>
            </div>
            <div className="flex items-center gap-1">
              {messages.length > 0 && (
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={clearMessages}
                  title="Clear chat"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={toggleOpen}
                title="Collapse"
              >
                <ChevronDown className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Messages area */}
          <div className="flex-1 overflow-y-auto px-4 py-3 flex flex-col gap-3">
            {messages.length === 0 && !isThinking ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-4 py-6">
                <Orb state="idle" size="lg" />
                <div className="text-center">
                  <p className="text-sm font-medium text-text-primary mb-1">
                    Ask Klaimos AI
                  </p>
                  <p className="text-xs text-text-secondary max-w-xs">
                    Ask questions about your session, generate letters, suggest
                    billing codes, and more.
                  </p>
                </div>
                <SuggestionChips onSend={handleChipSend} className="justify-center max-w-sm" />
              </div>
            ) : (
              <>
                {messages.map((message, index) => (
                  <AIMessageBubble
                    key={message.id}
                    message={message}
                    isLatest={index === messages.length - 1}
                    justFinishedThinking={justFinished}
                    onAction={performAction}
                  />
                ))}

                {/* Thinking indicator */}
                {isThinking && (
                  <div className="self-start flex items-center gap-2 px-4 py-2.5 bg-surface-tertiary rounded-2xl rounded-bl-md">
                    <Orb state="thinking" size="sm" />
                    <span className="text-sm text-text-secondary animate-pulse">
                      Thinking...
                    </span>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </>
            )}
          </div>
        </div>
      </div>

      {/* ── Input bar (always visible) ───────────────────────────────────── */}
      <div className="flex items-center gap-2 px-3 py-1.5">
        {/* Orb */}
        <button
          type="button"
          onClick={toggleOpen}
          className="shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 rounded-full"
          title={isOpen ? 'Collapse Ask Klaimos AI' : 'Expand Ask Klaimos AI'}
        >
          <Orb state={isThinking ? 'thinking' : 'idle'} size="sm" />
        </button>

        {/* Input */}
        <div className="relative flex-1">
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => {
              if (!isOpen) toggleOpen()
            }}
            placeholder={
              isExhausted
                ? 'Upgrade to Pro for unlimited AI actions'
                : 'Ask Klaimos AI...'
            }
            disabled={isExhausted}
            className={cn(
              'w-full h-8 rounded-full border border-border bg-surface-secondary px-3 pr-9',
              'text-sm placeholder:text-text-tertiary',
              'transition-colors duration-200',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:border-primary-300',
              'disabled:cursor-not-allowed disabled:opacity-50',
            )}
          />

          {/* Send button */}
          <button
            type="button"
            onClick={() => handleSend()}
            disabled={!inputValue.trim() || isThinking || isExhausted}
            className={cn(
              'absolute right-1 top-1/2 -translate-y-1/2',
              'h-6 w-6 rounded-full flex items-center justify-center',
              'transition-all duration-200',
              inputValue.trim() && !isThinking && !isExhausted
                ? 'bg-primary-600 text-white hover:bg-primary-700'
                : 'text-text-tertiary',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500',
              'disabled:cursor-not-allowed',
            )}
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Action count badge */}
        <div
          className={cn(
            'shrink-0 inline-flex items-center rounded-full px-2.5 py-1',
            'text-[11px] font-medium',
            isExhausted
              ? 'bg-warning-50 text-warning-700 border border-warning-200'
              : 'bg-surface-tertiary text-text-secondary',
          )}
        >
          {actionsUsed}/{actionsLimit} actions
        </div>

        {/* Expand/collapse toggle */}
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={toggleOpen}
          className="shrink-0"
          title={isOpen ? 'Collapse' : 'Expand'}
        >
          {isOpen ? (
            <ChevronDown className="h-4 w-4" />
          ) : (
            <ChevronUp className="h-4 w-4" />
          )}
        </Button>
      </div>

      {/* ── Upgrade prompt when exhausted ─────────────────────────────── */}
      {isExhausted && (
        <div className="px-3 pb-2 -mt-1">
          <div className="flex items-center gap-2 rounded-lg bg-accent-50 border border-accent-200 px-3 py-2">
            <Sparkles className="h-4 w-4 text-accent-600 shrink-0" />
            <p className="text-xs text-accent-700">
              <span className="font-semibold">Upgrade to Pro</span> for unlimited AI
              actions, priority responses, and advanced clinical features.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
