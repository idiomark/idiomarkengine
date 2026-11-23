/**
 * LIWC-style category rates over an open lexicon (eval plan §3.1).
 *
 * LIWC proper is proprietary; this module ships a small open category
 * dictionary and the paper says so plainly. The categories follow the
 * ones the schema names: first-person pronouns, positive/negative
 * emotion, cognitive process, social, achievement.
 *
 * Matching rules: category word lists are matched against lowercased
 * word tokens with an optional `*` prefix wildcard (e.g. `think*` hits
 * think, thinks, thinking, thought is NOT matched — wildcard covers
 * suffix variation only from the stem as written).
 */
import { tokenizeWords } from './tokenize.js'

export interface CategoryLexicon {
  [category: string]: readonly string[]
}

export const OPEN_LEXICON: CategoryLexicon = {
  first_person: [
    'i', 'me', 'my', 'mine', 'myself', "i'm", "i've", "i'll", "i'd",
    'we', 'us', 'our', 'ours', 'ourselves'
  ],
  positive_emotion: [
    'good', 'great', 'nice', 'love', 'lovely', 'happy', 'glad', 'excellent',
    'wonderful', 'best', 'better', 'enjoy', 'enjoyed', 'enjoying', 'fun',
    'delight', 'pleased', 'grateful', 'thankful', 'excited', 'awesome',
    'brilliant', 'perfect', 'right', 'hope', 'hopeful', 'win', 'winning'
  ],
  negative_emotion: [
    'bad', 'worse', 'worst', 'hate', 'angry', 'annoyed', 'annoying', 'sad',
    'unhappy', 'terrible', 'awful', 'horrible', 'wrong', 'fail', 'failed',
    'failing', 'failure', 'problem', 'problems', 'broken', 'breaks', 'broke',
    'annoy', 'frustrat*', 'worry', 'worried', 'worrying', 'afraid', 'fear',
    'risk', 'risky', 'difficult', 'hard', 'pain', 'painful'
  ],
  cognitive_process: [
    'think', 'thinks', 'thinking', 'thought', 'know', 'knows', 'known',
    'knew', 'believe', 'believes', 'believing', 'consider', 'considers',
    'considering', 'assume', 'assumes', 'assuming', 'reason', 'reasons',
    'reasoning', 'because', 'therefore', 'thus', 'conclude', 'concludes',
    'conclusion', 'infer', 'notice', 'noticed', 'realize', 'realized',
    'understand', 'understands', 'understood', 'wonder', 'wondering',
    'maybe', 'perhaps', 'probably', 'possibly', 'likely', 'seems', 'seem'
  ],
  social: [
    'friend', 'friends', 'talk', 'talks', 'talking', 'talked', 'share',
    'sharing', 'shared', 'team', 'teams', 'people', 'person', 'someone',
    'everyone', 'anyone', 'meet', 'meeting', 'meetings', 'chat', 'help',
    'helps', 'helping', 'helped', 'ask', 'asks', 'asking', 'asked',
    'reply', 'replying', 'respond', 'responded', 'together', 'community'
  ],
  achievement: [
    'achieve', 'achieved', 'achieving', 'achievement', 'accomplish',
    'accomplished', 'complete', 'completed', 'completing', 'done',
    'finish', 'finished', 'finishing', 'success', 'successful', 'succeed',
    'succeeded', 'succeeding', 'goal', 'goals', 'ship', 'shipped',
    'shipping', 'launch', 'launched', 'launching', 'deliver', 'delivered',
    'delivering', 'progress', 'milestone', 'milestones', 'fix', 'fixed',
    'fixing', 'solve', 'solved', 'solving', 'improve', 'improved',
    'improving', 'improvement'
  ]
}

/** Expand a lexicon entry into a matcher token set (supports `*` suffix). */
function compileCategory(words: readonly string[]): {
  exact: ReadonlySet<string>
  prefixes: readonly string[]
} {
  const exact = new Set<string>()
  const prefixes: string[] = []
  for (const w of words) {
    if (w.endsWith('*')) prefixes.push(w.slice(0, -1))
    else exact.add(w)
  }
  return { exact, prefixes }
}

const COMPILED: Array<{ category: string; exact: ReadonlySet<string>; prefixes: readonly string[] }> =
  Object.entries(OPEN_LEXICON).map(([category, words]) => ({ category, ...compileCategory(words) }))

/**
 * Rate per 1k tokens per category. A token can hit multiple categories
 * (e.g. "win" is positive_emotion and could be achievement-adjacent);
 * rates are independent per category. All declared categories are
 * always present in the output (0 when unmatched).
 */
export function categoryRates(
  text: string,
  lexicon: CategoryLexicon = OPEN_LEXICON
): Record<string, number> {
  const tokens = tokenizeWords(text)
  const active = Object.entries(lexicon).map(([category, words]) => ({ category, ...compileCategory(words) }))
  const counts = new Map<string, number>()
  for (const token of tokens) {
    for (const { category, exact, prefixes } of active) {
      if (exact.has(token) || prefixes.some(p => token.startsWith(p))) {
        counts.set(category, (counts.get(category) ?? 0) + 1)
      }
    }
  }
  const rates: Record<string, number> = {}
  for (const { category } of active) {
    const n = counts.get(category) ?? 0
    rates[category] = tokens.length === 0 ? 0 : (n * 1000) / tokens.length
  }
  return rates
}

/** Mean category rates over a set of texts (unweighted per-text mean). */
export function meanCategoryRates(
  texts: string[],
  lexicon: CategoryLexicon = OPEN_LEXICON
): Record<string, number> {
  if (texts.length === 0) {
    const zero: Record<string, number> = {}
    for (const c of Object.keys(lexicon)) zero[c] = 0
    return zero
  }
  const per = texts.map(t => categoryRates(t, lexicon))
  const mean: Record<string, number> = {}
  for (const c of Object.keys(lexicon)) {
    let sum = 0
    for (const r of per) sum += r[c]
    mean[c] = sum / texts.length
  }
  return mean
}
