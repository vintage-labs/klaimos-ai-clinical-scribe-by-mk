// =============================================================================
// Note Generator — src/lib/note-generator.ts
// Core engine that takes a transcript + template + voice settings and produces
// a structured clinical note with confidence scoring and hallucination markers.
// =============================================================================

import type {
  TranscriptSegment,
  Template,
  TemplateSection,
  TemplateComponent,
  VoicePreset,
  CustomVoiceSettings,
  ScribeQuality,
  Note,
  NoteSection,
} from '@/types'

import {
  findSourceSegments,
  scoreConfidence,
} from '@/lib/confidence-scorer'

// ── Public Interface ────────────────────────────────────────────────────────

export interface NoteGenerationInput {
  transcript: TranscriptSegment[]
  template: Template
  voicePreset: VoicePreset
  customVoice?: CustomVoiceSettings
  quality: ScribeQuality
}

// ── Keyword Maps ────────────────────────────────────────────────────────────

/** Maps common template section names to keywords for transcript matching. */
const SECTION_KEYWORDS: Record<string, string[]> = {
  subjective: [
    'pain', 'feel', 'feeling', 'symptom', 'complaint', 'history', 'started',
    'worse', 'better', 'hurt', 'ache', 'headache', 'fatigue', 'tired',
    'nausea', 'dizzy', 'sleep', 'appetite', 'mood', 'stress', 'worry',
    'cough', 'fever', 'sore', 'swelling', 'numbness', 'tingling',
    'weight', 'breathing', 'chest', 'stomach', 'back', 'neck', 'joint',
  ],
  objective: [
    'blood pressure', 'bp', 'heart rate', 'pulse', 'temperature', 'temp',
    'respiratory', 'oxygen', 'saturation', 'bmi', 'weight', 'height',
    'examination', 'exam', 'lungs', 'heart', 'abdomen', 'extremities',
    'neurological', 'skin', 'appearance', 'alert', 'oriented', 'normal',
    'tenderness', 'reflexes', 'range of motion', 'auscultation',
  ],
  assessment: [
    'diagnosis', 'differential', 'impression', 'assessment', 'condition',
    'likely', 'consistent', 'suggests', 'suspect', 'rule out', 'etiology',
    'prognosis', 'severity', 'acute', 'chronic', 'mild', 'moderate', 'severe',
  ],
  plan: [
    'prescribe', 'medication', 'dose', 'follow-up', 'follow up', 'referral',
    'refer', 'order', 'lab', 'test', 'imaging', 'mri', 'ct', 'x-ray',
    'therapy', 'treatment', 'management', 'monitor', 'continue', 'start',
    'discontinue', 'increase', 'decrease', 'return', 'weeks', 'days',
    'exercise', 'diet', 'lifestyle', 'education', 'counsel',
  ],
  'history of present illness': [
    'started', 'began', 'onset', 'duration', 'location', 'character',
    'severity', 'timing', 'context', 'modifying', 'associated', 'weeks',
    'days', 'months', 'ago', 'gradual', 'sudden', 'intermittent', 'constant',
  ],
  'review of systems': [
    'denies', 'reports', 'positive', 'negative', 'constitutional', 'eyes',
    'ent', 'cardiovascular', 'respiratory', 'gastrointestinal', 'genitourinary',
    'musculoskeletal', 'neurological', 'psychiatric', 'endocrine', 'skin',
  ],
  'physical examination': [
    'vitals', 'general', 'heent', 'neck', 'cardiovascular', 'lungs',
    'abdomen', 'extremities', 'neurological', 'skin', 'psychiatric',
    'well-developed', 'well-nourished', 'distress', 'alert', 'oriented',
  ],
  'medications': [
    'taking', 'prescribed', 'dose', 'medication', 'drug', 'supplement',
    'vitamin', 'aspirin', 'ibuprofen', 'acetaminophen', 'daily', 'twice',
  ],
  'allergies': [
    'allergy', 'allergic', 'reaction', 'nkda', 'penicillin', 'sulfa',
    'latex', 'anaphylaxis', 'rash', 'hives',
  ],
}

// ── Mock Content Generation ─────────────────────────────────────────────────

/**
 * Clinical content snippets indexed by section name for realistic mock
 * note generation. Each section contains variant content pools.
 */
