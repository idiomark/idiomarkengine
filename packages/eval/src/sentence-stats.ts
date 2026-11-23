/**
 * Sentence-length distribution statistics and the two-sample
 * Kolmogorov-Smirnov distance (eval plan §3.1).
 */
import { sentenceLengths } from './tokenize.js'

export function sentenceStats(text: string): {
  count: number
  meanWords: number
  stdWords: number
  burstiness: number
} {
  const lens = sentenceLengths(text).filter(n => n > 0)
  const n = lens.length
  if (n === 0) return { count: 0, meanWords: 0, stdWords: 0, burstiness: 0 }
  const mean = lens.reduce((a, b) => a + b, 0) / n
  const variance = lens.reduce((a, b) => a + (b - mean) ** 2, 0) / n
  const std = Math.sqrt(variance)
  return { count: n, meanWords: mean, stdWords: std, burstiness: mean === 0 ? 0 : std / mean }
}

/** Aggregate sentence stats over a corpus split (pooled sentence lengths). */
export function sentenceStatsForSet(texts: string[]): {
  count: number
  meanWords: number
  stdWords: number
  burstiness: number
} {
  const pooled: number[] = []
  for (const t of texts) pooled.push(...sentenceLengths(t).filter(n => n > 0))
  const n = pooled.length
  if (n === 0) return { count: 0, meanWords: 0, stdWords: 0, burstiness: 0 }
  const mean = pooled.reduce((a, b) => a + b, 0) / n
  const variance = pooled.reduce((a, b) => a + (b - mean) ** 2, 0) / n
  const std = Math.sqrt(variance)
  return { count: n, meanWords: mean, stdWords: std, burstiness: mean === 0 ? 0 : std / mean }
}

/** Two-sample Kolmogorov-Smirnov distance, D = sup|F1(x) - F2(x)|. */
export function ksDistance(a: number[], b: number[]): number {
  if (a.length === 0 || b.length === 0) return 0
  const sa = [...a].sort((x, y) => x - y)
  const sb = [...b].sort((x, y) => x - y)
  let i = 0
  let j = 0
  let d = 0
  while (i < sa.length && j < sb.length) {
    const x = Math.min(sa[i], sb[j])
    while (i < sa.length && sa[i] <= x) i++
    while (j < sb.length && sb[j] <= x) j++
    const ca = i / sa.length
    const cb = j / sb.length
    d = Math.max(d, Math.abs(ca - cb))
  }
  return d
}
