// =============================================================================
// AIMessageBubble — src/components/ask-ai/AIMessageBubble.tsx
// Individual message bubble in the Ask Medical AI chat.
// =============================================================================

import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { formatTime } from '@/lib/utils'
import type { AskAIMessage, AIAction } from '@/stores/ask-ai.store'
import { ActionButtons } from './ActionButtons'

interface AIMessageBubbleProps {
  message: AskAIMessage
  isLatest: boolean
  justFinishedThinking: boolean
  onAction: (messageId: string, type: AIAction['type']) => void
}

export function AIMessageBubble({
  message,
  isLatest,
  justFinishedThinking,
  onAction,
}: AIMessageBubbleProps) {
  const isUser = message.role === 'user'
  const [visible, setVisible] = useState(!justFinishedThinking || !isLatest)

  // Fade-in animation for newly arrived assistant messages
  useEffect(() => {
    if (justFinishedThinking && isLatest && message.role === 'assistant') {
      const timer = setTimeout(() => setVisible(true), 50)
      return () => clearTimeout(timer)
    }
  }, [justFinishedThinking, isLatest, message.role])

  return (
    <div
      className={cn(
        'flex flex-col gap-1 max-w-[85%]',
        isUser ? 'self-end items-end' : 'self-start items-start',
      )}
    >
      {/* Message bubble */}
      <div
        className={cn(
          'rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap',
          'transition-all duration-300',
          isUser
            ? 'bg-primary-600 text-white rounded-br-md'
            : 'bg-surface-tertiary text-text-primary rounded-bl-md',
          // Fade-in for new assistant messages
          !isUser && isLatest && !visible && 'opacity-0 translate-y-1',
          !isUser && isLatest && visible && 'opacity-100 translate-y-0',
        )}
      >
        {message.content}
      </div>

      {/* Actions for assistant messages */}
      {!isUser && message.actions && message.actions.length > 0 && (
        <div
          className={cn(
            'transition-all duration-500 delay-200',
            isLatest && !visible ? 'opacity-0' : 'opacity-100',
          )}
        >
          <ActionButtons
            actions={message.actions}
            messageId={message.id}
            onAction={onAction}
          />
        </div>
      )}

      {/* Timestamp */}
      <span className="text-[10px] text-text-tertiary px-1">
        {formatTime(message.timestamp)}
      </span>
    </div>
  )
}
