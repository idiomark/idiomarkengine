#!/usr/bin/env node
/**
 * PCP Contributor Recruitment Bot
 *
 * Scans GitHub for users who interact with API-related repos
 * Identifies potential adapter contributors
 * Sends personalized invitations
 * Tracks recruitment success
 *
 * Usage:
 *   pnpm tsx scripts/growth/recruit.ts find            # Find potential contributors
 *   pnpm tsx scripts/growth/recruit.ts recruit <user>  # Recruit a specific user
 *   pnpm tsx scripts/growth/recruit.ts stats           # Show recruitment statistics
 *   pnpm tsx scripts/growth/recruit.ts run-all         # Run full pipeline
 */

import { readFileSync, writeFileSync, existsSync } from 'fs'
import { resolve } from 'path'

// ============================================================================
// Types
// ============================================================================

export interface PotentialContributor {
  github: string
  repos: string[]
  apis: string[]
  languages: string[]
  score: number
  specialties: string[]
  activity?: {
    commits: number
    contributions: number
    lastActive: Date
  }
}

export interface RecruitmentRecord {
  github: string
  recruitedAt: Date
  method: 'issue' | 'message' | 'email'
  platforms: string[]
  status: 'pending' | 'responded' | 'accepted' | 'declined' | 'ignored'
  followupAt?: Date
}

export interface RecruitmentStats {
  totalRecruited: number
  pending: number
  responded: number
  accepted: number
  declined: number
  conversionRate: number
  topContributors: string[]
}

// ============================================================================
// Constants
// ============================================================================

const RECRUITMENT_FILE = resolve(__dirname, '../../.growth-data/recruitment.json')
const GITHUB_REPO = process.env.GITHUB_REPOSITORY || 'pcp-protocol/pcp-protocol'
const GITHUB_TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN

// Platforms we need adapters for (from bounties.yaml)
const NEEDED_PLATFORMS = [
  'reddit', 'discord', 'youtube', 'linkedin', 'tiktok',
  'stackoverflow', 'medium', 'devto', 'hackernews', 'twitch',
  'wordpress', 'tumblr', 'pinterest', 'instagram', 'facebook',
  'slack', 'telegram', 'whatsapp', 'mastodon', 'bluesky'
]

// Search queries for finding potential contributors
const SEARCH_QUERIES = [
  { query: 'language:typescript api client', platforms: ['generic'] },
  { query: 'language:typescript api wrapper', platforms: ['generic'] },
  { query: 'language:typescript sdk', platforms: ['generic'] },
  { query: 'topic:api language:typescript', platforms: ['generic'] },
  { query: 'topic:api-client language:typescript', platforms: ['generic'] },
]

// Platform-specific searches
const PLATFORM_SEARCHES: Record<string, string[]> = {
  'reddit': ['language:typescript reddit api', 'topic:reddit-api language:typescript'],
  'discord': ['language:typescript discord bot', 'topic:discord-js language:typescript'],
  'youtube': ['language:typescript youtube api', 'topic:youtube-api language:typescript'],
  'linkedin': ['language:typescript linkedin api', 'topic:linkedin-api language:typescript'],
  'tiktok': ['language:typescript tiktok api', 'topic:tiktok-api language:typescript'],
}

// ============================================================================
// Data Management
// ============================================================================

function loadRecruitmentData(): {
  contributors: PotentialContributor[]
  records: RecruitmentRecord[]
} {
  if (existsSync(RECRUITMENT_FILE)) {
    const data = JSON.parse(readFileSync(RECRUITMENT_FILE, 'utf-8'))
    return {
      contributors: (data.contributors || []).map((c: any) => ({
        ...c,
        activity: c.activity ? {
          ...c.activity,
          lastActive: new Date(c.activity.lastActive)
        } : undefined
      })),
      records: (data.records || []).map((r: any) => ({
        ...r,
        recruitedAt: new Date(r.recruitedAt),
        followupAt: r.followupAt ? new Date(r.followupAt) : undefined
      }))
    }
  }
  return { contributors: [], records: [] }
}

