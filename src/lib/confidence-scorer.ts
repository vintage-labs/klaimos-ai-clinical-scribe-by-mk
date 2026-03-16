// =============================================================================
// Confidence Scorer — src/lib/confidence-scorer.ts
// Hallucination prevention system: scores note content against transcript
// segments to identify unverified claims and assign confidence levels.
// =============================================================================

import type {
  ConfidenceLevel,
  TranscriptSegment,
  UnverifiedClaim,
} from '@/types'

// ── Result Types ────────────────────────────────────────────────────────────

export interface ConfidenceResult {
  /** Overall confidence level for the content. */
  level: ConfidenceLevel
  /** Numerical score 0–1. */
  score: number
  /** IDs of transcript segments that support this content. */
  sourceSegmentIds: string[]
  /** Claims in the content that lack transcript support. */
  unverifiedClaims: UnverifiedClaim[]
}

// ── Keyword Extraction ──────────────────────────────────────────────────────

/** Common clinical stop-words that should not drive matching. */
export const STOP_WORDS = new Set([
  'the', 'a', 'an', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could',
  'should', 'may', 'might', 'shall', 'can', 'need', 'must', 'to', 'of',
  'in', 'for', 'on', 'with', 'at', 'by', 'from', 'as', 'into', 'through',
  'during', 'before', 'after', 'above', 'below', 'between', 'out', 'off',
  'over', 'under', 'again', 'further', 'then', 'once', 'here', 'there',
  'when', 'where', 'why', 'how', 'all', 'both', 'each', 'few', 'more',
  'most', 'other', 'some', 'such', 'no', 'nor', 'not', 'only', 'own',
  'same', 'so', 'than', 'too', 'very', 'and', 'but', 'or', 'if', 'while',
  'that', 'this', 'it', 'its', 'he', 'she', 'his', 'her', 'they', 'them',
  'we', 'you', 'i', 'me', 'my', 'our', 'your', 'up', 'about', 'also',
  'patient', 'reports', 'denies', 'states', 'noted', 'per', 'mg', 'ml',
])

/**
 * Extracts meaningful keywords from text by lowercasing, splitting on
 * non-alphanumeric characters, and filtering stop words and short tokens.
 */
export function extractKeywords(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w))
}

// ── Core Scoring Functions ──────────────────────────────────────────────────

/**
 * Finds transcript segments that support the given note content by
 * checking keyword overlap between the content and each segment.
 */
export function findSourceSegments(
  content: string,
  segments: TranscriptSegment[],
): TranscriptSegment[] {
  const contentKeywords = extractKeywords(content)
  if (contentKeywords.length === 0) return []

  const contentKeywordSet = new Set(contentKeywords)

  return segments.filter((segment) => {
    const segKeywords = extractKeywords(segment.text)
    const overlap = segKeywords.filter((k) => contentKeywordSet.has(k))
    // A segment is considered supporting if it shares at least 2 keywords
    // or at least 30% of its meaningful words overlap with the content
    return overlap.length >= 2 || (segKeywords.length > 0 && overlap.length / segKeywords.length >= 0.3)
  })
}

/**
 * Splits content into individual sentences for claim-level analysis.
 */
function splitSentences(content: string): string[] {
  return content
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 10) // Filter out very short fragments
}

/**
 * Identifies claims (sentences) in the note content that have no
 * adequate support from transcript segments.
 */
export function identifyUnverifiedClaims(
  content: string,
  sourceSegments: TranscriptSegment[],
  sectionId: string = 'unknown',
): UnverifiedClaim[] {
  const sentences = splitSentences(content)
  const claims: UnverifiedClaim[] = []

  const allSegmentText = sourceSegments.map((s) => s.text.toLowerCase()).join(' ')
  const allSegmentKeywords = new Set(extractKeywords(allSegmentText))

  for (const sentence of sentences) {
    const sentenceKeywords = extractKeywords(sentence)
    if (sentenceKeywords.length === 0) continue

    const matchedKeywords = sentenceKeywords.filter((k) => allSegmentKeywords.has(k))
    const matchRatio = matchedKeywords.length / sentenceKeywords.length

    // If less than 30% of keywords are found in transcript, it's unverified
    if (matchRatio < 0.3) {
      // Find the closest segments that were considered
      const considered = sourceSegments
        .map((seg) => {
          const segKw = extractKeywords(seg.text)
          const overlap = segKw.filter((k) => new Set(sentenceKeywords).has(k))
          return { seg, overlap: overlap.length }
        })
        .filter((r) => r.overlap > 0)
        .sort((a, b) => b.overlap - a.overlap)
        .slice(0, 3)
        .map((r) => r.seg.id)

      claims.push({
        id: `claim-${crypto.randomUUID().slice(0, 8)}`,
        text: sentence,
        sectionId,
        reason: considered.length > 0
          ? 'Insufficient transcript support for this claim'
          : 'Not mentioned in transcript',
        transcriptSegmentIds: considered,
      })
    }
  }

  return claims
}

/**
 * Computes an overall confidence score and level for note content
 * by analysing how much of it is supported by transcript segments.
 *
 * Confidence thresholds:
 * - High:       > 70% of content keywords found in source segments
 * - Medium:     40–70% traceable
 * - Low:        10–40% traceable
 * - Unverified: < 10% traceable
 */
export function scoreConfidence(
  content: string,
  sourceSegments: TranscriptSegment[],
  allSegments: TranscriptSegment[],
): ConfidenceResult {
  const contentKeywords = extractKeywords(content)

  if (contentKeywords.length === 0) {
    return {
      level: 'high',
      score: 1,
      sourceSegmentIds: [],
      unverifiedClaims: [],
    }
  }

  // Build keyword set from source segments
  const sourceText = sourceSegments.map((s) => s.text).join(' ')
  const sourceKeywords = new Set(extractKeywords(sourceText))

  // Count how many content keywords are found in source segments
  const matchedCount = contentKeywords.filter((k) => sourceKeywords.has(k)).length
  const score = Math.min(matchedCount / contentKeywords.length, 1)

  // Determine level
  let level: ConfidenceLevel
  if (score > 0.7) {
    level = 'high'
  } else if (score > 0.4) {
    level = 'medium'
  } else if (score > 0.1) {
    level = 'low'
  } else {
    level = 'unverified'
  }

  const unverifiedClaims = identifyUnverifiedClaims(content, allSegments)

  return {
    level,
    score: Math.round(score * 100) / 100,
    sourceSegmentIds: sourceSegments.map((s) => s.id),
    unverifiedClaims,
  }
}
