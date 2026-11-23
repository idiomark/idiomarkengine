/**
 * @idiomark/eval — offline metrics library for the idiomark persona-fidelity
 * evaluation (eval plan Phase 0).
 *
 * Deterministic, offline, $0: no LLM calls, no network, no paid APIs.
 * Scope:
 *  - stylometric similarity metrics (eval plan §3.1): function-word
 *    rates + JS divergence, sentence stats + burstiness + KS distance,
 *    MATTR (window 100), LIWC-style open-lexicon category rates
 *  - lineup identification scoring machinery — the headline metric
 *    (§3.3) — including a deterministic stylometric judge
 *  - cross-model divergence via composite feature distance (§3.4)
 *  - seeded synthetic authors + a frozen self-test that proves the
 *    metrics separate known-distinct styles
 *  - frozen experimental config (pre-registration of record)
 *
 * Generation adapters (Phase 1) and LLM judges (Phase 2) live elsewhere;
 * they consume text and call into this library.
 *
 * @module @idiomark/eval
 */

export * from './types.js'
export * from './tokenize.js'
export {
  FUNCTION_WORDS,
  functionWordRates,
  functionWordTotal,
  meanFunctionWordRates,
  jensenShannon,
  cosine
} from './function-words.js'
export { sentenceStats, sentenceStatsForSet, ksDistance } from './sentence-stats.js'
export { DEFAULT_MATTR_WINDOW, mattr, mattrForSet } from './mattr.js'
export { OPEN_LEXICON, categoryRates, meanCategoryRates } from './categories.js'
export type { CategoryLexicon } from './categories.js'
export { buildTextSet, setDistance } from './features.js'
export type { TextSet, ProfileDistanceBreakdown } from './features.js'
export {
  buildLineupTrials,
  scoreLineup,
  classifyByStylometry,
  runStylometricLineup
} from './lineup.js'
export type { LineupAssemblyOptions } from './lineup.js'
export { mulberry32, seededShuffle, wilsonInterval, mean, bootstrapMeanCI } from './stats.js'
export { syntheticAuthors } from './synthetic.js'
export { runSelfTest } from './selftest.js'
export type { SelfTestCheck, SelfTestReport } from './selftest.js'
export { FROZEN, CONDITIONS, PRE_REGISTRATION_VERSION, PRE_REGISTRATION_DATE } from './config.js'
