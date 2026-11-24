/**
 * POST /api/train
 *
 * Personality training endpoint that analyzes conversation messages
 * and returns updated Idiomark personality data with scientifically-backed traits.
 *
 * Based on research:
 * - Big Five (OCEAN) traits with linguistic markers
 * - LIWC-22 validated linguistic categories
 * - Meta-analyses of personality from text
 */

import { NextRequest, NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

interface TrainMessage {
  role: 'user' | 'assistant'
  content: string
  timestamp: string
}

interface TrainRequest {
  messages: TrainMessage[]
  existingPersonality?: any // Idiomark personality object
}

interface TrainResponse {
  personality: any
  confidence: number
  samplesAnalyzed: number
  metadata: {
    timestamp: string
    messageCount: number
    totalWords: number
  }
}

interface ErrorResponse {
  error: string
  details?: string
}

/**
 * Scientifically-backed personality analysis
 *
 * Based on meta-analyses of linguistic markers and Big Five traits:
 * - Openness: Complex vocabulary, exclusive words, longer words, articles
 * - Conscientiousness: Achievement words, work-related terms, future tense
 * - Extraversion: Positive emotion words, social processes, first-person singular
 * - Agreeableness: Social words, collaboration terms, fewer negations
 * - Neuroticism: Negative emotion words, anxiety indicators, self-references
 */
function analyzeConversation(messages: TrainMessage[], existing?: any) {
  const userMessages = messages.filter(m => m.role === 'user')
  const allText = userMessages.map(m => m.content.toLowerCase()).join(' ')

  // ===== BASE METRICS =====
  const totalWords = userMessages.reduce((sum, m) => sum + m.content.split(/\s+/).length, 0)
  const avgSentenceLength = userMessages.length > 0
    ? totalWords / userMessages.reduce((sum, m) => sum + m.content.split(/[.!?]+/).length, 0)
    : 15

  // Count emoji
  const emojiRegex = /[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F700}-\u{1F77F}\u{1F780}-\u{1F7FF}\u{1F800}-\u{1F8FF}\u{1F900}-\u{1F9FF}\u{1FA00}-\u{1FA6F}\u{1FA70}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu
  const emojis = userMessages.flatMap(m => m.content.match(emojiRegex) || [])
  const uniqueEmojis = [...new Set(emojis)]

  // ===== LIWC-INSPIRED LINGUISTIC MARKERS =====
  // Based on validated psychological research

  // First person pronouns (self-focus indicator)
  const firstPersonSingular = (allText.match(/\b(i|me|my|mine|myself)\b/g) || []).length
  const firstPersonPlural = (allText.match(/\b(we|us|our|ours)\b/g) || []).length
  const thirdPerson = (allText.match(/\b(he|she|they|them|him|her)\b/g) || []).length

  // Emotion words (LIWC categories)
  const positiveEmotionWords = [
    'happy', 'love', 'great', 'good', 'awesome', 'excellent', 'amazing', 'wonderful',
    'excited', 'glad', 'pleased', 'delighted', 'joy', 'fun', 'enjoy',
    'beautiful', 'perfect', 'best', 'fantastic', 'brilliant', 'thank', 'thanks'
  ]
  const negativeEmotionWords = [
    'bad', 'hate', 'terrible', 'awful', 'horrible', 'worst', 'sad',
    'angry', 'upset', 'frustrated', 'annoying', 'disappointed', 'sorry',
    'afraid', 'scared', 'worried', 'anxious', 'stress', 'problem'
  ]

  const positiveEmotionCount = allText.split(/\s+/).filter(w =>
    positiveEmotionWords.some(PE => w.includes(PE))
  ).length
  const negativeEmotionCount = allText.split(/\s+/).filter(w =>
    negativeEmotionWords.some(NE => w.includes(NE))
  ).length

  // Cognitive process words (insight, causation, thinking)
  const cognitiveProcessWords = [
    'think', 'believe', 'know', 'understand', 'realize', 'thought', 'because',
    'reason', 'consider', 'suppose', 'figure', 'mean'
  ]
  const cognitiveProcessCount = allText.split(/\s+/).filter(w =>
    cognitiveProcessWords.some(CP => w.includes(CP))
  ).length

  // Social words (communication, relationships)
  const socialWords = [
    'talk', 'share', 'discuss', 'tell', 'say', 'speak', 'mention',
    'friend', 'team', 'together', 'with', 'join', 'meet'
  ]
  const socialWordsCount = allText.split(/\s+/).filter(w =>
    socialWords.some(SW => w.includes(SW))
  ).length

  // Work/achievement words
  const workWords = [
    'work', 'job', 'project', 'task', 'goal', 'accomplish', 'complete',
    'finish', 'deadline', 'productivity', 'success', 'achieve', 'build'
  ]
  const workWordsCount = allText.split(/\s+/).filter(w =>
    workWords.some(WW => w.includes(WW))
  ).length

  // Achievement words
  const achievementWords = [
    'win', 'success', 'goal', 'achieve', 'accomplish', 'complete',
    'earn', 'award', 'best', 'better', 'improve', 'progress'
  ]
  const achievementCount = allText.split(/\s+/).filter(w =>
    achievementWords.some(AW => w.includes(AW))
  ).length

  // Articles (complexity indicator - more articles = more formal/complex)
  const articleCount = (allText.match(/\b(a|an|the)\b/g) || []).length

  // Long words (>6 letters = sophistication)
  const longWordCount = allText.split(/\s+/).filter(w => w.length > 6).length

  // Negations (disagreeableness indicator)
  const negationCount = (allText.match(/\b(not|no|never|nothing|nowhere)\b/g) || []).length

  const totalWordCount = allText.split(/\s+/).length
  const wordRatio = (count: number) => totalWordCount > 0 ? count / totalWordCount : 0

  // ===== BIG FIVE TRAIT CALCULATIONS =====
  // Based on linguistic marker research

  // OPENNESS: Complex vocabulary, long words, articles, cognitive processes
  const opennessScore = Math.min(1,
    wordRatio(longWordCount) * 0.4 +
    wordRatio(articleCount) * 0.3 +
    wordRatio(cognitiveProcessCount) * 0.3
  )

  // CONSCIENTIOUSNESS: Achievement words, work words, low negations
  const conscientiousnessScore = Math.min(1,
    wordRatio(achievementCount) * 0.4 +
    wordRatio(workWordsCount) * 0.4 +
    (1 - wordRatio(negationCount)) * 0.2
  )

  // EXTRAVERSION: Social words, positive emotion, low third-person
  const extraversionScore = Math.min(1,
    wordRatio(socialWordsCount) * 0.4 +
    wordRatio(positiveEmotionCount) * 0.4 +
    (1 - wordRatio(thirdPerson)) * 0.2
  )

  // AGREEABLENESS: Social words, low negations, first-person plural
  const agreeablenessScore = Math.min(1,
    wordRatio(socialWordsCount) * 0.5 +
    wordRatio(firstPersonPlural) * 0.2 +
    (1 - wordRatio(negationCount)) * 0.3
  )

  // NEUROTICISM: Negative emotion, first-person singular (self-focus), anxiety
  const punctuationBonus = (allText.includes('?') || allText.includes('!')) ? 0.2 : 0
  const neuroticismScore = Math.min(1,
    wordRatio(negativeEmotionCount) * 0.5 +
    wordRatio(firstPersonSingular) * 0.3 +
    punctuationBonus
  )

  // Count punctuation
  const exclamations = userMessages.reduce((sum, m) => sum + (m.content.match(/!/g) || []).length, 0)
  const questions = userMessages.reduce((sum, m) => sum + (m.content.match(/\?/g) || []).length, 0)
  const ellipsis = userMessages.reduce((sum, m) => sum + (m.content.match(/\.\.\./g) || []).length, 0)

  // Build personality from conversation with scientific backing
  const personality = existing || {
    voice: {
      tone: { primary: 'casual', confidence: 0.5 },
      formality: 0.5,
      humor: 0.5,
      sarcasm: 0.5,
      enthusiasm: 0.5,
      directness: 0.5,
      // Big Five traits
      openness: opennessScore,
      conscientiousness: conscientiousnessScore,
      extraversion: extraversionScore,
      agreeableness: agreeablenessScore,
      neuroticism: neuroticismScore
    },
    patterns: {
      sentence_length: { mean: avgSentenceLength, stddev: 5 },
      emoji_usage: { frequency: 'low' as const, top_emojis: [], position: 'mixed' as const },
      punctuation: {
        exclamation_frequency: 0.1,
        question_frequency: 0.1,
        ellipsis_usage: 'low' as const
      },
      // LIWC-inspired categories
      liwc_categories: {
        first_person_singular: wordRatio(firstPersonSingular),
        first_person_plural: wordRatio(firstPersonPlural),
        third_person: wordRatio(thirdPerson),
        positive_emotion: wordRatio(positiveEmotionCount),
        negative_emotion: wordRatio(negativeEmotionCount),
        cognitive_process: wordRatio(cognitiveProcessCount),
        social_words: wordRatio(socialWordsCount),
        work_words: wordRatio(workWordsCount),
        achievement_words: wordRatio(achievementCount),
        articles: wordRatio(articleCount),
        long_words: wordRatio(longWordCount)
      }
    },
    domains: [] as Array<{ name: string; confidence: number; evidence?: string[] }>,
    values: [] as Array<{ name: string; sentiment: 'positive' | 'negative' | 'neutral'; confidence: number }>,
    knowledge: {
      frequent_terms: [] as string[],
      mentions: { people: [] as string[], projects: [] as string[], organizations: [] as string[] },
      topics: { primary: [] as string[], secondary: [] as string[] }
    }
  }

  // Update with incremental learning (smooth updates)
  const msgCount = Math.max(1, userMessages.length)
  personality.voice.tone.confidence = Math.min(0.95, personality.voice.tone.confidence + 0.02)

  // Smooth Big Five trait updates
  if (existing?.voice?.openness !== undefined) {
    personality.voice.openness = existing.voice.openness * 0.85 + opennessScore * 0.15
  }
  if (existing?.voice?.conscientiousness !== undefined) {
    personality.voice.conscientiousness = existing.voice.conscientiousness * 0.85 + conscientiousnessScore * 0.15
  }
  if (existing?.voice?.extraversion !== undefined) {
    personality.voice.extraversion = existing.voice.extraversion * 0.85 + extraversionScore * 0.15
  }
  if (existing?.voice?.agreeableness !== undefined) {
    personality.voice.agreeableness = existing.voice.agreeableness * 0.85 + agreeablenessScore * 0.15
  }
  if (existing?.voice?.neuroticism !== undefined) {
    personality.voice.neuroticism = existing.voice.neuroticism * 0.85 + neuroticismScore * 0.15
  }

  // Update enthusiasm based on exclamations
  personality.voice.enthusiasm = Math.max(0, Math.min(1,
    (personality.voice.enthusiasm || 0.5) * 0.9 +
    (exclamations / msgCount) * 0.5
  ))

  personality.voice.formality = Math.max(0, Math.min(1,
    (personality.voice.formality || 0.5) * 0.9 + 0.1
  ))

  personality.patterns.sentence_length.mean =
    (personality.patterns.sentence_length.mean || 15) * 0.8 + avgSentenceLength * 0.2

  // Update emoji usage
  const emojiFreq = emojis.length / Math.max(1, userMessages.length)
  let emojiCategory: 'none' | 'low' | 'medium' | 'high' = 'low'
  if (emojiFreq === 0) emojiCategory = 'none'
  else if (emojiFreq > 0.3) emojiCategory = 'high'
  else if (emojiFreq > 0.15) emojiCategory = 'medium'

  personality.patterns.emoji_usage = {
    frequency: emojiCategory,
    top_emojis: uniqueEmojis.slice(0, 10),
    position: 'mixed'
  }

  personality.patterns.punctuation = {
    exclamation_frequency: Math.min(1, exclamations / Math.max(1, userMessages.length)),
    question_frequency: Math.min(1, questions / Math.max(1, userMessages.length)),
    ellipsis_usage: ellipsis > 2 ? 'high' : ellipsis > 0 ? 'medium' : 'low'
  }

  // Extract frequent terms (open-vocabulary)
  const allWords = userMessages.flatMap(m =>
    m.content.toLowerCase().split(/\s+/).filter(w => w.length > 3)
  )
  const wordFreq = new Map<string, number>()
  allWords.forEach(w => wordFreq.set(w, (wordFreq.get(w) || 0) + 1))
  personality.knowledge.frequent_terms = [...wordFreq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(e => e[0])

  // Add LIWC categories to patterns
  if (!personality.patterns.liwc_categories) {
    personality.patterns.liwc_categories = {
      first_person_singular: wordRatio(firstPersonSingular),
      first_person_plural: wordRatio(firstPersonPlural),
      third_person: wordRatio(thirdPerson),
      positive_emotion: wordRatio(positiveEmotionCount),
      negative_emotion: wordRatio(negativeEmotionCount),
      cognitive_process: wordRatio(cognitiveProcessCount),
      social_words: wordRatio(socialWordsCount),
      work_words: wordRatio(workWordsCount),
      achievement_words: wordRatio(achievementCount),
      articles: wordRatio(articleCount),
      long_words: wordRatio(longWordCount)
    }
  } else {
    // Update existing LIWC categories
    personality.patterns.liwc_categories.first_person_singular =
      personality.patterns.liwc_categories.first_person_singular * 0.85 + wordRatio(firstPersonSingular) * 0.15
    personality.patterns.liwc_categories.positive_emotion =
      personality.patterns.liwc_categories.positive_emotion * 0.85 + wordRatio(positiveEmotionCount) * 0.15
    personality.patterns.liwc_categories.negative_emotion =
      personality.patterns.liwc_categories.negative_emotion * 0.85 + wordRatio(negativeEmotionCount) * 0.15
    personality.patterns.liwc_categories.cognitive_process =
      personality.patterns.liwc_categories.cognitive_process * 0.85 + wordRatio(cognitiveProcessCount) * 0.15
    personality.patterns.liwc_categories.social_words =
      personality.patterns.liwc_categories.social_words * 0.85 + wordRatio(socialWordsCount) * 0.15
  }

  return {
    personality,
    confidence: Math.min(0.95, 0.2 + Math.log10(userMessages.length + 1) * 0.25),
    samplesAnalyzed: userMessages.length
  }
}

export async function POST(request: NextRequest): Promise<NextResponse<TrainResponse | ErrorResponse>> {
  try {
    const body: TrainRequest = await request.json()

    if (!body.messages || !Array.isArray(body.messages)) {
      return NextResponse.json(
        { error: 'Messages array is required' },
        { status: 400 }
      )
    }

    if (body.messages.length === 0) {
      return NextResponse.json(
        { error: 'At least one message is required' },
        { status: 400 }
      )
    }

    // Analyze conversation with scientific backing
    const result = analyzeConversation(body.messages, body.existingPersonality)

    return NextResponse.json({
      ...result,
      metadata: {
        timestamp: new Date().toISOString(),
        messageCount: body.messages.length,
        totalWords: body.messages.reduce((sum, m) => sum + m.content.split(/\s+/).length, 0)
      }
    })
  } catch (error) {
    console.error('Train API error:', error)
    return NextResponse.json(
      {
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
