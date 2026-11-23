import { describe, it, expect } from 'vitest'
import { runSelfTest } from '../selftest'
import { FROZEN, CONDITIONS, PRE_REGISTRATION_VERSION } from '../config'
import { syntheticAuthors } from '../synthetic'

describe('runSelfTest (Phase 0 gate)', () => {
  it('passes on the frozen synthetic-author separation criteria', () => {
    const report = runSelfTest(7)
    for (const check of report.checks) {
      if (!check.pass) {
        throw new Error(`self-test check failed: ${check.name} — ${check.detail}`)
      }
    }
    expect(report.pass).toBe(true)
  })

  it('is deterministic across reruns', () => {
    const a = runSelfTest(7)
    const b = runSelfTest(7)
    expect(a).toEqual(b)
  })

  it('reports all four checks', () => {
    const report = runSelfTest(7)
    expect(report.checks.map(c => c.name)).toEqual([
      'function-word JS separation',
      'composite distance separation',
      'sentence-length KS separation',
      'stylometric lineup >= 90% (k=2, chance 50%)'
    ])
  })
})

describe('frozen config', () => {
  it('pins the headline metric to lineup accuracy (ruling #5)', () => {
    expect(FROZEN.headlineMetric).toBe('lineup-accuracy')
    expect(FROZEN.primaryConfirmatory).toBe('judge-pairwise-winrate-vs-C2')
  })

  it('pins lineup k to the planned 4-5 range', () => {
    expect(FROZEN.lineupK).toBeGreaterThanOrEqual(4)
    expect(FROZEN.lineupK).toBeLessThanOrEqual(5)
  })

  it('pins the MATTR window and the C2 budget parity tolerance', () => {
    expect(FROZEN.mattrWindow).toBe(100)
    expect(FROZEN.budgetParityTolerance).toBe(0.1)
  })

  it('declares all five conditions from the plan grid', () => {
    expect(CONDITIONS).toEqual([
      'C0-none', 'C1-system-prompt', 'C2-few-shot', 'C3-idiomark-full', 'C4-idiomark-ablated'
    ])
  })

  it('carries a pre-registration version + date', () => {
    expect(PRE_REGISTRATION_VERSION).toBe('1.0.0')
    expect(FROZEN.selfTest.minLineupAccuracy).toBe(0.9)
  })
})

describe('syntheticAuthors', () => {
  it('produces deterministic distinct styles', () => {
    const a = syntheticAuthors(7)
    const b = syntheticAuthors(7)
    expect(a).toEqual(b)
    // beta writes longer sentences
    const aAvg = a.alpha.join(' ').length / a.alpha.length
    const bAvg = a.beta.join(' ').length / a.beta.length
    expect(bAvg).toBeGreaterThan(aAvg)
    expect(a.alpha.length).toBeGreaterThan(0)
  })
})
