import { describe, it, expect } from 'vitest'
import {
  FUNCTION_WORDS,
  functionWordRates,
  functionWordTotal,
  meanFunctionWordRates,
  jensenShannon,
  cosine
} from '../function-words'

describe('FUNCTION_WORDS', () => {
  it('is a frozen fixed list (no duplicates)', () => {
    expect(new Set(FUNCTION_WORDS).size).toBe(FUNCTION_WORDS.length)
  })

  it('covers the pronoun/determiner/preposition/conjunction/auxiliary families', () => {
    for (const w of ['i', 'the', 'of', 'and', 'is', 'not']) {
      expect(FUNCTION_WORDS).toContain(w)
    }
  })
})

describe('functionWordRates', () => {
  it('rates per 1k tokens over the full fixed list', () => {
    const rates = functionWordRates('I think I am')
    // 2 "i" of 4 tokens => 500 per 1k
    expect(rates['i']).toBe(500)
    // "am": 1 of 4 => 250
    expect(rates['am']).toBe(250)
    // every list word present (0 when absent)
    expect(Object.keys(rates).length).toBe(FUNCTION_WORDS.length)
    expect(rates['zebra']).toBeUndefined() // not in list
  })

  it('returns all zeros for empty text', () => {
    const rates = functionWordRates('')
    for (const w of FUNCTION_WORDS) expect(rates[w]).toBe(0)
  })

  it('is deterministic', () => {
    const t = 'We will not go, and they will not know.'
    expect(functionWordRates(t)).toEqual(functionWordRates(t))
  })
})

describe('functionWordTotal', () => {
  it('sums the per-word rates', () => {
    const t = 'I am, and I will be.'
    const rates = functionWordRates(t)
    let sum = 0
    for (const w of FUNCTION_WORDS) sum += rates[w]
    expect(functionWordTotal(t)).toBeCloseTo(sum, 10)
  })
})

describe('meanFunctionWordRates', () => {
  it('is the unweighted per-text mean', () => {
    const mean = meanFunctionWordRates(['I am', 'the the the'])
    expect(mean['i']).toBe((500 + 0) / 2)
    expect(mean['the']).toBe((0 + 1000) / 2)
  })

  it('handles empty sets', () => {
    const mean = meanFunctionWordRates([])
    expect(mean['i']).toBe(0)
  })
})

describe('jensenShannon', () => {
  it('is 0 for identical distributions', () => {
    const p = functionWordRates('I think I am done')
    expect(jensenShannon(p, p)).toBeCloseTo(0, 12)
  })

  it('is bounded in [0, 1] (base 2)', () => {
    const a = functionWordRates('I am sure it is fine')
    const b = functionWordRates('the the the of of and and')
    const d = jensenShannon(a, b)
    expect(d).toBeGreaterThan(0)
    expect(d).toBeLessThanOrEqual(1)
  })

  it('is symmetric', () => {
    const a = functionWordRates('I think therefore I am')
    const b = functionWordRates('they will not go')
    expect(jensenShannon(a, b)).toBeCloseTo(jensenShannon(b, a), 12)
  })

  it('returns 0 when one side is empty', () => {
    const a = functionWordRates('I am here')
    expect(jensenShannon(a, {})).toBe(0)
    expect(jensenShannon({}, a)).toBe(0)
  })
})

describe('cosine', () => {
  it('is 1 for identical vectors', () => {
    const p = functionWordRates('I am here and there')
    expect(cosine(p, p)).toBeCloseTo(1, 12)
  })

  it('is 1 when both are empty (degenerate)', () => {
    expect(cosine({}, {})).toBe(1)
  })

  it('decreases with dissimilarity', () => {
    const a = { x: 1, y: 0 }
    const b = { x: 1, y: 1 }
    const c = { x: 0, y: 1 }
    expect(cosine(a, b)).toBeGreaterThan(cosine(a, c))
  })
})
