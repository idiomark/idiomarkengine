/**
 * Deterministic statistics helpers: seeded PRNG, Wilson interval,
 * bootstrap confidence intervals. All functions are pure and offline.
 */

/** mulberry32 PRNG — deterministic, tiny, good enough for shuffles/bootstrap. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Fisher-Yates shuffle driven by a seeded PRNG (returns a new array). */
export function seededShuffle<T>(items: readonly T[], rand: () => number): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    const tmp = out[i]
    out[i] = out[j]
    out[j] = tmp
  }
  return out
}

/** Wilson score interval for a binomial proportion (z default 1.96). */
export function wilsonInterval(
  successes: number,
  n: number,
  z = 1.96
): [number, number] {
  if (n === 0) return [0, 0]
  const p = successes / n
  const z2 = z * z
  const denom = 1 + z2 / n
  const center = p + z2 / (2 * n)
  const margin = z * Math.sqrt((p * (1 - p) + z2 / (4 * n)) / n)
  return [Math.max(0, (center - margin) / denom), Math.min(1, (center + margin) / denom)]
}

/** Mean of an array; 0 for empty input. */
export function mean(values: readonly number[]): number {
  if (values.length === 0) return 0
  return values.reduce((a, b) => a + b, 0) / values.length
}

/**
 * Percentile bootstrap CI over the mean, seeded so reruns are identical.
 * `iterations` resamples of size n.
 */
export function bootstrapMeanCI(
  values: readonly number[],
  seed = 0,
  iterations = 2000,
  level = 0.95
): [number, number] {
  if (values.length === 0) return [0, 0]
  const rand = mulberry32(seed)
  const means: number[] = []
  for (let i = 0; i < iterations; i++) {
    let s = 0
    for (let j = 0; j < values.length; j++) {
      s += values[Math.floor(rand() * values.length)]
    }
    means.push(s / values.length)
  }
  means.sort((a, b) => a - b)
  const alpha = (1 - level) / 2
  const lo = means[Math.floor(alpha * iterations)]
  const hi = means[Math.min(iterations - 1, Math.ceil((1 - alpha) * iterations) - 1)]
  return [lo, hi]
}
