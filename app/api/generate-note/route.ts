import { NextResponse } from 'next/server'
import OpenAI from 'openai'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { buildNoteGenerationPrompt } from '@/lib/prompts/note-generation'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { transcript, templateSections, voicePreset, quality, engine } = body

    if (!transcript || !templateSections) {
      return NextResponse.json({ error: 'Missing transcript or templateSections' }, { status: 400 })
    }

    const systemPrompt = buildNoteGenerationPrompt({
      templateSections,
      voicePreset: voicePreset ?? 'goldilocks',
      quality: quality ?? 'best',
    })

    const transcriptText = transcript
      .map((s: { speaker: string; text: string }) => `[${s.speaker}]: ${s.text}`)
      .join('\n')

    const userMessage = `Generate a clinical note from this transcript:\n\n${transcriptText}`

    let responseText: string

    if (engine === 'gemini' && process.env.GEMINI_API_KEY) {
      responseText = await callGemini(systemPrompt, userMessage)
    } else if (process.env.OPENAI_API_KEY) {
      responseText = await callOpenAI(systemPrompt, userMessage)
    } else {
      return NextResponse.json({ error: 'No LLM API key configured' }, { status: 500 })
    }

    // Parse JSON response
    const cleaned = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
    const parsed = JSON.parse(cleaned)

    // Add IDs to sections
    const sections = (parsed.sections ?? []).map((s: { title: string; content: string; confidence: string }, i: number) => ({
      id: `section-${i}`,
      title: s.title,
      content: s.content,
      confidence: s.confidence ?? 'medium',
      unverifiedClaims: [],
      sourceSegmentIds: [],
    }))

    return NextResponse.json({ sections })
  } catch (error) {
    console.error('Note generation error:', error)
    return NextResponse.json(
      { error: 'Note generation failed', details: String(error) },
      { status: 500 },
    )
  }
}

async function callOpenAI(systemPrompt: string, userMessage: string): Promise<string> {
  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userMessage },
    ],
    temperature: 0.3,
    max_tokens: 4000,
  })

  return response.choices[0]?.message?.content ?? ''
}

async function callGemini(systemPrompt: string, userMessage: string): Promise<string> {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)
  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' })

  const result = await model.generateContent({
    contents: [{ role: 'user', parts: [{ text: `${systemPrompt}\n\n${userMessage}` }] }],
    generationConfig: { temperature: 0.3, maxOutputTokens: 4000 },
  })

  return result.response.text()
}