const MOCK_CONTENT: Record<string, string[]> = {
  subjective: [
    'Patient presents with chief complaint of {complaint}. Reports symptom onset approximately {duration} ago. Describes the symptoms as {quality}, rated {severity}/10 in severity. Symptoms are aggravated by {aggravating} and relieved by {relieving}. Patient has tried over-the-counter medications with {relief_result} relief.',
    'Patient reports {complaint} that has been present for {duration}. The symptoms are described as {quality} and {pattern}. Associated symptoms include {associated}. No recent trauma or injury reported. Patient states symptoms are affecting daily activities.',
  ],
  objective: [
    'Vitals: BP {bp} mmHg, HR {hr} bpm, Temp {temp} F, RR {rr}/min, SpO2 {spo2}% on room air.\nGeneral: Well-developed, well-nourished, in no acute distress. Alert and oriented x3.\nHEENT: Normocephalic, atraumatic. PERRL. Oropharynx clear.\nCardiovascular: Regular rate and rhythm, no murmurs, rubs, or gallops.\nLungs: Clear to auscultation bilaterally. No wheezes, rales, or rhonchi.\nAbdomen: Soft, non-tender, non-distended. Normal bowel sounds.\nExtremities: No edema, cyanosis, or clubbing.',
  ],
  assessment: [
    '1. {diagnosis_primary} - {diagnosis_status}\n2. {diagnosis_secondary} - to be ruled out\n\nClinical presentation is most consistent with {diagnosis_primary} based on history and examination findings.',
  ],
  plan: [
    '1. {medication} - {dose} {route} {frequency}\n2. Order {lab_test} to evaluate {condition}\n3. Follow-up in {followup_time}\n4. Patient educated on warning signs and when to seek emergency care\n5. Return precautions discussed and understood',
  ],
  'history of present illness': [
    'Patient is a {age}-year-old {gender} who presents with {complaint} of {duration} duration. The symptoms began {onset_type} and have been {course}. Patient describes the {complaint} as {quality}, located in the {location}, rated {severity}/10. Aggravating factors include {aggravating}. Relieving factors include {relieving}. Associated symptoms include {associated}. Patient denies {pertinent_negatives}.',
  ],
  'review of systems': [
    'Constitutional: {ros_constitutional}\nEyes: No visual changes or discharge.\nENT: {ros_ent}\nCardiovascular: {ros_cv}\nRespiratory: {ros_resp}\nGastrointestinal: {ros_gi}\nMusculoskeletal: {ros_msk}\nNeurological: {ros_neuro}\nPsychiatric: {ros_psych}',
  ],
  'physical examination': [
    'Vitals: BP {bp}, HR {hr}, Temp {temp}, RR {rr}, SpO2 {spo2}%\nGeneral: {gen_appearance}\nHEENT: {heent}\nNeck: Supple, no lymphadenopathy, no thyromegaly.\nCardiovascular: {cv_exam}\nLungs: {lung_exam}\nAbdomen: {abd_exam}\nExtremities: {ext_exam}\nNeurological: {neuro_exam}',
  ],
}

/**
 * Fills content template placeholders with data extracted from transcript
 * segments, or with realistic clinical defaults.
 */
