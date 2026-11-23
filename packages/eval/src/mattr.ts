/**
 * Moving-average type-token ratio, window 100 (eval plan §3.1).
 *
 * Covington & McFall-style MATTR: slide a fixed-size window over the token
 * stream, compute TTR per window, average. When the text has fewer tokens
 * than the window, the plain TTR over all tokens is returned instead.
 */
import { tokenizeWords } from './tokenize.js'

export const DEFAULT_MATTR_WINDOW = 100

export function mattr(text: string, window: number = DEFAULT_MATTR_WINDOW): number {
  const tokens = tokenizeWords(text)
  const n = tokens.length
  if (n === 0) return 0
  if (n <= window) return new Set(tokens).size / n

  let sum = 0
  const counts = new Map<string, number>()
  let types = 0
  for (let i = 0; i < n; i++) {
    const t = tokens[i]
    const c = counts.get(t) ?? 0
    counts.set(t, c + 1)
    if (c === 0) types++
    if (i >= window) {
      const dropped = tokens[i - window]
      const dc = counts.get(dropped) ?? 0
      if (dc === 1) {
        counts.delete(dropped)
        types--
      } else {
        counts.set(dropped, dc - 1)
      }
    }
    if (i >= window - 1) sum += types / window
  }
  const windows = n - window + 1
  return sum / windows
}

/** MATTR over a set of texts: token-weighted mean. */
export function mattrForSet(texts: string[], window: number = DEFAULT_MATTR_WINDOW): number {
  const per = texts.map(t => ({ v: mattr(t, window), n: tokenizeWords(t).length }))
  let wsum = 0
  let total = 0
  for (const { v, n } of per) {
    wsum += n
    total += v * n
  }
  return wsum === 0 ? 0 : total / wsum
}
