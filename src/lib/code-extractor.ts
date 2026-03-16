// =============================================================================
// Code Extractor — src/lib/code-extractor.ts
// Smart code extraction engine that analyses clinical note content and returns
// relevant procedure codes with confidence scores and supporting evidence.
// Simulates LLM-based extraction using keyword matching against the mock pool.
// =============================================================================

import type { ClinicalCode } from '@/types'
import { allMockCodes } from '@/mock/data'
import { extractKeywords } from '@/lib/confidence-scorer'

// ── Public Types ────────────────────────────────────────────────────────────

export interface CodeExtractionResult {
  /** The matched clinical code with updated confidence. */
  code: ClinicalCode
  /** Computed confidence score (0–1). */
  confidence: number
  /** Human-readable rationale for the suggestion. */
  reason: string
  /** Snippet from the note that triggered the match. */
  matchedEvidence: string
  /** Keywords that matched between note and code. */
  keywordMatches: string[]
}

export interface ExtractionOptions {
  /** Maximum number of codes to return. Default: 12. */
  maxCodes?: number
  /** Minimum confidence to include a code. Default: 0.3. */
  minConfidence?: number
}

// ── E/M Code Ranges (for deduplication) ─────────────────────────────────────

const EM_CODE_RANGES = [
  // Established patient office visits
  ['99211', '99212', '99213', '99214', '99215'],
  // New patient office visits
  ['99201', '99202', '99203', '99204', '99205'],
  // Preventive established
  ['99391', '99392', '99393', '99394', '99395', '99396', '99397'],
  // Preventive new
  ['99381', '99382', '99383', '99384', '99385', '99386', '99387'],
]

// ── Keyword Index (built once) ──────────────────────────────────────────────

interface CodeKeywordEntry {
  code: ClinicalCode
  keywords: Set<string>
  phrases: string[] // multi-word phrases from description for exact matching
}

let cachedIndex: CodeKeywordEntry[] | null = null

function buildCodeIndex(): CodeKeywordEntry[] {
  if (cachedIndex) return cachedIndex

  cachedIndex = allMockCodes.map((code) => {
    const descKeywords = extractKeywords(code.description)
    const evidenceKeywords = code.supportingEvidence
      ? extractKeywords(code.supportingEvidence)
      : []

    const allKeywords = new Set([...descKeywords, ...evidenceKeywords])

    // Extract multi-word phrases (2-3 word sequences) from description
    const descWords = code.description.toLowerCase().split(/\s+/)
    const phrases: string[] = []
    for (let i = 0; i < descWords.length - 1; i++) {
      phrases.push(descWords.slice(i, i + 2).join(' '))
      if (i < descWords.length - 2) {
        phrases.push(descWords.slice(i, i + 3).join(' '))
      }
    }

    return { code, keywords: allKeywords, phrases }
  })

  return cachedIndex
}

// ── Sentence Splitting ──────────────────────────────────────────────────────

function splitIntoSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 10)
}

// ── Best Evidence Finder ────────────────────────────────────────────────────

function findBestEvidence(
  noteText: string,
  matchedKeywords: string[],
): string {
  const sentences = splitIntoSentences(noteText)
  if (sentences.length === 0) return ''

  const kwSet = new Set(matchedKeywords)
  let bestSentence = sentences[0]
  let bestScore = 0

  for (const sentence of sentences) {
    const sentenceKw = extractKeywords(sentence)
    const hits = sentenceKw.filter((k) => kwSet.has(k)).length
    if (hits > bestScore) {
      bestScore = hits
      bestSentence = sentence
    }
  }

  // Truncate if very long
  return bestSentence.length > 200
    ? bestSentence.slice(0, 197) + '...'
    : bestSentence
}

// ── Main Extraction Function ────────────────────────────────────────────────

/**
 * Extracts clinically relevant codes from the given note content by matching
 * note keywords against each code's description and supporting evidence.
 * Returns codes sorted by confidence (highest first).
 */
export function extractCodesFromNote(
  noteContent: string,
  options?: ExtractionOptions,
): CodeExtractionResult[] {
  const maxCodes = options?.maxCodes ?? 12
  const minConfidence = options?.minConfidence ?? 0.3

  if (!noteContent.trim()) return []

  const noteKeywords = extractKeywords(noteContent)
  if (noteKeywords.length === 0) return []

  const noteKeywordSet = new Set(noteKeywords)
  const noteLower = noteContent.toLowerCase()
  const codeIndex = buildCodeIndex()

  // Score each code
  const scored: CodeExtractionResult[] = []

  for (const entry of codeIndex) {
    const { code, keywords, phrases } = entry
    if (keywords.size === 0) continue

    // Compute keyword overlap
    const matched: string[] = []
    for (const kw of keywords) {
      if (noteKeywordSet.has(kw)) {
        matched.push(kw)
      }
    }

    if (matched.length === 0) continue

    let overlapRatio = matched.length / keywords.size

    // Bonus for exact phrase matches from description
    let phraseBonus = 0
    for (const phrase of phrases) {
      if (noteLower.includes(phrase)) {
        phraseBonus += 0.15
      }
    }

    // Cap the bonus to avoid exceeding 1.0
    const rawConfidence = Math.min(overlapRatio + phraseBonus, 1.0)

    if (rawConfidence < minConfidence) continue

    // Determine relevance from confidence
    const relevance =
      rawConfidence >= 0.7
        ? 'primary'
        : rawConfidence >= 0.5
          ? 'secondary'
          : 'suggested'

    // Build human-readable reason
    const topMatches = matched.slice(0, 5).join(', ')
    const reason = `Note mentions: ${topMatches} — consistent with ${code.code} ${code.description}`

    // Find best evidence sentence from note
    const matchedEvidence = findBestEvidence(noteContent, matched)

    scored.push({
      code: {
        ...code,
        confidence: Math.round(rawConfidence * 100) / 100,
        relevance,
        supportingEvidence: matchedEvidence || code.supportingEvidence,
        isConfirmed: false,
      },
      confidence: Math.round(rawConfidence * 100) / 100,
      reason,
      matchedEvidence,
      keywordMatches: matched,
    })
  }

  // Sort by confidence descending
  scored.sort((a, b) => b.confidence - a.confidence)

  // E/M code deduplication: keep only the highest-confidence code per E/M range
  const emKept = new Set<number>() // indices of E/M ranges already represented
  const deduplicated = scored.filter((result) => {
    if (result.code.codeSet !== 'cpt') return true

    for (let i = 0; i < EM_CODE_RANGES.length; i++) {
      if (EM_CODE_RANGES[i].includes(result.code.code)) {
        if (emKept.has(i)) return false // already have a code from this range
        emKept.add(i)
        return true
      }
    }
    return true // not an E/M code
  })

  // Limit to maxCodes
  return deduplicated.slice(0, maxCodes)
}