function saveRecruitmentData(data: {
  contributors: PotentialContributor[]
  records: RecruitmentRecord[]
}): void {
  const dir = resolve(RECRUITMENT_FILE, '..')
  if (!existsSync(dir)) {
    require('child_process').execSync(`mkdir -p "${dir}"`)
  }

  writeFileSync(RECRUITMENT_FILE, JSON.stringify(data, null, 2))
}

function isAlreadyRecruited(github: string): boolean {
  const { records } = loadRecruitmentData()
  return records.some(r => r.github === github)
}

// ============================================================================
// GitHub API Functions
// ============================================================================

/**
 * Search GitHub for users matching criteria
 */
async function searchGitHubUsers(query: string, maxResults: number = 30): Promise<any[]> {
  if (!GITHUB_TOKEN) {
    console.warn('GITHUB_TOKEN not set, skipping GitHub search')
    return []
  }

  try {
    const response = await fetch(`https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&sort=stars&order=desc&per_page=${maxResults}`, {
      headers: {
        'Authorization': `Bearer ${GITHUB_TOKEN}`,
        'Accept': 'application/vnd.github.v3+json'
      }
    })

    if (!response.ok) {
      console.warn(`GitHub search failed for query: ${query}`)
      return []
    }

    const data = await response.json()
    return data.items || []
  } catch (error) {
    console.error(`Error searching GitHub: ${error}`)
    return []
  }
}

/**
 * Get user profile information
 */
async function getUserProfile(username: string): Promise<any> {
  if (!GITHUB_TOKEN) return null

  try {
    const response = await fetch(`https://api.github.com/users/${username}`, {
      headers: {
        'Authorization': `Bearer ${GITHUB_TOKEN}`,
        'Accept': 'application/vnd.github.v3+json'
      }
    })

    if (!response.ok) return null
    return await response.json()
  } catch (error) {
    return null
  }
}

/**
 * Get user's repositories
 */
