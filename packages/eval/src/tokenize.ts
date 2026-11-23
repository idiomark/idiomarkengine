/**
 * Deterministic tokenization for the offline metrics library.
 *
 * Deliberately simple and stable: the same input always yields the same
 * tokens on every platform. No dictionary normalization beyond lowercase.
 */

/** Lowercased word tokens: letters, digits, apostrophes inside words. */
export function tokenizeWords(text: string): string[] {
  const matches = text.toLowerCase().match(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu)
  return matches ?? []
}

/** Type (unique token) count over {@link tokenizeWords}. */
export function typeCount(text: string): number {
  return new Set(tokenizeWords(text)).size
}

/**
 * Sentence splitting: split on `.`, `!`, `?` followed by whitespace or
 * end-of-string; skip common abbreviations (Mr., Mrs., Dr., e.g., i.e.,
 * etc.) and decimal numbers. Returns sentences with interior whitespace
 * collapsed. Empty/whitespace-only segments are dropped.
 */
const ABBREV = new Set(['mr', 'mrs', 'ms', 'dr', 'prof', 'sr', 'jr', 'st', 'vs', 'etc', 'e.g', 'i.e', 'fig', 'approx'])

export function tokenizeSentences(text: string): string[] {
  const normalized = text.replace(/\s+/g, ' ').trim()
  if (normalized.length === 0) return []

  const out: string[] = []
  let start = 0
  for (let i = 0; i < normalized.length; i++) {
    const ch = normalized[i]
    if (ch !== '.' && ch !== '!' && ch !== '?') continue
    // Decimal number: digit on both sides (e.g. 3.5)
    if (ch === '.' && /\d/.test(normalized[i - 1] ?? '') && /\d/.test(normalized[i + 1] ?? '')) continue
    const next = normalized[i + 1]
    if (next !== undefined && !/\s/.test(next)) continue // e.g. ellipsis inside word, url
    const token = normalized.slice(Math.max(0, i - 5), i)
    const lastWord = token.match(/[\p{L}.]+$/u)?.[0]
    if (lastWord && ABBREV.has(lastWord.toLowerCase())) continue
    // Only a sentence end if the next non-space char starts a new one (or EOF)
    let j = i + 1
    while (j < normalized.length && /\s/.test(normalized[j])) j++
    if (j < normalized.length && !/[\p{L}\p{N}("'`]/u.test(normalized[j])) continue
    const sentence = normalized.slice(start, i + 1).trim()
    if (sentence.length > 0) out.push(sentence)
    start = j
  }
  const tail = normalized.slice(start).trim()
  if (tail.length > 0) out.push(tail)
  return out
}

/** Word count per sentence, in document order. Zero-word fragments are dropped. */
export function sentenceLengths(text: string): number[] {
  return tokenizeSentences(text)
    .map(s => tokenizeWords(s).length)
    .filter(n => n > 0)
}
