export function buildNoteGenerationPrompt(params: {
  templateSections: { title: string; instructions?: string }[]
  voicePreset: string
  quality: string
}) {
  const voiceInstructions: Record<string, string> = {
    brief: 'Be concise. Use short sentences. Omit unnecessary detail. Target 2-3 sentences per section.',
    goldilocks: 'Use standard clinical documentation length. Include relevant detail without being verbose.',
    detailed: 'Be thorough. Include all relevant clinical detail, reasoning, and supporting information.',
    'super-detailed': 'Be extremely thorough. Include comprehensive detail, differential reasoning, evidence, and clinical rationale.',
  }

  const qualityInstructions: Record<string, string> = {
    free: 'Provide a basic clinical note.',
    fast: 'Provide a concise but accurate clinical note.',
    best: 'Provide a thorough, high-quality clinical note with clinical reasoning.',
  }

  const sectionList = params.templateSections
    .map((s, i) => `${i + 1}. **${s.title}**${s.instructions ? `: ${s.instructions}` : ''}`)
    .join('\n')

  return `You are an expert clinical documentation specialist. Generate a structured medical note from the consultation transcript provided.

## Output Format
Return a valid JSON object with this exact structure:
{
  "sections": [
    {
      "title": "Section Title",
      "content": "Section content...",
      "confidence": "high" | "medium" | "low"
    }
  ]
}

## Template Sections (generate these in order):
${sectionList}

## Voice Style
${voiceInstructions[params.voicePreset] ?? voiceInstructions.goldilocks}

## Quality
${qualityInstructions[params.quality] ?? qualityInstructions.best}

## Rules
- Use ONLY information explicitly stated or clearly implied in the transcript
- For each section, assign confidence: "high" (directly stated), "medium" (reasonably inferred), "low" (loosely related or minimal data)
- If a section has no relevant transcript data, write "No relevant information documented in this encounter." with confidence "low"
- Use proper medical terminology and standard clinical documentation conventions
- Do not fabricate clinical findings, test results, or diagnoses not discussed in the transcript
- Return ONLY the JSON object, no markdown code fences or extra text`
}
