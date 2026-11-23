/**
 * Lineup identification scoring — the paper's headline metric
 * (eval plan §3.3, pre-registered ruling #5).
 *
 * Protocol: for a target author and a prompt, one real human continuation
 * from the held-out split sits among k-1 candidate continuations from
 * k-1 OTHER corpora (distractor discipline: distractors never come from
 * the same corpus's other conditions). Chance = 1/k.
 *
 * This module provides:
 *  - trial assembly from generation records (seeded, reproducible)
 *  - scoring of any judge's predictions (human, LLM adapter, classifier)
 *  - a deterministic stylometric classifier as the offline judge
 *
 * LLM/LLM-ensemble judges are Phase 2 adapters; they call scoreLineup
 * the same way.
 */
import { seededShuffle, mulberry32, wilsonInterval } from './stats.js'
import { buildTextSet, setDistance } from './features.js'
import type {
  AuthorCorpus,
  ConditionId,
  GenerationRecord,
  LineupPrediction,
  LineupResult,
  LineupTrial
} from './types.js'

export interface LineupAssemblyOptions {
  /** Lineup size k (plan: 4-5; default 4). */
  k?: number
  /** PRNG seed for candidate-order shuffling (default 0). */
  seed?: number
  /** Restrict to one condition, e.g. 'C3-idiomark-full'. Omit for all. */
  condition?: ConditionId
  /** Restrict to one corpus as target. Omit for all corpora. */
  targetCorpus?: string
  /** Restrict targets to generations from one model (cross-model variant). */
  modelId?: string
}

/**
 * Assemble lineup trials from generation records + held-out references.
 *
 * For each (corpus, condition, prompt) generation, the trial's correct
 * candidate is that generation; distractors are generations of OTHER
 * corpora for the SAME prompt+condition (distractor discipline §3.3).
 * Candidate order is shuffled with the seeded PRNG; ties in distractor
 * availability are resolved deterministically by corpus id order.
 */
export function buildLineupTrials(
  records: readonly GenerationRecord[],
  options: LineupAssemblyOptions = {}
): LineupTrial[] {
  const k = options.k ?? 4
  const rand = mulberry32(options.seed ?? 0)
  const filtered = records.filter(r => {
    if (options.condition && r.condition !== options.condition) return false
    if (options.targetCorpus && r.corpusId !== options.targetCorpus) return false
    if (options.modelId && r.modelId !== options.modelId) return false
    return true
  })

  const trials: LineupTrial[] = []
  let n = 0
  for (const target of filtered) {
    const distractors: GenerationRecord[] = []
    const seen = new Set<string>()
    for (const r of filtered) {
      if (r === target) continue
      if (r.corpusId === target.corpusId) continue // distractor discipline
      if (r.promptId !== target.promptId) continue
      if (r.condition !== target.condition) continue
      const key = `${r.corpusId}|${r.modelId}`
      if (seen.has(key)) continue // one distractor per other corpus
      seen.add(key)
      distractors.push(r)
    }
    if (distractors.length < k - 1) continue // skip: cannot form a k-lineup

    // deterministic distractor order, then take k-1
    distractors.sort((a, b) => a.corpusId.localeCompare(b.corpusId))
    const chosen = distractors.slice(0, k - 1)
    const candidates = seededShuffle(
      [{ authorId: target.corpusId, text: target.text }, ...chosen.map(r => ({ authorId: r.corpusId, text: r.text }))],
      rand
    )
    const correctIndex = candidates.findIndex(c => c.authorId === target.corpusId)
    trials.push({
      trialId: `T${n}`,
      targetAuthor: target.corpusId,
      promptId: target.promptId,
      condition: target.condition,
      correctIndex,
      candidates
    })
    n++
  }
  return trials
}

/** Score a judge's predictions against trials. */
export function scoreLineup(
  trials: readonly LineupTrial[],
  predictions: readonly LineupPrediction[]
): LineupResult {
  const byId = new Map(trials.map(t => [t.trialId, t]))
  const perAuthor: Record<string, { correct: number; total: number }> = {}
  const perCondition: Record<string, { correct: number; total: number }> = {}
  let correct = 0
  let trialsCounted = 0
  let chanceSum = 0

  for (const p of predictions) {
    const t = byId.get(p.trialId)
    if (!t) continue // predictions for unknown trials are ignored
    const hit = p.selectedIndex === t.correctIndex
    correct += hit ? 1 : 0
    chanceSum += 1 / t.candidates.length
    trialsCounted++
    const a = (perAuthor[t.targetAuthor] ??= { correct: 0, total: 0 })
    a.total++
    if (hit) a.correct++
    const c = (perCondition[t.condition] ??= { correct: 0, total: 0 })
    c.total++
    if (hit) c.correct++
  }

  const accuracy = trialsCounted === 0 ? 0 : correct / trialsCounted
  const chance = trialsCounted === 0 ? 0 : chanceSum / trialsCounted
  const ci95 = wilsonInterval(correct, trialsCounted)
  return { trials: trialsCounted, correct, accuracy, chance, ci95, perAuthor, perCondition }
}

/**
 * Deterministic offline judge: pick the candidate whose stylometric
 * profile is closest to the target author's held-out reference set.
 * This is the "corpus + reconstructed outputs -> which persona" scorer
 * that needs no LLM and no network; the plan's LLM judges plug into
 * scoreLineup separately.
 */
export function classifyByStylometry(
  references: readonly AuthorCorpus[],
  trial: LineupTrial
): number {
  const refById = new Map(references.map(r => [r.id, buildTextSet(r.samples)]))
  const ref = refById.get(trial.targetAuthor)
  if (!ref) return 0 // no reference -> degenerate; return first candidate

  let best = 0
  let bestDist = Infinity
  trial.candidates.forEach((cand, i) => {
    const candSet = buildTextSet([cand.text])
    const d = setDistance(ref, candSet).composite
    if (d < bestDist) {
      bestDist = d
      best = i
    }
  })
  return best
}

/** Run the stylometric judge over a whole trial set and score it. */
export function runStylometricLineup(
  references: readonly AuthorCorpus[],
  trials: readonly LineupTrial[]
): LineupResult {
  return scoreLineup(
    trials,
    trials.map(t => ({ trialId: t.trialId, selectedIndex: classifyByStylometry(references, t) }))
  )
}