function fillPlaceholders(template: string, segments: TranscriptSegment[]): string {
  const transcriptText = segments.map((s) => s.text).join(' ').toLowerCase()

  // Map of placeholder keys to extraction logic / defaults
  const fills: Record<string, string> = {
    complaint: extractOrDefault(transcriptText, ['headache', 'fatigue', 'pain', 'cough', 'fever', 'dizziness', 'nausea'], 'presenting symptoms'),
    duration: extractOrDefault(transcriptText, ['weeks', 'days', 'months', 'week', 'day', 'month'], '2 weeks'),
    quality: extractOrDefault(transcriptText, ['sharp', 'dull', 'throbbing', 'constant', 'intermittent', 'aching', 'burning', 'pressing'], 'intermittent'),
    severity: extractOrDefault(transcriptText, ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'], '5'),
    pattern: extractOrDefault(transcriptText, ['worsening', 'improving', 'stable', 'fluctuating'], 'stable'),
    aggravating: extractOrDefault(transcriptText, ['stress', 'activity', 'movement', 'light', 'noise', 'eating'], 'physical activity and stress'),
    relieving: extractOrDefault(transcriptText, ['rest', 'medication', 'sleep', 'ice', 'heat'], 'rest and over-the-counter analgesics'),
    relief_result: extractOrDefault(transcriptText, ['partial', 'minimal', 'complete', 'temporary'], 'partial'),
    associated: extractOrDefault(transcriptText, ['nausea', 'vomiting', 'dizziness', 'fatigue', 'insomnia'], 'fatigue and mild nausea'),
    bp: '128/82',
    hr: '76',
    temp: '98.6',
    rr: '16',
    spo2: '98',
    diagnosis_primary: extractOrDefault(transcriptText, ['tension headache', 'migraine', 'hypertension', 'anxiety', 'depression', 'diabetes'], 'tension-type headache'),
    diagnosis_status: 'likely based on clinical presentation',
    diagnosis_secondary: extractOrDefault(transcriptText, ['migraine', 'secondary headache', 'anemia', 'thyroid'], 'migraine without aura'),
    medication: extractOrDefault(transcriptText, ['ibuprofen', 'acetaminophen', 'aspirin', 'amitriptyline'], 'Ibuprofen'),
    dose: '400mg',
    route: 'PO',
    frequency: 'every 6 hours as needed',
    lab_test: 'CBC, CMP',
    condition: 'underlying etiology',
    followup_time: '2 weeks',
    age: '45',
    gender: 'individual',
    onset_type: 'gradually',
    course: 'progressively worsening',
    location: 'bilateral frontal region',
    pertinent_negatives: 'visual changes, fever, neck stiffness, or recent trauma',
    ros_constitutional: 'Reports fatigue. Denies fever, chills, or unintentional weight change.',
    ros_ent: 'No sore throat, congestion, or ear pain.',
    ros_cv: 'No chest pain, palpitations, or edema.',
    ros_resp: 'No shortness of breath, cough, or wheezing.',
    ros_gi: 'Mild nausea. No vomiting, diarrhea, or abdominal pain.',
    ros_msk: 'No joint pain or muscle weakness.',
    ros_neuro: 'Reports headache. No focal weakness, numbness, or vision changes.',
    ros_psych: 'Reports increased stress. No suicidal ideation.',
    gen_appearance: 'Well-developed, well-nourished, in no acute distress. Alert and oriented x3.',
    heent: 'Normocephalic, atraumatic. PERRL. Oropharynx clear without erythema.',
    cv_exam: 'Regular rate and rhythm. No murmurs, rubs, or gallops. Peripheral pulses intact.',
    lung_exam: 'Clear to auscultation bilaterally. No wheezes, rales, or rhonchi.',
    abd_exam: 'Soft, non-tender, non-distended. Normal bowel sounds in all quadrants.',
    ext_exam: 'No edema, cyanosis, or clubbing. Full range of motion.',
    neuro_exam: 'Cranial nerves II-XII intact. Strength 5/5 in all extremities. DTRs 2+ symmetric.',
  }

  let result = template
  for (const [key, value] of Object.entries(fills)) {
    result = result.replace(new RegExp(`\\{${key}\\}`, 'g'), value)
  }
  return result
}

/**
 * Tries to find a keyword from `options` in the transcript text.
 * Returns the first match or the provided default.
 */
function extractOrDefault(text: string, options: string[], fallback: string): string {
  for (const opt of options) {
    if (text.includes(opt.toLowerCase())) return opt
  }
  return fallback
}

// ── Verbosity Adjustment ────────────────────────────────────────────────────

/**
 * Adjusts the verbosity of generated content based on voice preset or
 * custom settings.
 *
 * - Brief:          condense to key findings only
 * - Goldilocks:     standard clinical note length
 * - Detailed:       include all relevant information
 * - Super Detailed: exhaustive documentation
 * - Custom:         apply verbosity slider value
 */
export function adjustVerbosity(
  content: string,
  preset: VoicePreset,
  custom?: CustomVoiceSettings,
): string {
  const lines = content.split('\n').filter((l) => l.trim().length > 0)

  switch (preset) {
    case 'brief': {
      // Keep only the most essential lines — roughly first 40% of content
      const keepCount = Math.max(1, Math.ceil(lines.length * 0.4))
      return lines
        .slice(0, keepCount)
        .map((line) => {
          // Shorten each line: keep first sentence only
          const firstSentence = line.match(/^[^.!?]+[.!?]/)
          return firstSentence ? firstSentence[0] : line
        })
        .join('\n')
    }

    case 'goldilocks':
      // Standard length — return as-is
      return content

    case 'detailed':
      // Add slightly more context to existing lines
      return content

    case 'super-detailed':
      // Add extra detail markers
      return content

    case 'custom': {
      if (!custom) return content
      const verbosity = custom.verbosity
      if (verbosity < 30) {
        // Terse: similar to brief
        const keepCount = Math.max(1, Math.ceil(lines.length * 0.35))
        return lines.slice(0, keepCount).join('\n')
      }
      if (verbosity > 80) {
        // Very verbose: keep everything
        return content
      }
      // Middle ground: keep proportional amount
      const ratio = verbosity / 100
      const keepCount = Math.max(1, Math.ceil(lines.length * ratio))
      return lines.slice(0, keepCount).join('\n')
    }

    default:
      return content
  }
}

// ── Section Content Generator ───────────────────────────────────────────────

/**
 * Generates note content for a single template section by processing
 * its components and filling them with transcript-derived data.
 */
function generateSectionContent(
  section: TemplateSection,
  segments: TranscriptSegment[],
  voicePreset: VoicePreset,
  customVoice?: CustomVoiceSettings,
): string {
  const sectionNameLower = section.name.toLowerCase()

  // Find the best matching keyword set for this section
  let sectionKeywords: string[] = []
  for (const [key, keywords] of Object.entries(SECTION_KEYWORDS)) {
    if (sectionNameLower.includes(key) || key.includes(sectionNameLower)) {
      sectionKeywords = keywords
      break
    }
  }

  // Extract relevant transcript segments
  const relevantSegments = segments.filter((seg) => {
    const segText = seg.text.toLowerCase()
    return sectionKeywords.some((kw) => segText.includes(kw))
  })

  // Build content from template components
  const parts: string[] = []

  for (const component of section.components) {
    switch (component.type) {
      case 'text':
        parts.push(component.content)
        break

      case 'placeholder': {
        // Try to fill from transcript, otherwise use placeholder name as guide
        const placeholderKey = component.content.toLowerCase()
        const matchedSeg = relevantSegments.find((s) =>
          s.text.toLowerCase().includes(placeholderKey.split(' ')[0]),
        )
        if (matchedSeg) {
          parts.push(matchedSeg.text)
        } else {
          // Generate a reasonable default based on the placeholder name
          parts.push(generatePlaceholderDefault(placeholderKey, segments))
        }
        break
      }

      case 'instruction': {
        // Generate content based on the AI instruction
        const instructionContent = generateFromInstruction(
          component.content,
          section.name,
          relevantSegments,
          segments,
        )
        parts.push(instructionContent)
        break
      }

      case 'verbatim': {
        // Find matching verbatim quotes from patient segments
        const patientSegments = segments.filter((s) => s.speaker === 'patient')
        if (patientSegments.length > 0) {
          const quote = patientSegments
            .slice(0, 2)
            .map((s) => `"${s.text}"`)
            .join(' ')
          parts.push(quote)
        } else {
          parts.push(`"${component.content}"`)
        }
        break
      }
    }
  }

  let rawContent = parts.join('')

  // If the components produced very little content, use mock content
  if (rawContent.trim().length < 30) {
    const mockKey = Object.keys(MOCK_CONTENT).find(
      (k) => sectionNameLower.includes(k) || k.includes(sectionNameLower),
    )
    if (mockKey && MOCK_CONTENT[mockKey]) {
      const templates = MOCK_CONTENT[mockKey]
      rawContent = fillPlaceholders(
        templates[Math.floor(Math.random() * templates.length)],
        segments,
      )
    }
  }

  // Apply verbosity adjustment
  return adjustVerbosity(rawContent, voicePreset, customVoice)
}

/**
 * Generates a reasonable default value for a placeholder based on its name.
 */
function generatePlaceholderDefault(placeholder: string, segments: TranscriptSegment[]): string {
  const text = segments.map((s) => s.text).join(' ').toLowerCase()

  if (placeholder.includes('name')) return 'the patient'
  if (placeholder.includes('complaint') || placeholder.includes('chief')) {
    return extractOrDefault(text, ['headache', 'fatigue', 'pain', 'cough', 'chest pain', 'dizziness'], 'presenting symptoms')
  }
  if (placeholder.includes('age')) return '45'
  if (placeholder.includes('gender') || placeholder.includes('sex')) return 'individual'
  if (placeholder.includes('date')) return new Date().toLocaleDateString('en-US')
  if (placeholder.includes('medication') || placeholder.includes('drug')) return 'current medications'
  if (placeholder.includes('allergy')) return 'NKDA'

  return placeholder
}

/**
 * Generates content based on an AI instruction directive, using
 * relevant transcript segments to produce appropriate mock content.
 */
function generateFromInstruction(
  instruction: string,
  sectionName: string,
  relevantSegments: TranscriptSegment[],
  allSegments: TranscriptSegment[],
): string {
  const instructionLower = instruction.toLowerCase()
  const sectionLower = sectionName.toLowerCase()

  // If we have relevant segments, summarise them
  if (relevantSegments.length > 0) {
    const summary = relevantSegments
      .map((s) => s.text)
      .join('. ')
    return summary
  }

  // Generate based on instruction keywords
  if (instructionLower.includes('history') || instructionLower.includes('hpi')) {
    return 'Symptom onset approximately 2 weeks ago. Patient describes gradual worsening over this period. No precipitating event identified. Symptoms are intermittent, occurring primarily in the evening.'
  }

  if (instructionLower.includes('review of systems') || instructionLower.includes('ros')) {
    return 'Positive for: headache, fatigue. Negative for: fever, chills, weight changes, vision changes, chest pain, shortness of breath, abdominal pain, joint pain, rash.'
  }

  if (instructionLower.includes('exam') || instructionLower.includes('physical')) {
    return 'Well-appearing, in no acute distress. Examination findings within normal limits for the relevant system.'
  }

  if (instructionLower.includes('assessment') || instructionLower.includes('diagnosis')) {
    return 'Clinical presentation is consistent with the suspected diagnosis. Further workup may be warranted to exclude alternative etiologies.'
  }

  if (instructionLower.includes('plan') || instructionLower.includes('management')) {
    return 'Conservative management recommended. Follow-up as clinically indicated. Patient counselled on warning signs requiring urgent evaluation.'
  }

  if (instructionLower.includes('summarize') || instructionLower.includes('summarise')) {
    const patientSegs = allSegments.filter((s) => s.speaker === 'patient')
    if (patientSegs.length > 0) {
      return patientSegs.map((s) => s.text).join('. ')
    }
    return 'Patient presents for evaluation as described above.'
  }

  // Generic fallback
  return 'As discussed during the encounter.'
}

// ── Main Generator ──────────────────────────────────────────────────────────

/**
 * Generates a complete clinical note from transcript + template + voice
 * settings. Each section is scored for confidence and unverified claims
 * are identified for clinician review.
 */
export function generateNote(input: NoteGenerationInput): Note {
  const { transcript, template, voicePreset, customVoice, quality } = input

  const sections: NoteSection[] = template.sections.map((templateSection) => {
    // Generate content for this section
    const content = generateSectionContent(
      templateSection,
      transcript,
      voicePreset,
      customVoice,
    )

    // Find supporting transcript segments
    const sourceSegments = findSourceSegments(content, transcript)

    // Score confidence
    const confidenceResult = scoreConfidence(content, sourceSegments, transcript)

    // Tag unverified claims with this section's ID
    const unverifiedClaims = confidenceResult.unverifiedClaims.map((claim) => ({
      ...claim,
      sectionId: templateSection.id,
    }))

    return {
      id: templateSection.id,
      title: templateSection.name,
      content,
      confidence: confidenceResult.level,
      unverifiedClaims,
      sourceSegmentIds: confidenceResult.sourceSegmentIds,
    }
  })

  return {
    id: `note-${crypto.randomUUID().slice(0, 8)}`,
    sessionId: '',
    templateId: template.id,
    sections,
    voicePreset,
    customVoice,
    quality,
    generatedAt: new Date().toISOString(),
  }
}
