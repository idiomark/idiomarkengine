import { describe, it, expect } from 'vitest'
import { mulberry32, seededShuffle, wilsonInterval, mean, bootstrapMeanCI } from '../stats'

describe('mulberry32', () => {
  it('is deterministic for the same seed', () => {
    const a = mulberry32(42)
    const b = mulberry32(42)
    for (let i = 0; i < 20; i++) expect(a()).toBe(b())
  })

  it('differs across seeds', () => {
    expect(mulberry32(1)()).not.toBe(mulberry32(2)())
  })

  it('stays in [0, 1)', () => {
    const r = mulberry32(7)
    for (let i = 0; i < 500; i++) {
      const v = r()
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThan(1)
    }
  })
})

describe('seededShuffle', () => {
  it('is a permutation', () => {
    const items = [1, 2, 3, 4, 5, 6, 7, 8]
    const out = seededShuffle(items, mulberry32(3))
    expect([...out].sort((x, y) => x - y)).toEqual(items)
    expect(items).toEqual([1, 2, 3, 4, 5, 6, 7, 8]) // input untouched
  })

  it('is deterministic', () => {
    const items = [1, 2, 3, 4, 5]
    expect(seededShuffle(items, mulberry32(9))).toEqual(seededShuffle(items, mulberry32(9)))
  })
})

describe('wilsonInterval', () => {
  it('contains the point estimate', () => {
    const [lo, hi] = wilsonInterval(7, 10)
    expect(lo).toBeLessThan(0.7)
    expect(hi).toBeGreaterThan(0.7)
  })

  it('is within [0, 1]', () => {
    for (const [s, n] of [[0, 10], [10, 10], [3, 25]] as const) {
      const [lo, hi] = wilsonInterval(s, n)
      expect(lo).toBeGreaterThanOrEqual(0)
      expect(hi).toBeLessThanOrEqual(1)
    }
  })

  it('returns [0,0] for n=0', () => {
    expect(wilsonInterval(0, 0)).toEqual([0, 0])
  })

  it('narrows with larger n', () => {
    const small = wilsonInterval(5, 10)
    const large = wilsonInterval(500, 1000)
    expect(large[1] - large[0]).toBeLessThan(small[1] - small[0])
  })
})

describe('mean', () => {
  it('averages and handles empty', () => {
    expect(mean([1, 2, 3])).toBe(2)
    expect(mean([])).toBe(0)
  })
})

describe('bootstrapMeanCI', () => {
  it('is deterministic given a seed', () => {
    const v = [0.3, 0.5, 0.7, 0.9]
    expect(bootstrapMeanCI(v, 5)).toEqual(bootstrapMeanCI(v, 5))
  })

  it('contains the sample mean (usually) and is ordered', () => {
    const v = Array.from({ length: 50 }, (_, i) => 0.2 + (i % 10) * 0.05)
    const [lo, hi] = bootstrapMeanCI(v, 1)
    expect(lo).toBeLessThanOrEqual(hi)
    const m = mean(v)
    expect(lo).toBeLessThanOrEqual(m + 1e-9)
    expect(hi).toBeGreaterThanOrEqual(m - 1e-9)
  })

  it('returns [0,0] for empty input', () => {
    expect(bootstrapMeanCI([])).toEqual([0, 0])
  })
})
