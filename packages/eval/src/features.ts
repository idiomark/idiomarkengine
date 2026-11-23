/**
 * Aggregated feature profiles over a set of texts and the composite
 * distance between profiles (eval plan §3.1 stylometric family and §3.4
 * cross-model divergence).
 *
 * Every component is reported separately by callers — never blended into
 * a single headline score; `setDistance` exists for classification and
 * divergence analyses, not as the paper's primary metric.
 */
import { FUNCTION_WORDS, jensenShannon, functionWordRates } from './function-words.js'
import { ksDistance, sentenceStatsForSet } from './sentence-stats.js'
import { sentenceLengths } from './tokenize.js'
import { mattrForSet } from './mattr.js'
import { meanCategoryRates } from './categories.js'
import type { FeatureProfile } from './types.js'

/** A scored text set: its aggregated profile plus the pooled sentence
 * lengths needed for cross-set KS. Build with {@link buildTextSet}. */
export interface TextSet {
  texts: string[]
  profile: FeatureProfile
  sentenceLengths: number[]
}

/** Build the aggregated stylometric profile of a set of texts. */
export function buildTextSet(texts: string[]): TextSet {
  const lens: number[] = []
  for (const t of texts) lens.push(...sentenceLengths(t).filter(n => n > 0))
  return {
    texts,
    profile: {
      functionWords: meanFunctionWordRates(texts),
      sentence: sentenceStatsForSet(texts),
      mattr: mattrForSet(texts),
      categories: meanCategoryRates(texts)
    },
    sentenceLengths: lens
  }
}

export interface ProfileDistanceBreakdown {
  /** Weighted sum of the components below (0 = identical). */
  composite: number
  /** JS divergence (bits, 0..1) over function-word rates. */
  functionWordJS: number
  /** Cosine distance over function-word rates (1 - cos). */
  functionWordCosine: number
  /** KS distance over pooled sentence lengths. */
  sentenceKS: number
  /** Absolute burstiness delta. */
  burstinessDelta: number
  /** Absolute MATTR delta. */
  mattrDelta: number
  /** Mean absolute rate delta over category rates (per 1k tokens). */
  categoryDelta: number
  /** Absolute sentence-length mean delta (words). */
  sentenceMeanDelta: number
}

/**
 * Composite distance between two text sets, with every component broken
 * out. Component weights: function-word JS and sentence KS carry the most
 * signal in stylometry and are weighted 1.0; the others are deltas in
 * their natural units and weighted 0.5.
 */
export function setDistance(a: TextSet, b: TextSet): ProfileDistanceBreakdown {
  const fwJS = jensenShannon(a.profile.functionWords, b.profile.functionWords)
  const fwCos = 1 - cosineOf(a.profile.functionWords, b.profile.functionWords)
  const sentKS = ksDistance(a.sentenceLengths, b.sentenceLengths)
  const burstDelta = Math.abs(a.profile.sentence.burstiness - b.profile.sentence.burstiness)
  const mattrDelta = Math.abs(a.profile.mattr - b.profile.mattr)
  const cats = new Set([...Object.keys(a.profile.categories), ...Object.keys(b.profile.categories)])
  let catSum = 0
  for (const c of cats) catSum += Math.abs((a.profile.categories[c] ?? 0) - (b.profile.categories[c] ?? 0))
  const categoryDelta = cats.size === 0 ? 0 : catSum / cats.size
  const sentMeanDelta = Math.abs(a.profile.sentence.meanWords - b.profile.sentence.meanWords)

  const composite =
    1.0 * fwJS +
    1.0 * sentKS +
    0.5 * fwCos +
    0.5 * burstDelta +
    0.5 * mattrDelta +
    0.5 * (categoryDelta / 10) +
    0.5 * (sentMeanDelta / 10)

  return {
    composite,
    functionWordJS: fwJS,
    functionWordCosine: fwCos,
    sentenceKS: sentKS,
    burstinessDelta: burstDelta,
    mattrDelta,
    categoryDelta,
    sentenceMeanDelta: sentMeanDelta
  }
}

/** Mean function-word rates over a set of texts (unweighted per-text mean). */
function meanFunctionWordRates(texts: string[]): Record<string, number> {
  if (texts.length === 0) {
    const zero: Record<string, number> = {}
    for (const w of FUNCTION_WORDS) zero[w] = 0
    return zero
  }
  const per = texts.map(t => functionWordRates(t))
  const out: Record<string, number> = {}
  for (const w of FUNCTION_WORDS) {
    let sum = 0
    for (const r of per) sum += r[w]
    out[w] = sum / texts.length
  }
  return out
}

function cosineOf(a: Record<string, number>, b: Record<string, number>): number {
  let dot = 0
  let na = 0
  let nb = 0
  for (const w of FUNCTION_WORDS) {
    const av = a[w] ?? 0
    const bv = b[w] ?? 0
    dot += av * bv
    na += av * av
    nb += bv * bv
  }
  if (na === 0 || nb === 0) return 1
  return dot / Math.sqrt(na * nb)
}
