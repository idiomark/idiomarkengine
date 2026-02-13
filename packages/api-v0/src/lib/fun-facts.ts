interface ExtractionStats {
  commit_count: number
  languages: string[]
  commits_by_day: { [day: string]: number }
  commit_length: { shortest: number; average: number; longest: number }
  emoji_usage: { [emoji: string]: number }
  pr_merge_rate: number
}

import type { Personality } from '@pcp/core'

export function generateFunFacts(
  personality: Personality,
  stats: ExtractionStats
): string[] {
  const facts: string[] = []

  // Friday commits
  const fridayCommits = stats.commits_by_day['Friday'] || 0
  const avgCommits = Object.values(stats.commits_by_day).reduce((a, b) => a + b, 0) / 7
  if (fridayCommits > avgCommits * 1.3) {
    facts.push(`Commits ${Math.round((fridayCommits / avgCommits - 1) * 100)}% more on Fridays (TGIF?)`)
  }

  // Commit message length
  if (stats.commit_length.shortest < 15) {
    facts.push(`Shortest commit: ${stats.commit_length.shortest} chars. Efficiency legend or lazy?`)
  }

  // Emoji obsession
  const topEmoji = Object.entries(stats.emoji_usage)
    .sort((a, b) => b[1] - a[1])[0]
  if (topEmoji && topEmoji[1] > stats.commit_count * 0.5) {
    facts.push(`Uses ${topEmoji[0]} ${topEmoji[1]} times. It's fine. Everything's fine.`)
  }

  // Language diversity
  if (stats.languages.length > 5) {
    facts.push(`Fluent in ${stats.languages.length} languages. (Jack of all trades, master of none?)`)
  }

  // PR merge rate
  if (stats.pr_merge_rate > 0.95) {
    facts.push(`Merges ${Math.round(stats.pr_merge_rate * 100)}% of PRs. Your green square addiction is showing.`)
  }

  // Functional preference
  if (personality.domains?.some(d => d.name === 'functional_programming')) {
    const funcPref = personality.voice.formality
    facts.push(`Functional preference: ${funcPref > 0.6 ? 'High' : 'Low'}. ${funcPref > 0.6 ? 'map ALL the things.' : 'for loop life.'}`)
  }

  return facts
}

export type { ExtractionStats }
