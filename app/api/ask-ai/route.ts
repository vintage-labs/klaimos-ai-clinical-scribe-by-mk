import { NextResponse } from 'next/server'
import OpenAI from 'openai'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { buildAskAISystemPrompt } from '@/lib/prompts/ask-ai'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { messages, context, engine } = body

    if (!messages || messages.length === 0) {
      return NextResponse.json({ error: 'Missing messages' }, { status: 400 })
    }

    const systemPrompt = buildAskAISystemPrompt({
      noteContent: context?.noteContent,
      transcript: context?.transcript,
      sessionTitle: context?.sessionTitle,
    })

    let responseText: string

    if (engine === 'gemini' && process.env.GEMINI_API_KEY) {
      responseText = await callGemini(systemPrompt, messages)
    } else if (process.env.OPENAI_API_KEY) {
      responseText = await callOpenAI(systemPrompt, messages)
    } else {
      return NextResponse.json({ error: 'No LLM API key configured' }, { status: 500 })
    }

    return NextResponse.json({ content: responseText })
  } catch (error) {
    console.error('Ask AI error:', error)
    return NextResponse.json(
      { error: 'Ask AI failed', details: String(error) },
      { status: 500 },
    )
  }
}

async function callOpenAI(
  systemPrompt: string,
  messages: { role: string; content: string }[],
): Promise<string> {
  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

  const openaiMessages: OpenAI.ChatCompletionMessageParam[] = [
    { role: 'system', content: systemPrompt },
    ...messages.map((m: { role: string; content: string }) => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    })),
  ]

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: openaiMessages,
    temperature: 0.5,
    max_tokens: 2000,
  })

  return response.choices[0]?.message?.content ?? ''
}

async function callGemini(
  systemPrompt: string,
  messages: { role: string; content: string }[],
): Promise<string> {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)
  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' })

  const chatHistory = messages.map((m: { role: string; content: string }) => ({
    role: m.role === 'assistant' ? 'model' as const : 'user' as const,
    parts: [{ text: m.content }],
  }))

  // Pop last user message for sendMessage
  const lastMessage = chatHistory.pop()
  const chat = model.startChat({
    history: [
      { role: 'user', parts: [{ text: systemPrompt }] },
      { role: 'model', parts: [{ text: 'Understood. I am Klaimos AI, ready to assist with clinical documentation.' }] },
      ...chatHistory,
    ],
  })

  const result = await chat.sendMessage(lastMessage?.parts[0]?.text ?? '')
  return result.response.text()
}
