import { NextResponse } from 'next/server'
import OpenAI from 'openai'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { CODE_EXTRACTION_PROMPT } from '@/lib/prompts/code-extraction'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { noteContent, engine } = body

    if (!noteContent) {
      return NextResponse.json({ error: 'Missing noteContent' }, { status: 400 })
    }

    const userMessage = `Extract clinical codes from this note:\n\n${noteContent}`

    let responseText: string

    if (engine === 'gemini' && process.env.GEMINI_API_KEY) {
      responseText = await callGemini(CODE_EXTRACTION_PROMPT, userMessage)
    } else if (process.env.OPENAI_API_KEY) {
      responseText = await callOpenAI(CODE_EXTRACTION_PROMPT, userMessage)
    } else {
      return NextResponse.json({ error: 'No LLM API key configured' }, { status: 500 })
    }

    const cleaned = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
    const parsed = JSON.parse(cleaned)

    const codes = (parsed.codes ?? []).map((c: Record<string, unknown>, i: number) => ({
      id: `code-${i}`,
      code: c.code,
      description: c.description,
      codeSet: c.codeSet ?? 'icd-10',
      confidence: typeof c.confidence === 'number' ? c.confidence : 0.8,
      relevance: c.relevance ?? 'suggested',
      isBillable: c.codeSet !== 'snomed',
      isConfirmed: false,
      supportingEvidence: c.supportingEvidence ?? '',
    }))

    return NextResponse.json({ codes })
  } catch (error) {
    console.error('Code extraction error:', error)
    return NextResponse.json(
      { error: 'Code extraction failed', details: String(error) },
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
    temperature: 0.2,
    max_tokens: 3000,
  })
  return response.choices[0]?.message?.content ?? ''
}

async function callGemini(systemPrompt: string, userMessage: string): Promise<string> {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)
  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' })
  const result = await model.generateContent({
    contents: [{ role: 'user', parts: [{ text: `${systemPrompt}\n\n${userMessage}` }] }],
    generationConfig: { temperature: 0.2, maxOutputTokens: 3000 },
  })
  return result.response.text()
}
