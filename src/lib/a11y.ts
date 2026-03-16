// =============================================================================
// Accessibility Utilities — src/lib/a11y.ts
// Helpers for screen readers, announcements, and focus management.
// =============================================================================

/** Tailwind sr-only class name for screen-reader-only content. */
export const srOnly = 'sr-only'

/**
 * Announce a message to screen readers via a temporary aria-live region.
 * The region is removed after 1 second.
 */
export function announce(
  message: string,
  priority: 'polite' | 'assertive' = 'polite'
): void {
  const el = document.createElement('div')
  el.setAttribute('aria-live', priority)
  el.setAttribute('aria-atomic', 'true')
  el.setAttribute('role', priority === 'assertive' ? 'alert' : 'status')
  el.className = 'sr-only'
  el.textContent = message
  document.body.appendChild(el)

  setTimeout(() => {
    document.body.removeChild(el)
  }, 1000)
}

/**
 * Trap focus within a given element (for dialogs / modals).
 * Returns a cleanup function that removes the trap.
 */
export function trapFocus(element: HTMLElement): () => void {
  const focusableSelectors = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
  ].join(', ')

  function getFocusableElements() {
    return Array.from(
      element.querySelectorAll<HTMLElement>(focusableSelectors)
    )
  }

  function handleKeyDown(e: KeyboardEvent) {
    if (e.key !== 'Tab') return

    const focusable = getFocusableElements()
    if (focusable.length === 0) return

    const first = focusable[0]
    const last = focusable[focusable.length - 1]

    if (e.shiftKey) {
      if (document.activeElement === first) {
        e.preventDefault()
        last.focus()
      }
    } else {
      if (document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
  }

  element.addEventListener('keydown', handleKeyDown)

  // Focus the first focusable element
  const focusable = getFocusableElements()
  if (focusable.length > 0) {
    focusable[0].focus()
  }

  return () => {
    element.removeEventListener('keydown', handleKeyDown)
  }
}
