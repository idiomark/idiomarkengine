import { describe, it, expect } from 'vitest'
import { analyzeTextPatterns } from '../analyzer-nlp'

describe('analyzeTextPatterns', () => {
  it('should calculate sentence length statistics', () => {
    const text = 'Hello world. This is a test sentence. Short one. This one is longer and has more words in it.'
    const result = analyzeTextPatterns(text)

    expect(result.sentence_length.mean).toBeGreaterThan(0)
    expect(result.sentence_length.stddev).toBeGreaterThanOrEqual(0)
  })

  it('should detect emoji usage', () => {
    const text = 'Hello 🚀 world 💻 this is 🔥 great!'
    const result = analyzeTextPatterns(text)

    expect(result.emoji_usage.frequency).toBe('high')
    expect(result.emoji_usage.top_emojis).toContain('🚀')
  })

  it('should calculate punctuation frequency', () => {
    const text = 'Wow! This is amazing! Really? Yes! Cool.'
    const result = analyzeTextPatterns(text)

    expect(result.punctuation.exclamation_frequency).toBeGreaterThan(0)
    expect(result.punctuation.question_frequency).toBeGreaterThan(0)
  })
})
