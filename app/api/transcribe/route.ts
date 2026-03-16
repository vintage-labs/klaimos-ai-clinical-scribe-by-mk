import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const apiKey = process.env.ELEVENLABS_API_KEY
  if (!apiKey) {
    return NextResponse.json(
      { error: 'ELEVENLABS_API_KEY not configured' },
      { status: 500 },
    )
  }

  try {
    const formData = await request.formData()
    const audioFile = formData.get('audio') as File | null

    if (!audioFile || audioFile.size === 0) {
      return NextResponse.json(
        { error: 'No audio file provided' },
        { status: 400 },
      )
    }

    // Forward to ElevenLabs Scribe API
    const elevenLabsForm = new FormData()
    elevenLabsForm.append('file', audioFile, 'recording.webm')
    elevenLabsForm.append('model_id', 'scribe_v1')
    elevenLabsForm.append('tag_audio_events', 'false')
    elevenLabsForm.append('diarize', 'true')
    elevenLabsForm.append('timestamps_granularity', 'word')

    const language = formData.get('language') as string | null
    if (language) {
      elevenLabsForm.append('language_code', language)
    }

    const response = await fetch('https://api.elevenlabs.io/v1/speech-to-text', {
      method: 'POST',
      headers: {
        'xi-api-key': apiKey,
      },
      body: elevenLabsForm,
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      console.error('ElevenLabs STT error:', response.status, errorData)
      return NextResponse.json(
        { error: 'Transcription failed', details: errorData },
        { status: response.status },
      )
    }

    const result = await response.json()

    // Map ElevenLabs response to TranscriptSegment[] format
    // ElevenLabs returns: { language_code, language_probability, text, words: [{text, start, end, type, speaker_id}] }
    const segments = mapToTranscriptSegments(result)

    return NextResponse.json({ segments, raw: result })
  } catch (error) {
    console.error('Transcription API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    )
  }
}

interface ElevenLabsWord {
  text: string
  start: number
  end: number
  type: string
  speaker_id?: string
}

interface TranscriptSegment {
  id: string
  speaker: 'clinician' | 'patient'
  text: string
  startTime: number
  endTime: number
  confidence: number
}

/**
 * Groups ElevenLabs word-level results into speaker segments.
 * Maps speaker_id to clinician/patient (first speaker = clinician).
 */
function mapToTranscriptSegments(result: { words?: ElevenLabsWord[]; text?: string }): TranscriptSegment[] {
  const words = result.words ?? []

  if (words.length === 0 && result.text) {
    // No word-level data, return single segment
    return [{
      id: `seg-${crypto.randomUUID()}`,
      speaker: 'clinician',
      text: result.text,
      startTime: 0,
      endTime: 0,
      confidence: 0.9,
    }]
  }

  // Group consecutive words by speaker
  const segments: TranscriptSegment[] = []
  let currentSpeaker: string | undefined
  let currentWords: ElevenLabsWord[] = []
  const speakerMap = new Map<string, 'clinician' | 'patient'>()

  for (const word of words) {
    if (word.type !== 'word' && word.type !== 'punctuation') continue

    const speaker = word.speaker_id ?? 'unknown'

    // Map first unique speaker to clinician, second to patient
    if (!speakerMap.has(speaker)) {
      speakerMap.set(speaker, speakerMap.size === 0 ? 'clinician' : 'patient')
    }

    if (speaker !== currentSpeaker && currentWords.length > 0) {
      // Flush current segment
      segments.push(buildSegment(currentWords, speakerMap.get(currentSpeaker!) ?? 'clinician'))
      currentWords = []
    }

    currentSpeaker = speaker
    currentWords.push(word)
  }

  // Flush last segment
  if (currentWords.length > 0 && currentSpeaker) {
    segments.push(buildSegment(currentWords, speakerMap.get(currentSpeaker) ?? 'clinician'))
  }

  return segments
}

function buildSegment(words: ElevenLabsWord[], speaker: 'clinician' | 'patient'): TranscriptSegment {
  const text = words
    .map((w) => w.text)
    .join('')
    .replace(/\s+/g, ' ')
    .trim()

  return {
    id: `seg-${crypto.randomUUID()}`,
    speaker,
    text,
    startTime: words[0]?.start ?? 0,
    endTime: words[words.length - 1]?.end ?? 0,
    confidence: 0.92,
  }
}
