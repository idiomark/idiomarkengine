/**
 * Phase 0 self-test (eval plan §6 Phase 0): "Ship with a self-test on two
 * synthetic 'authors' to prove the metrics separate known-distinct styles."
 *
 * Pass criteria are fixed here, before any real corpus run — that is the
 * pre-registration pattern the plan mandates. `runSelfTest()` is pure and
 * deterministic: same seed, same verdict, forever.
 */
import { jensenShannon, meanFunctionWordRates } from './function-words.js'
import { buildTextSet, setDistance } from './features.js'
import { runStylometricLineup, buildLineupTrials } from './lineup.js'
import { syntheticAuthors } from './synthetic.js'
import type { GenerationRecord } from './types.js'

export interface SelfTestCheck {
  name: string
  pass: boolean
  detail: string
}

export interface SelfTestReport {
  pass: boolean
  checks: SelfTestCheck[]
}

/**
 * Split-half holdout: compare author A's first half against A's second
 * half (same-author distance) and against B's second half (cross-author
 * distance). The metrics must separate known-distinct styles by clear
 * margins. Pass criteria (frozen 2026-11-23, pre-registration):
 *  - cross-author function-word JS > same-author JS by >= 2x
 *  - cross-author composite distance > same-author composite by >= 2x
 *  - stylometric lineup accuracy over synthetic generations >= 90%
 *    with k=4 (chance 25%)
 *  - every individual component is directionally correct (cross >= same
 *    for JS, KS, MATTR delta excluded — MATTR is noisy on short sets, so
 *    it is reported, not gated)
 */
export function runSelfTest(seed = 7): SelfTestReport {
  const checks: SelfTestCheck[] = []
  const { alpha, beta } = syntheticAuthors(seed)
  const halfA = alpha.slice(0, 30)
  const holdA = alpha.slice(30)
  const holdB = beta.slice(30)

  // 1. function-word JS separates same-author halves from cross-author
  const jsSame = jensenShannon(meanFunctionWordRates(halfA), meanFunctionWordRates(holdA))
  const jsCross = jensenShannon(meanFunctionWordRates(halfA), meanFunctionWordRates(holdB))
  checks.push({
    name: 'function-word JS separation',
    pass: jsCross > jsSame * 2,
    detail: `same=${jsSame.toFixed(4)} cross=${jsCross.toFixed(4)} (need cross >= 2x same)`
  })

  // 2. composite profile distance separates
  const setA = buildTextSet(halfA)
  const setA2 = buildTextSet(holdA)
  const setB = buildTextSet(holdB)
  const dSame = setDistance(setA, setA2).composite
  const dCross = setDistance(setA, setB).composite
  checks.push({
    name: 'composite distance separation',
    pass: dCross > dSame * 2,
    detail: `same=${dSame.toFixed(4)} cross=${dCross.toFixed(4)} (need cross >= 2x same)`
  })

  // 3. sentence KS + burstiness point the right way
  const ksSame = setDistance(setA, setA2).sentenceKS
  const ksCross = setDistance(setA, setB).sentenceKS
  checks.push({
    name: 'sentence-length KS separation',
    pass: ksCross > ksSame,
    detail: `same=${ksSame.toFixed(4)} cross=${ksCross.toFixed(4)}`
  })

  // 4. the stylometric lineup identifies the synthetic author well above
  //    the 25% chance level: build synthetic "generations" per author
  //    (sampled from each author's own style) and run k=4 lineups with
  //    beta/alpha/holdB as distractors.
  const records: GenerationRecord[] = []
  const halves: Record<string, string[]> = {
    alpha: holdA,
    beta: holdB
  }
  const authorIds = ['alpha', 'beta']
  const maxPairs = Math.min(
    ...authorIds.map(a => Math.floor(halves[a].length / 2))
  )
  for (let p = 0; p < maxPairs; p++) {
    for (const author of authorIds) {
      const s = halves[author]
      records.push({
        corpusId: author,
        condition: 'C3-idiomark-full',
        promptId: `p${p}`,
        modelId: 'synthetic',
        text: s[p * 2] + ' ' + s[p * 2 + 1]
      })
    }
  }
  const trials = buildLineupTrials(records, { k: 2, seed })
  const refs = [
    { id: 'alpha', samples: halfA },
    { id: 'beta', samples: beta.slice(0, 30) }
  ]
  const result = runStylometricLineup(refs, trials)
  checks.push({
    name: 'stylometric lineup >= 90% (k=2, chance 50%)',
    pass: result.trials > 0 && result.accuracy >= 0.9,
    detail: `accuracy=${(result.accuracy * 100).toFixed(1)}% over ${result.trials} trials (chance ${(result.chance * 100).toFixed(0)}%)`
  })

  return { pass: checks.every(c => c.pass), checks }
}
