import { describe, it, expect } from 'vitest'
import { OPEN_LEXICON, categoryRates, meanCategoryRates } from '../categories'

describe('OPEN_LEXICON', () => {
  it('declares the six schema categories', () => {
    expect(Object.keys(OPEN_LEXICON).sort()).toEqual([
      'achievement',
      'cognitive_process',
      'first_person',
      'negative_emotion',
      'positive_emotion',
      'social'
    ].sort())
  })
})

describe('categoryRates', () => {
  it('rates per 1k tokens, per category', () => {
    // tokens: i think i am good -> 5 tokens
    const rates = categoryRates('I think I am good')
    // first_person: i, i -> 2/5 * 1000 = 400 (note: 'am' is a function word, not first_person)
    expect(rates.first_person).toBe(400)
    // cognitive_process: think -> 200
    expect(rates.cognitive_process).toBe(200)
    // positive_emotion: good -> 200
    expect(rates.positive_emotion).toBe(200)
    // social, achievement, negative untouched
    expect(rates.social).toBe(0)
    expect(rates.achievement).toBe(0)
    expect(rates.negative_emotion).toBe(0)
  })

  it('supports * prefix wildcards', () => {
    const rates = categoryRates('that was a frustrating and frustratingly bad day')
    expect(rates.negative_emotion).toBeGreaterThan(0)
  })

  it('a token can hit multiple categories', () => {
    const rates = categoryRates('we finished the good work together')
    expect(rates.achievement).toBeGreaterThan(0)
    expect(rates.social).toBeGreaterThan(0)
    expect(rates.positive_emotion).toBeGreaterThan(0)
  })

  it('always returns all declared categories', () => {
    const rates = categoryRates('')
    for (const c of Object.keys(OPEN_LEXICON)) expect(rates[c]).toBe(0)
  })

  it('is deterministic', () => {
    const t = 'I think my friends achieved a great launch and fixed the broken build.'
    expect(categoryRates(t)).toEqual(categoryRates(t))
  })
})

describe('meanCategoryRates', () => {
  it('is the per-text mean', () => {
    const mean = meanCategoryRates(['I am happy', 'nothing here'])
    // 'I am happy' -> 3 tokens; first_person 'i' 1/3*1000 = 333.33, positive 'happy' 333.33
    expect(mean.first_person).toBeCloseTo((1000 / 3) / 2, 10)
    expect(mean.positive_emotion).toBeCloseTo((1000 / 3) / 2, 10)
  })
})
