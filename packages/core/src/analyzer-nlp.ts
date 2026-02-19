import type { Patterns } from './types'

/**
 * Analyze text patterns for personality extraction
 */
export function analyzeTextPatterns(text: string): Patterns {
  const sentences = extractSentences(text)
  const words = extractWords(text)
  const emojis = extractEmojis(text)

  return {
    sentence_length: calculateSentenceStats(sentences),
    emoji_usage: analyzeEmojiUsage(emojis),
    punctuation: analyzePunctuation(text),
    capitalization: analyzeCapitalization(text)
  }
}

function extractSentences(text: string): string[] {
  // Split on sentence-ending punctuation
  return text
    .split(/[.!?]+/)
    .map(s => s.trim())
    .filter(s => s.length > 0)
}

function extractWords(text: string): string[] {
  return text
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length > 0)
}

function extractEmojis(text: string): string[] {
  const emojiRegex = /[\p{Emoji_Presentation}\p{Extended_Pictographic}]/gu
  return text.match(emojiRegex) || []
}

function calculateSentenceStats(sentences: string[]): { mean: number; stddev: number } {
  if (sentences.length === 0) return { mean: 0, stddev: 0 }

  const lengths = sentences.map(s => s.split(/\s+/).length)
  const mean = lengths.reduce((a, b) => a + b, 0) / lengths.length
  const variance = lengths.reduce((sum, l) => sum + Math.pow(l - mean, 2), 0) / lengths.length
  const stddev = Math.sqrt(variance)

  return { mean: Math.round(mean * 10) / 10, stddev: Math.round(stddev * 10) / 10 }
}

function analyzeEmojiUsage(emojis: string[]): Patterns['emoji_usage'] {
  const frequency: Patterns['emoji_usage']['frequency'] =
    emojis.length === 0 ? 'none' :
    emojis.length === 1 ? 'low' :
    emojis.length < 3 ? 'medium' : 'high'

  // Count emoji occurrences
  const counts = new Map<string, number>()
  emojis.forEach(e => counts.set(e, (counts.get(e) || 0) + 1))

  // Sort by frequency and take top 5
  const topEmojis = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([emoji]) => emoji)

  return {
    frequency,
    top_emojis: topEmojis
  }
}

function analyzePunctuation(text: string): Patterns['punctuation'] {
  const sentences = extractSentences(text)
  const totalSentences = sentences.length || 1

  const exclamations = (text.match(/!/g) || []).length
  const questions = (text.match(/\?/g) || []).length
  const ellipses = (text.match(/\.\.\./g) || []).length

  return {
    exclamation_frequency: Math.round((exclamations / totalSentences) * 100) / 100,
    question_frequency: Math.round((questions / totalSentences) * 100) / 100,
    ellipsis_usage: ellipses === 0 ? 'none' : ellipses < 3 ? 'low' : ellipses < 10 ? 'medium' : 'high'
  }
}

function analyzeCapitalization(text: string): Patterns['capitalization'] {
  const words = extractWords(text)
  const allCapsWords = words.filter(w => w.length > 1 && w === w.toUpperCase() && /[A-Z]/.test(w))

  return {
    all_caps_frequency: words.length > 0 ? allCapsWords.length / words.length : 0,
    random_caps: false // Would need more sophisticated analysis
  }
}
