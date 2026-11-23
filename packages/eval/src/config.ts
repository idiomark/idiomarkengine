/**
 * Frozen experimental config — pre-registration of record
 * (eval plan §0 rulings + §6 Phase 0 deliverable).
 *
 * Values here are fixed BEFORE any generation run. Changing them after
 * results exist invalidates the eval; any change must be versioned as a
 * new pre-registration (bump PRE_REGISTRATION_VERSION with a note).
 */
import type { ConditionId } from './types.js'

export const PRE_REGISTRATION_VERSION = '1.0.0'
/** Date the primary metric + pass criteria were frozen. */
export const PRE_REGISTRATION_DATE = '2026-11-23'

/** Condition grid, eval plan §2 (K=5). */
export const CONDITIONS: readonly ConditionId[] = [
  'C0-none',
  'C1-system-prompt',
  'C2-few-shot',
  'C3-idiomark-full',
  'C4-idiomark-ablated'
]

export const FROZEN = {
  /** Headline metric (ruling #5): lineup identification accuracy by condition. */
  headlineMetric: 'lineup-accuracy' as const,
  /** Primary confirmatory metric: judge pairwise win-rate vs C2. */
  primaryConfirmatory: 'judge-pairwise-winrate-vs-C2' as const,
  /** Stylometric distances are secondary/mechanistic (circularity §7.1). */
  stylometricRole: 'secondary-mechanistic' as const,

  /** Lineup size k (plan §3.3: k = 4-5; chance = 1/k). */
  lineupK: 4,
  /** MATTR window. */
  mattrWindow: 100,
  /** Token-budget parity tolerance for C2 vs C3 (±10%). */
  budgetParityTolerance: 0.1,

  /** Seed-variance re-runs: 3 seeds on a 20% subset (plan §5). */
  seedReRuns: { seeds: [0, 1, 2], subsetFraction: 0.2 },

  /** Pilot grid before the full run: 2 corpora x all models x all conditions x 5 prompts. */
  pilot: { corpora: 2, prompts: 5 },

  /**
   * Self-test pass thresholds (see selftest.ts). The metrics library
   * must separate two known-distinct synthetic authors before Phase 1.
   */
  selfTest: {
    jsSeparationFactor: 2,
    compositeSeparationFactor: 2,
    minLineupAccuracy: 0.9
  }
} as const
