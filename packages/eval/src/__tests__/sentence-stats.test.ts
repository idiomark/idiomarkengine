import { describe, it, expect } from 'vitest'
import { sentenceStats, sentenceStatsForSet, ksDistance } from '../sentence-stats'

describe('sentenceStats', () => {
  it('reports mean, std, and burstiness', () => {
    const stats = sentenceStats('One two. One two three four five six seven.')
    // lengths [2, 7]: mean 4.5, variance ((2-4.5)^2+(7-4.5)^2)/2 = 6.25, std 2.5
    expect(stats.count).toBe(2)
    expect(stats.meanWords).toBeCloseTo(4.5, 10)
    expect(stats.stdWords).toBeCloseTo(2.5, 10)
    expect(stats.burstiness).toBeCloseTo(2.5 / 4.5, 10)
  })

  it('is 0-burstiness for uniform sentence lengths', () => {
    const stats = sentenceStats('One two three. Four five six.')
    expect(stats.burstiness).toBeCloseTo(0, 12)
  })

  it('handles empty text', () => {
    expect(sentenceStats('')).toEqual({ count: 0, meanWords: 0, stdWords: 0, burstiness: 0 })
  })
})

describe('sentenceStatsForSet', () => {
  it('pools sentences across texts', () => {
    const stats = sentenceStatsForSet(['One two.', 'One two three four five six seven.'])
    expect(stats.count).toBe(2)
    expect(stats.meanWords).toBeCloseTo(4.5, 10)
  })

  it('handles empty sets', () => {
    expect(sentenceStatsForSet([]).count).toBe(0)
  })
})

describe('ksDistance', () => {
  it('is 0 for identical samples', () => {
    const a = [1, 2, 3, 4]
    expect(ksDistance(a, a)).toBeCloseTo(0, 12)
  })

  it('is 1 for disjoint supports', () => {
    expect(ksDistance([1, 2, 3], [10, 11, 12])).toBeCloseTo(1, 12)
  })

  it('computes the sup of CDF gaps', () => {
    // a: [1,2,3,4]; b: [3,4,5,6] -> at x=2: Fa=0.5, Fb=0 -> D=0.5
    expect(ksDistance([1, 2, 3, 4], [3, 4, 5, 6])).toBeCloseTo(0.5, 12)
  })

  it('is symmetric', () => {
    expect(ksDistance([1, 5, 9], [2, 3, 10])).toBeCloseTo(ksDistance([2, 3, 10], [1, 5, 9]), 12)
  })

  it('returns 0 when either side is empty', () => {
    expect(ksDistance([], [1])).toBe(0)
    expect(ksDistance([1], [])).toBe(0)
  })
})