async function getUserRepos(username: string): Promise<any[]> {
  if (!GITHUB_TOKEN) return []

  try {
    const response = await fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=30`, {
      headers: {
        'Authorization': `Bearer ${GITHUB_TOKEN}`,
        'Accept': 'application/vnd.github.v3+json'
      }
    })

    if (!response.ok) return []
    return await response.json()
  } catch (error) {
    return []
  }
}

// ============================================================================
// Contributor Finding
// ============================================================================

/**
 * Score a potential contributor based on their activity
 */
function scoreContributor(repos: any[], apiRepos: any[]): {
  score: number
  languages: string[]
  specialties: string[]
} {
  let score = 0
  const languages = new Set<string>()
  const specialties: string[] = []

  // Base score for having API-related repos
  score += apiRepos.length * 10

  // Score based on stars
  const totalStars = apiRepos.reduce((sum, repo) => sum + (repo.stargazers_count || 0), 0)
  score += Math.min(totalStars / 100, 50)

  // Score based on forks
  const totalForks = apiRepos.reduce((sum, repo) => sum + (repo.forks_count || 0), 0)
  score += Math.min(totalForks / 10, 30)

  // Language diversity
  for (const repo of [...repos, ...apiRepos]) {
    if (repo.language) {
      languages.add(repo.language)
    }
  }
  score += languages.size * 5

  // Recent activity bonus
  const recentlyActive = repos.filter(r => {
    const updatedAt = new Date(r.updated_at)
    const daysSinceUpdate = (Date.now() - updatedAt.getTime()) / (1000 * 60 * 60 * 24)
    return daysSinceUpdate < 90
  })
  score += recentlyActive.length * 2

  // Determine specialties based on repo topics and names
  for (const repo of apiRepos) {
    const topics = repo.topics || []
    const name = repo.name.toLowerCase()

    if (topics.includes('social') || name.includes('social') || name.includes('twitter') || name.includes('facebook')) {
      if (!specialties.includes('social')) specialties.push('social')
    }
    if (topics.includes('chat') || name.includes('chat') || name.includes('discord') || name.includes('slack')) {
      if (!specialties.includes('chat')) specialties.push('chat')
    }
    if (topics.includes('api') || name.includes('api')) {
      if (!specialties.includes('api')) specialties.push('api')
    }
    if (topics.includes('oauth') || name.includes('oauth')) {
      if (!specialties.includes('oauth')) specialties.push('oauth')
    }
  }

  return { score, languages: Array.from(languages), specialties }
}

/**
 * Extract platform names from repo name
 */
function extractPlatformsFromRepo(repoName: string): string[] {
  const platforms: string[] = []
  const name = repoName.toLowerCase()

  for (const platform of NEEDED_PLATFORMS) {
    if (name.includes(platform)) {
      platforms.push(platform)
    }
  }

  return platforms
}

/**
 * Find potential contributors for PCP adapters
 */
export async function findPotentialContributors(): Promise<PotentialContributor[]> {
  console.log('Searching for potential contributors...')
  console.log('='.repeat(50))

  const contributors = new Map<string, PotentialContributor>()
  const { contributors: existingContributors } = loadRecruitmentData()

  // Add existing contributors to skip them
  for (const existing of existingContributors) {
    contributors.set(existing.github, existing)
  }

  // Search using general queries
  for (const searchQuery of SEARCH_QUERIES) {
    console.log(`Searching: ${searchQuery.query}`)

    const repos = await searchGitHubUsers(searchQuery.query)

    for (const repo of repos) {
      if (!repo.owner) continue

      const username = repo.owner.login
      if (isAlreadyRecruited(username)) continue

      // Get user's repos to better assess them
      const userRepos = await getUserRepos(username)
      const apiRepos = userRepos.filter(r =>
        r.name.includes('api') ||
        r.name.includes('client') ||
        r.name.includes('wrapper') ||
        r.name.includes('sdk') ||
        (r.topics && r.topics.some((t: string) => t.includes('api')))
      )

      if (apiRepos.length === 0) continue

      const platforms = [
        ...extractPlatformsFromRepo(repo.name),
        ...apiRepos.flatMap(r => extractPlatformsFromRepo(r.name))
      ]

      const { score, languages, specialties } = scoreContributor(userRepos, apiRepos)

      // Only add if they have a decent score
      if (score >= 20) {
        const existing = contributors.get(username)

        if (existing) {
          // Update existing entry
          existing.score = Math.max(existing.score, score)
          existing.repos = [...new Set([...existing.repos, repo.full_name])]
          existing.apis = [...new Set([...existing.apis, ...platforms])]
          existing.languages = [...new Set([...existing.languages, ...languages])]
          existing.specialties = [...new Set([...existing.specialties, ...specialties])]
        } else {
          contributors.set(username, {
            github: username,
            repos: [repo.full_name],
            apis: platforms,
            languages,
            score,
            specialties
          })
        }
      }
    }

    // Rate limiting
    await new Promise(resolve => setTimeout(resolve, 2000))
  }

  // Search for platform-specific contributors
  for (const [platform, queries] of Object.entries(PLATFORM_SEARCHES)) {
    console.log(`Searching for ${platform} contributors...`)

    for (const query of queries) {
      const repos = await searchGitHubUsers(query, 10)

      for (const repo of repos) {
        if (!repo.owner) continue

        const username = repo.owner.login
        if (isAlreadyRecruited(username)) continue

        const userRepos = await getUserRepos(username)
        const { score, languages, specialties } = scoreContributor(userRepos, [repo])

        if (score >= 30) {
          const existing = contributors.get(username)

          if (existing) {
            existing.score = Math.max(existing.score, score)
            existing.repos = [...new Set([...existing.repos, repo.full_name])]
            if (!existing.apis.includes(platform)) {
              existing.apis.push(platform)
            }
          } else {
            contributors.set(username, {
              github: username,
              repos: [repo.full_name],
              apis: [platform],
              languages,
              score,
              specialties
            })
          }
        }
      }

      await new Promise(resolve => setTimeout(resolve, 2000))
    }
  }

  const sortedContributors = Array.from(contributors.values())
    .filter(c => c.score >= 30) // Minimum score threshold
    .sort((a, b) => b.score - a.score)
    .slice(0, 50) // Top 50

  // Save the results
  const { records } = loadRecruitmentData()
  saveRecruitmentData({
    contributors: sortedContributors,
    records
  })

  console.log(`\nFound ${sortedContributors.length} potential contributors`)
  console.log('='.repeat(50))

  return sortedContributors
}

// ============================================================================
// Recruitment Functions
// ============================================================================

/**
 * Generate a personalized recruitment message
 */
function generateRecruitmentMessage(contributor: PotentialContributor): string {
  const topRepos = contributor.repos.slice(0, 3).join(', ')
  const suggestedPlatforms = contributor.apis.length > 0
    ? contributor.apis.slice(0, 3).join(', ')
    : NEEDED_PLATFORMS.slice(0, 3).join(', ')

  return `
Hi @${contributor.github}!

I noticed your work on ${topRepos} - really impressive stuff!

We're building **PCP Protocol** (Personality Characterization Protocol) - an open standard for extracting AI personality from digital footprints. Think "OAuth for personality" - a way to standardize how we understand user behavior across platforms.

Based on your experience with ${contributor.specialties.slice(0, 2).join(' and ')}, you'd be perfect for helping us build adapters for platforms like ${suggestedPlatforms}.

## Why Contribute?

- **Earn Bounties**: $25-100 per adapter (P0 platforms pay $100+)
- **Build Your Portfolio**: Great addition to your OSS portfolio
- **Recognition**: Contributors are featured in our Hall of Fame
- **Impact**: Help establish a new open standard for AI personality

## Quick Start

1. Check out our adapter bounties: https://github.com/${GITHUB_REPO}/blob/main/bounties.yaml
2. Pick a platform you're interested in
3. Run \`pnpm tsx scripts/bounty.ts claim <platform> @${contributor.github}\`
4. Build the adapter following our guide: https://github.com/${GITHUB_REPO}/blob/main/docs/CONTRIBUTING_ADAPTERS.md

Want me to assign a specific platform to you? Just let me know which one interests you most!

Looking forward to working with you! 🚀

---
*This message was sent by the PCP Growth Bot. You're receiving this because we found your API-related projects and thought you'd be a great fit for our ecosystem.*
`.trim()
}

/**
 * Recruit a specific contributor by opening an issue on their repo
 */
export async function recruitContributor(contributor: PotentialContributor): Promise<boolean> {
  if (!GITHUB_TOKEN) {
    console.error('GITHUB_TOKEN environment variable not set')
    return false
  }

  const { records } = loadRecruitmentData()

  // Check if already recruited
  if (records.some(r => r.github === contributor.github)) {
    console.log(`@${contributor.github} has already been recruited`)
    return false
  }

  // Find their most active repo to post the issue
  const targetRepo = contributor.repos[0]
  if (!targetRepo) {
    console.error(`No repos found for @${contributor.github}`)
    return false
  }

  const [owner, repo] = targetRepo.split('/')

  try {
    const message = generateRecruitmentMessage(contributor)

    const response = await fetch(`https://api.github.com/repos/${owner}/${repo}/issues`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${GITHUB_TOKEN}`,
        'Accept': 'application/vnd.github.v3+json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        title: `Invitation: Contribute to PCP Protocol`,
        body: message,
        labels: ['invitation', 'pcp-protocol']
      })
    })

    if (!response.ok) {
      const error = await response.text()
      console.error(`Failed to create recruitment issue for @${contributor.github}: ${error}`)
      return false
    }

    const issue = await response.json()
    console.log(`Created recruitment issue #${issue.number} for @${contributor.github}`)

    // Record the recruitment
    records.push({
      github: contributor.github,
      recruitedAt: new Date(),
      method: 'issue',
      platforms: contributor.apis,
      status: 'pending',
      followupAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // Follow up in 7 days
    })

    const { contributors } = loadRecruitmentData()
    saveRecruitmentData({ contributors, records })

    return true
  } catch (error) {
    console.error(`Error recruiting @${contributor.github}:`, error)
    return false
  }
}

/**
 * Get recruitment statistics
 */
export function getRecruitmentStats(): RecruitmentStats {
  const { records } = loadRecruitmentData()

  const pending = records.filter(r => r.status === 'pending').length
  const responded = records.filter(r => r.status === 'responded').length
  const accepted = records.filter(r => r.status === 'accepted').length
  const declined = records.filter(r => r.status === 'declined').length

  // Top contributors (accepted)
  const topContributors = records
    .filter(r => r.status === 'accepted')
    .map(r => r.github)
    .slice(0, 10)

  return {
    totalRecruited: records.length,
    pending,
    responded,
    accepted,
    declined,
    conversionRate: records.length > 0 ? (accepted / records.length) * 100 : 0,
    topContributors
  }
}

// ============================================================================
// CLI
// ============================================================================

async function main() {
  const [, , command, ...args] = process.argv

  switch (command) {
    case 'find':
      const contributors = await findPotentialContributors()

      console.log('\nTop Potential Contributors:')
      console.log('-'.repeat(50))

      for (const contributor of contributors.slice(0, 10)) {
        console.log(`\n@${contributor.github} (Score: ${contributor.score})`)
        console.log(`  Repos: ${contributor.repos.slice(0, 3).join(', ')}`)
        console.log(`  Languages: ${contributor.languages.join(', ')}`)
        console.log(`  Specialties: ${contributor.specialties.join(', ')}`)
        if (contributor.apis.length > 0) {
          console.log(`  Suggested platforms: ${contributor.apis.join(', ')}`)
        }
      }
      break

    case 'recruit':
      if (args.length === 0) {
        console.error('Usage: recruit.ts recruit <username>')
        process.exit(1)
      }

      const { contributors } = loadRecruitmentData()
      const target = contributors.find(c => c.github === args[0])

      if (!target) {
        console.error(`User @${args[0]} not found in contributors list. Run 'find' first.`)
        process.exit(1)
      }

      const recruited = await recruitContributor(target)
      if (recruited) {
        console.log(`Successfully recruited @${args[0]}`)
      }
      break

    case 'stats':
      const stats = getRecruitmentStats()

      console.log('\nRecruitment Statistics')
      console.log('='.repeat(50))
      console.log(`Total Recruited: ${stats.totalRecruited}`)
      console.log(`Pending: ${stats.pending}`)
      console.log(`Responded: ${stats.responded}`)
      console.log(`Accepted: ${stats.accepted}`)
      console.log(`Declined: ${stats.declined}`)
      console.log(`Conversion Rate: ${stats.conversionRate.toFixed(1)}%`)

      if (stats.topContributors.length > 0) {
        console.log('\nTop Contributors:')
        for (const user of stats.topContributors) {
          console.log(`  @${user}`)
        }
      }
      break

    case 'run-all':
      console.log('Running full recruitment pipeline...\n')

      const found = await findPotentialContributors()

      console.log('\nRecruiting top contributors...')
      let recruitedCount = 0

      for (const contributor of found.slice(0, 5)) {
        const result = await recruitContributor(contributor)
        if (result) recruitedCount++

        // Rate limiting
        await new Promise(resolve => setTimeout(resolve, 5000))
      }

      const finalStats = getRecruitmentStats()
      console.log(`\nPipeline complete! Recruited ${recruitedCount} new contributors.`)
      console.log(`Total recruited: ${finalStats.totalRecruited}`)
      break

    default:
      console.log(`
PCP Contributor Recruitment Bot

Commands:
  find                  Find potential contributors from GitHub
  recruit <username>    Recruit a specific user
  stats                 Show recruitment statistics
  run-all               Run full pipeline (find + recruit top 5)

Environment Variables:
  GITHUB_TOKEN          GitHub personal access token for API access
  GITHUB_REPOSITORY     Repository name (default: pcp-protocol/pcp-protocol)

Examples:
  pnpm tsx scripts/growth/recruit.ts find
  pnpm tsx scripts/growth/recruit.ts recruit @username
  pnpm tsx scripts/growth/recruit.ts run-all
      `)
      process.exit(1)
  }
}

if (require.main === module) {
  main().catch(console.error)
}
