import { describe, it, expect } from 'vitest'
import { mattr, mattrForSet, DEFAULT_MATTR_WINDOW } from '../mattr'

describe('mattr', () => {
  it('window 100: short texts fall back to plain TTR', () => {
    const text = 'a b c d a b c d' // 8 tokens, 4 types
    expect(mattr(text)).toBeCloseTo(0.5, 12)
    expect(DEFAULT_MATTR_WINDOW).toBe(100)
  })

  it('is 1 for a text with all-unique tokens', () => {
    const text = Array.from({ length: 120 }, (_, i) => `w${i}`).join(' ')
    expect(mattr(text)).toBeCloseTo(1, 12)
  })

  it('is 0 for empty text', () => {
    expect(mattr('')).toBe(0)
  })

  it('decreases as repetition increases (long text)', () => {
    const varied = Array.from({ length: 400 }, (_, i) => `w${i % 200}`).join(' ')
    const repetitive = Array.from({ length: 400 }, (_, i) => `w${i % 5}`).join(' ')
    expect(mattr(varied)).toBeGreaterThan(mattr(repetitive))
  })

  it('matches a naive sliding-window reference on a small case', () => {
    const text = 'a b c a b c a b c' // 9 tokens, window 5
    const naive = (): number => {
      const tokens = text.split(' ')
      const w = 5
      const vals: number[] = []
      for (let i = 0; i + w <= tokens.length; i++) {
        vals.push(new Set(tokens.slice(i, i + w)).size / w)
      }
      return vals.reduce((x, y) => x + y, 0) / vals.length
    }
    expect(mattr(text, 5)).toBeCloseTo(naive(), 12)
  })

  it('is deterministic', () => {
    const t = 'some reasonably long text with a mixture of tokens repeated some tokens repeated'
    expect(mattr(t)).toBe(mattr(t))
  })
})

describe('mattrForSet', () => {
  it('token-weights across texts', () => {
    // 'a b' (2 tokens, TTR 1), 'a a a a' (4 tokens, TTR 0.25) -> (1*2 + 0.25*4)/6
    expect(mattrForSet(['a b', 'a a a a'])).toBeCloseTo((1 * 2 + 0.25 * 4) / 6, 12)
  })

  it('handles empty sets', () => {
    expect(mattrForSet([])).toBe(0)
  })
})
