/**
 * Function-word rates and distribution distances (eval plan §3.1).
 *
 * The word list is a fixed ~90-word closed class (pronouns, determiners,
 * prepositions, conjunctions, auxiliaries) following the Mosteller &
 * Wallace tradition. It is frozen here so every run in the paper scores
 * against the identical list.
 */
import { tokenizeWords } from './tokenize.js'

export const FUNCTION_WORDS: readonly string[] = [
  // pronouns
  'i', 'me', 'my', 'mine', 'myself', 'we', 'us', 'our', 'ours', 'ourselves',
  'you', 'your', 'yours', 'yourself', 'he', 'him', 'his', 'himself',
  'she', 'her', 'hers', 'herself', 'it', 'its', 'itself', 'they', 'them',
  'their', 'theirs', 'themselves', 'who', 'whom', 'whose', 'this', 'that',
  'these', 'those', 'one', 'ones',
  // determiners / quantifiers
  'the', 'a', 'an', 'some', 'any', 'no', 'every', 'each', 'all', 'both',
  'few', 'many', 'much', 'more', 'most', 'less', 'least', 'several',
  // prepositions
  'of', 'in', 'on', 'at', 'by', 'for', 'with', 'about', 'against',
  'between', 'into', 'through', 'during', 'before', 'after', 'above',
  'below', 'to', 'from', 'up', 'down', 'out', 'off', 'over', 'under',
  'again', 'further', 'than', 'then',
  // conjunctions
  'and', 'but', 'or', 'nor', 'so', 'yet', 'because', 'although', 'though',
  'while', 'whereas', 'if', 'unless', 'since', 'until', 'whether',
  // auxiliaries / modals
  'be', 'is', 'am', 'are', 'was', 'were', 'been', 'being', 'have', 'has',
  'had', 'having', 'do', 'does', 'did', 'doing', 'will', 'would', 'shall',
  'should', 'can', 'could', 'may', 'might', 'must',
  // discourse / polarity ('no' already listed under determiners)
  'not', 'never', 'also', 'just', 'only', 'very', 'really', 'quite',
  'even', 'still', 'too', 'there', 'here', 'when', 'where', 'why', 'how',
  'what', 'which'
]

const FUNCTION_SET: ReadonlySet<string> = new Set(FUNCTION_WORDS)

/**
 * Rate per 1k tokens of each function word in the fixed list.
 * Words absent from the text get rate 0; the list is fully populated.
 */
export function functionWordRates(text: string): Record<string, number> {
  const tokens = tokenizeWords(text)
  const counts = new Map<string, number>()
  for (const t of tokens) {
    if (FUNCTION_SET.has(t)) counts.set(t, (counts.get(t) ?? 0) + 1)
  }
  const per1k = (n: number) => (tokens.length === 0 ? 0 : (n * 1000) / tokens.length)
  const rates: Record<string, number> = {}
  for (const w of FUNCTION_WORDS) rates[w] = per1k(counts.get(w) ?? 0)
  return rates
}

/** Combined rate (per 1k tokens) over the whole function-word list. */
export function functionWordTotal(text: string): number {
  const rates = functionWordRates(text)
  let total = 0
  for (const w of FUNCTION_WORDS) total += rates[w]
  return total
}

/** Mean function-word rates over a set of texts (unweighted per-text mean). */
export function meanFunctionWordRates(texts: string[]): Record<string, number> {
  if (texts.length === 0) {
    const zero: Record<string, number> = {}
    for (const w of FUNCTION_WORDS) zero[w] = 0
    return zero
  }
  const per = texts.map(functionWordRates)
  const mean: Record<string, number> = {}
  for (const w of FUNCTION_WORDS) {
    let sum = 0
    for (const r of per) sum += r[w]
    mean[w] = sum / texts.length
  }
  return mean
}

/** Jensen-Shannon divergence (base 2, so 0..1) between two distributions. */
export function jensenShannon(p: Record<string, number>, q: Record<string, number>): number {
  const keys = new Set([...Object.keys(p), ...Object.keys(q)])
  let kl = 0
  let klq = 0
  const norm = (d: Record<string, number>): number => {
    let s = 0
    for (const k of keys) s += d[k] ?? 0
    return s
  }
  const sp = norm(p)
  const sq = norm(q)
  if (sp === 0 || sq === 0) return 0
  const mid: Record<string, number> = {}
  for (const k of keys) mid[k] = ((p[k] ?? 0) / sp + (q[k] ?? 0) / sq) / 2
  const klSum = (a: Record<string, number>, total: number, b: Record<string, number>): number => {
    let acc = 0
    for (const k of keys) {
      const av = (a[k] ?? 0) / total
      if (av === 0) continue
      acc += av * Math.log2(av / (b[k] ?? 0))
    }
    return acc
  }
  kl = klSum(p, sp, mid)
  klq = klSum(q, sq, mid)
  return kl / 2 + klq / 2
}

/** Cosine similarity between two sparse vectors (1 when both empty). */
export function cosine(a: Record<string, number>, b: Record<string, number>): number {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)])
  let dot = 0
  let na = 0
  let nb = 0
  for (const k of keys) {
    const av = a[k] ?? 0
    const bv = b[k] ?? 0
    dot += av * bv
    na += av * av
    nb += bv * bv
  }
  if (na === 0 || nb === 0) return 1
  return dot / Math.sqrt(na * nb)
}
