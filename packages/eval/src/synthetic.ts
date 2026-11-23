/**
 * Deterministic synthetic "authors" for the self-test the eval plan
 * requires in Phase 0: two authors with known-distinct styles; the
 * metrics must separate them. No LLM, no fixtures on disk.
 */
import { mulberry32, seededShuffle } from './stats.js'

interface AuthorSpec {
  id: string
  /** Preferred function words (weight 5) vs neutral fillers (weight 1). */
  favored: Record<string, number>
  /** Words per sentence ~ Normal(mean, sd). */
  sentenceMean: number
  sentenceSd: number
  /** Vocabulary: high vocab -> low repetition -> higher MATTR. */
  contentVocab: string[]
  /** How many distinct content words each sentence draws from. */
  vocabWidth: number
  /** Emotional/cognitive/social vocabulary injection probability per sentence. */
  categoryBoost: number
  categoryWords: string[]
}

const NEUTRAL_FUNCTION = ['the', 'a', 'of', 'in', 'on', 'to', 'is', 'was', 'with', 'for']

const CONTENT_POOL = [
  'report', 'system', 'deadline', 'budget', 'review', 'meeting', 'draft',
  'release', 'spec', 'note', 'thread', 'board', 'queue', 'signal',
  'gate', 'lane', 'ledger', 'cache', 'index', 'ratchet', 'pivot',
  'anchor', 'parade', 'harbor', 'lantern', 'meadow', 'orchard', 'quarry'
]

function pick<T>(rng: () => number, arr: readonly T[]): T {
  return arr[Math.floor(rng() * arr.length)]
}

function sampleNormal(rng: () => number, mean: number, sd: number): number {
  const u1 = Math.max(rng(), 1e-9)
  const u2 = rng()
  const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)
  return Math.max(1, Math.round(mean + sd * z))
}

export function syntheticAuthors(seed = 7): { alpha: string[]; beta: string[] } {
  const specs: AuthorSpec[] = [
    {
      id: 'alpha',
      favored: { i: 5, my: 5, we: 5, but: 5, very: 5, really: 4, think: 0, just: 3 },
      sentenceMean: 9,
      sentenceSd: 3,
      contentVocab: CONTENT_POOL.slice(0, 20),
      vocabWidth: 4,
      categoryBoost: 0.5,
      categoryWords: ['good', 'great', 'excited', 'love', 'grateful', 'happy']
    },
    {
      id: 'beta',
      favored: { the: 5, it: 5, they: 5, however: 4, not: 5, never: 3, perhaps: 4, because: 4 },
      sentenceMean: 24,
      sentenceSd: 8,
      contentVocab: CONTENT_POOL.slice(8, 28),
      vocabWidth: 9,
      categoryBoost: 0.1,
      categoryWords: ['wrong', 'failed', 'broken', 'worry']
    }
  ]

  const out: Record<'alpha' | 'beta', string[]> = { alpha: [], beta: [] }
  for (const spec of specs) {
    const rng = mulberry32(seed + spec.id.charCodeAt(0))
    const fwPool: string[] = []
    for (const [w, weight] of Object.entries(spec.favored)) {
      if (weight > 0) for (let n = 0; n < weight; n++) fwPool.push(w)
    }
    for (const w of NEUTRAL_FUNCTION) fwPool.push(w)

    for (let s = 0; s < 60; s++) {
      const len = sampleNormal(rng, spec.sentenceMean, spec.sentenceSd)
      const words: string[] = []
      const vocab = seededShuffle(spec.contentVocab, rng).slice(0, spec.vocabWidth)
      for (let i = 0; i < len; i++) {
        const r = rng()
        if (r < 0.35) {
          words.push(pick(rng, fwPool))
        } else if (r < 0.35 + spec.categoryBoost * 0.3) {
          words.push(pick(rng, spec.categoryWords))
        } else {
          words.push(pick(rng, vocab))
        }
      }
      const sentence = words.join(' ')
      out[spec.id as 'alpha' | 'beta'].push(
        spec.id === 'alpha' ? sentence.charAt(0).toUpperCase() + sentence.slice(1) + '.' : sentence + '.'
      )
    }
  }
  return { alpha: out.alpha, beta: out.beta }
}
