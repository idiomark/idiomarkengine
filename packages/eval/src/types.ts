/**
 * Shared types for the @idiomark/eval offline metrics library.
 *
 * Everything in this package is deterministic and offline: no LLM calls,
 * no network. Adapters that produce generations run elsewhere (Phase 1);
 * this library consumes plain text and scores it.
 *
 * @module @idiomark/eval
 */

/** A named set of held-out writing samples for one corpus/author. */
export interface AuthorCorpus {
  /** Stable corpus id (used as lineup key and in result tables). */
  id: string
  /** Held-out samples the prompt pipeline never saw (eval plan §2). */
  samples: string[]
}

/** Rates per 1k tokens over a fixed function-word list. */
export type FunctionWordRates = Record<string, number>

/** Sentence-length statistics (eval plan §3.1). */
export interface SentenceStats {
  /** Total sentences counted. */
  count: number
  meanWords: number
  stdWords: number
  /** std/mean of sentence lengths; 0 when fewer than 2 sentences. */
  burstiness: number
}

/** LIWC-style open-lexicon category rates per 1k tokens. */
export type CategoryRates = Record<string, number>

/**
 * Aggregated stylometric profile of a set of texts.
 * This is the unit compared for stylometric distance (§3.1) and
 * cross-model divergence (§3.4).
 */
export interface FeatureProfile {
  functionWords: FunctionWordRates
  sentence: SentenceStats
  mattr: number
  categories: CategoryRates
}

/**
 * A single lineup trial: one true author continuation among distractors
 * (eval plan §3.3). Candidates are shuffled into presentation order by
 * a seeded PRNG so trial construction is reproducible.
 */
export interface LineupTrial {
  trialId: string
  /** The corpus/author whose continuation is the correct answer. */
  targetAuthor: string
  /** The prompt the candidates respond to (for cross-referencing runs). */
  promptId: string
  /** Condition id (C0..C4) this trial was drawn from. */
  condition: string
  correctIndex: number
  candidates: Array<{ authorId: string; text: string }>
}

/** A judge's (human, LLM, or classifier) answer for one trial. */
export interface LineupPrediction {
  trialId: string
  selectedIndex: number
}

/** Scored result of a set of lineup trials. */
export interface LineupResult {
  trials: number
  correct: number
  /** correct / trials; 0 when trials === 0. */
  accuracy: number
  /** 1/k chance level averaged over trials (k may vary per trial). */
  chance: number
  /** Wilson 95% interval around `accuracy`. */
  ci95: [number, number]
  perAuthor: Record<string, { correct: number; total: number }>
  /** Correct/total per condition id. */
  perCondition: Record<string, { correct: number; total: number }>
}

/** A condition id in the pre-registered grid (eval plan §2). */
export type ConditionId = 'C0-none' | 'C1-system-prompt' | 'C2-few-shot' | 'C3-idiomark-full' | 'C4-idiomark-ablated'

/** One generation record as consumed by lineup assembly. */
export interface GenerationRecord {
  corpusId: string
  condition: ConditionId
  promptId: string
  /** Which model family produced this output (for cross-model variants). */
  modelId: string
  text: string
}
