// =============================================================================
// Template Parser — src/lib/template-parser.ts
// Core parser for the 4-component template DSL:
//   - Plain text:        regular prose rendered as-is
//   - [placeholders]:    named fields for the AI to fill from the transcript
//   - (AI instructions): directives to the AI (not rendered in the final note)
//   - "verbatim text":   quoted speech reproduced exactly
// =============================================================================

import type { TemplateSection, TemplateComponent } from '@/types'

// ── Component Parser ────────────────────────────────────────────────────────

/**
 * Parses a line/block of text into an ordered array of TemplateComponent
 * objects by scanning for `[…]`, `(…)`, and `"…"` delimiters. Everything
 * outside those delimiters is treated as plain text.
 */
export function parseComponents(text: string): TemplateComponent[] {
  const components: TemplateComponent[] = []
  // Matches [placeholder], (instruction), or "verbatim" blocks
  const pattern = /(\[[^\]]+\])|(\([^)]+\))|("(?:[^"\\]|\\.)*")/g

  let lastIndex = 0
  let match: RegExpExecArray | null

  while ((match = pattern.exec(text)) !== null) {
    // Capture any plain text before this match
    if (match.index > lastIndex) {
      const plain = text.slice(lastIndex, match.index)
      if (plain.trim().length > 0 || plain.length > 0) {
        components.push({ type: 'text', content: plain })
      }
    }

    if (match[1]) {
      // [placeholder] — strip brackets
      components.push({
        type: 'placeholder',
        content: match[1].slice(1, -1),
      })
    } else if (match[2]) {
      // (instruction) — strip parens
      components.push({
        type: 'instruction',
        content: match[2].slice(1, -1),
      })
    } else if (match[3]) {
      // "verbatim" — strip quotes
      components.push({
        type: 'verbatim',
        content: match[3].slice(1, -1),
      })
    }

    lastIndex = match.index + match[0].length
  }

  // Trailing plain text
  if (lastIndex < text.length) {
    const remaining = text.slice(lastIndex)
    if (remaining.trim().length > 0 || remaining.length > 0) {
      components.push({ type: 'text', content: remaining })
    }
  }

  return components
}

// ── Section / Template Parser ───────────────────────────────────────────────

/**
 * Parses raw template text into structured TemplateSection[].
 *
 * Splitting rules:
 * - Lines starting with `##` or `###` start a new section.
 * - The heading text becomes the section name.
 * - All subsequent lines until the next heading are parsed as components.
 * - Content before the first heading goes into a default "Preamble" section.
 */
export function parseTemplate(raw: string): TemplateSection[] {
  const lines = raw.split('\n')
  const sections: TemplateSection[] = []

  let currentName = 'Preamble'
  let currentLines: string[] = []
  let sectionIndex = 0

  const flushSection = () => {
    const body = currentLines.join('\n').trim()
    if (body.length > 0 || sectionIndex > 0) {
      sections.push({
        id: `section-${sectionIndex}`,
        name: currentName,
        components: parseComponents(body),
      })
      sectionIndex++
    }
    currentLines = []
  }

  for (const line of lines) {
    const headingMatch = line.match(/^#{2,3}\s+(.+)$/)
    if (headingMatch) {
      flushSection()
      currentName = headingMatch[1].trim()
    } else {
      currentLines.push(line)
    }
  }

  // Flush the last section
  flushSection()

  return sections
}

// ── Preview Renderer ────────────────────────────────────────────────────────

/**
 * Renders a parsed template back to its raw text form for display or editing.
 */
export function renderTemplatePreview(sections: TemplateSection[]): string {
  return sections
    .map((section) => {
      const heading = `## ${section.name}`
      const body = section.components
        .map((c) => {
          switch (c.type) {
            case 'text':
              return c.content
            case 'placeholder':
              return `[${c.content}]`
            case 'instruction':
              return `(${c.content})`
            case 'verbatim':
              return `"${c.content}"`
          }
        })
        .join('')
      return `${heading}\n${body}`
    })
    .join('\n\n')
}

// ── Validator ───────────────────────────────────────────────────────────────

/**
 * Validates a parsed template and returns any structural issues.
 */
export function validateTemplate(
  sections: TemplateSection[],
): { valid: boolean; errors: string[] } {
  const errors: string[] = []

  if (sections.length === 0) {
    errors.push('Template must contain at least one section.')
  }

  for (const section of sections) {
    if (!section.name || section.name.trim().length === 0) {
      errors.push(`Section "${section.id}" has an empty name.`)
    }

    if (section.components.length === 0) {
      errors.push(`Section "${section.name}" has no content.`)
    }

    // Check raw text for unclosed delimiters
    const raw = renderTemplatePreview([section])

    const openBrackets = (raw.match(/\[/g) || []).length
    const closeBrackets = (raw.match(/\]/g) || []).length
    if (openBrackets !== closeBrackets) {
      errors.push(
        `Section "${section.name}" has unclosed square brackets.`,
      )
    }

    const openParens = (raw.match(/\(/g) || []).length
    const closeParens = (raw.match(/\)/g) || []).length
    if (openParens !== closeParens) {
      errors.push(
        `Section "${section.name}" has unclosed parentheses.`,
      )
    }

    const quotes = (raw.match(/"/g) || []).length
    if (quotes % 2 !== 0) {
      errors.push(
        `Section "${section.name}" has an unmatched quote.`,
      )
    }
  }

  return { valid: errors.length === 0, errors }
}
