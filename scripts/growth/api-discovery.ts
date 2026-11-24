#!/usr/bin/env node
/**
 * Idiomark API Discovery Bot
 *
 * Monitors API directories (API.guru, ProgrammableWeb, RapidAPI)
 * Detects new platform APIs
 * Auto-creates GitHub issues for adapter requests
 * Posts to relevant communities
 *
 * Usage:
 *   pnpm tsx scripts/growth/api-discovery.ts discover    # Discover new APIs
 *   pnpm tsx scripts/growth/api-discovery.ts issues      # Create GitHub issues
 *   pnpm tsx scripts/growth/api-discovery.ts notify      # Notify communities
 *   pnpm tsx scripts/growth/api-discovery.ts run-all     # Run full pipeline
 */

import { readFileSync, writeFileSync, existsSync } from 'fs'
import { resolve, join } from 'path'
import { execSync } from 'child_process'

// ============================================================================
// Types
// ============================================================================

export interface NewAPIDetection {
  source: 'api.guru' | 'programmableweb' | 'rapidapi' | 'github-trending' | 'manual'
  platform: string
  apiUrl: string
  docs: string
  category: string
  detectedAt: Date
  priority: 'P0' | 'P1' | 'P2' | 'P3'
  authType?: string
  description?: string
}

export interface APIRegistry {
  knownPlatforms: Set<string>
  lastChecked: string
  discoveries: NewAPIDetection[]
}

// ============================================================================
// Constants
// ============================================================================

const REGISTRY_FILE = resolve(__dirname, '../../.growth-data/api-registry.json')
const GITHUB_REPO = process.env.GITHUB_REPOSITORY || 'idiomark/idiomark'
const GITHUB_TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN

// API Categories mapped to Idiomark categories
const CATEGORY_MAPPING: Record<string, string> = {
  'social': 'social',
  'social-network': 'social',
  'messaging': 'chat',
  'communication': 'chat',
  'developer': 'development',
  'development': 'development',
  'forum': 'forum',
  'blogging': 'content',
  'content': 'content',
  'media': 'content',
  'video': 'content',
  'music': 'content',
  'gaming': 'gaming',
  'professional': 'professional',
  'business': 'professional',
  'email': 'email',
  'news': 'content',
  'finance': 'professional',
  'shopping': 'content',
  'e-commerce': 'content',
}

// Priority determination based on platform popularity
const PRIORITY_KEYWORDS = {
  P0: ['facebook', 'google', 'youtube', 'instagram', 'whatsapp', 'wechat', 'tiktok', 'reddit', 'discord', 'linkedin', 'twitter', 'x.com'],
  P1: ['medium', 'dev.to', 'devto', 'stack overflow', 'stackoverflow', 'twitch', 'spotify', 'slack', 'telegram', 'mastodon', 'bluesky', 'substack'],
  P2: ['pinterest', 'tumblr', 'vimeo', 'soundcloud', 'goodreads', 'letterboxd', 'steam', 'gitlab', 'bitbucket']
}

// ============================================================================
// Registry Management
// ============================================================================

function loadRegistry(): APIRegistry {
  if (existsSync(REGISTRY_FILE)) {
    const data = JSON.parse(readFileSync(REGISTRY_FILE, 'utf-8'))
    return {
      knownPlatforms: new Set(data.knownPlatforms || []),
      lastChecked: data.lastChecked || new Date(0).toISOString(),
      discoveries: (data.discoveries || []).map((d: any) => ({
        ...d,
        detectedAt: new Date(d.detectedAt)
      }))
    }
  }
  return {
    knownPlatforms: new Set(),
    lastChecked: new Date(0).toISOString(),
    discoveries: []
  }
}

function saveRegistry(registry: APIRegistry): void {
  const dir = resolve(REGISTRY_FILE, '..')
  if (!existsSync(dir)) {
    execSync(`mkdir -p "${dir}"`)
  }

  writeFileSync(REGISTRY_FILE, JSON.stringify({
    knownPlatforms: Array.from(registry.knownPlatforms),
    lastChecked: registry.lastChecked,
    discoveries: registry.discoveries
  }, null, 2))
}

function isPlatformKnown(platform: string): boolean {
  const registry = loadRegistry()
  return registry.knownPlatforms.has(platform.toLowerCase())
}

function addPlatformToRegistry(platform: string): void {
  const registry = loadRegistry()
  registry.knownPlatforms.add(platform.toLowerCase())
  saveRegistry(registry)
}

// ============================================================================
// API Discovery Functions
// ============================================================================

/**
 * Determine priority based on platform name and category
 */
function determinePriority(platform: string, category: string): 'P0' | 'P1' | 'P2' | 'P3' {
  const platformLower = platform.toLowerCase()

  for (const [priority, keywords] of Object.entries(PRIORITY_KEYWORDS)) {
    if (keywords.some(kw => platformLower.includes(kw))) {
      return priority as 'P0' | 'P1' | 'P2'
    }
  }

  // Default priority based on category
  if (['social', 'chat', 'development'].includes(category)) {
    return 'P1'
  }
  return 'P2'
}

/**
 * Normalize category name to Idiomark category
 */
function normalizeCategory(rawCategory: string): string {
  const lower = rawCategory.toLowerCase()
  return CATEGORY_MAPPING[lower] || 'content'
}

/**
 * Discover APIs from API.guru (via RSS/API)
 * API.guru has a comprehensive list of APIs with metadata
 */
async function discoverAPIGuru(): Promise<NewAPIDetection[]> {
  const discoveries: NewAPIDetection[] = []

  try {
    // API.guru provides a list of APIs via their API
    const response = await fetch('https://api.apis.guru/v2/list.json')
    if (!response.ok) {
      console.warn('Failed to fetch from API.guru')
      return []
    }

    const data = await response.json()
    const registry = loadRegistry()

    for (const [apiPath, apiData]: [string, any]) => {
      const api = apiData as any

      if (!api || !api.apis) continue

      // Extract platform name from API path
      const platform = apiPath.split('/')[0]?.replace(/[-._]/g, ' ').trim()
      if (!platform || isPlatformKnown(platform)) continue

      // Get the preferred API version
      const versions = Object.keys(api.apis)
      const preferredVersion = versions.find(v => v === 'latest') || versions[0]
      if (!preferredVersion) continue

      const apiInfo = api.apis[preferredVersion]
      if (!apiInfo) continue

      const category = normalizeCategory(apiInfo?.categories?.[0] || apiInfo?.x?.category || 'content')

      discoveries.push({
        source: 'api.guru',
        platform,
        apiUrl: apiInfo?.originalLink || apiInfo?.swaggerUrl || '',
        docs: apiInfo?.humanUrl || apiInfo?.swaggerUrl || '',
        category,
        detectedAt: new Date(),
        priority: determinePriority(platform, category),
        description: apiInfo?.info?.description || ''
      })

      registry.knownPlatforms.add(platform.toLowerCase())
    }

    saveRegistry(registry)
  } catch (error) {
    console.error('Error discovering APIs from API.guru:', error)
  }

  return discoveries
}

/**
 * Discover APIs from GitHub trending repositories
 * Looks for trending API client libraries and wrapper repositories
 */
async function discoverGitHubTrending(): Promise<NewAPIDetection[]> {
  const discoveries: NewAPIDetection[] = []

  try {
    // Search for trending API-related repositories
    const searchQueries = [
      'api client language:typescript stars:>10',
      'api wrapper language:typescript stars:>10',
      'sdk language:typescript stars:>10'
    ]

    const registry = loadRegistry()

    for (const query of searchQueries) {
      try {
        const response = await fetch(`https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&sort=stars&order=desc&per_page=30`, {
          headers: GITHUB_TOKEN ? {
            'Authorization': `Bearer ${GITHUB_TOKEN}`,
            'Accept': 'application/vnd.github.v3+json'
          } : {}
        })

        if (!response.ok) continue

        const data = await response.json()
        if (!data.items) continue

        for (const repo of data.items) {
          // Extract platform name from repo name
          const nameMatch = repo.name.match(/([a-z0-9]+)-(api|client|sdk|wrapper)/i)
          const platform = nameMatch ? nameMatch[1] : repo.name

          if (isPlatformKnown(platform)) continue

          // Determine category from topics
          const topics = repo.topics || []
          const category = normalizeCategory(topics[0] || 'development')

          discoveries.push({
            source: 'github-trending',
            platform,
            apiUrl: repo.html_url,
            docs: repo.homepage || repo.html_url,
            category,
            detectedAt: new Date(),
            priority: determinePriority(platform, category),
            description: repo.description || ''
          })

          registry.knownPlatforms.add(platform.toLowerCase())
        }
      } catch (error) {
        console.error('Error searching GitHub:', error)
      }

      // Rate limiting - sleep between queries
      await new Promise(resolve => setTimeout(resolve, 2000))
    }

    saveRegistry(registry)
  } catch (error) {
    console.error('Error discovering APIs from GitHub trending:', error)
  }

  return discoveries
}

/**
 * Simulate discovery from ProgrammableWeb
 * In production, this would use their API or web scraping
 */
async function discoverProgrammableWeb(): Promise<NewAPIDetection[]> {
  const discoveries: NewAPIDetection[] = []

  try {
    // Simulated discovery - in production, fetch from ProgrammableWeb
    // For now, return empty as their API is not publicly accessible
    console.log('ProgrammableWeb discovery skipped (no public API)')
  } catch (error) {
    console.error('Error discovering APIs from ProgrammableWeb:', error)
  }

  return discoveries
}

/**
 * Simulate discovery from RapidAPI
 * In production, this would use their API
 */
async function discoverRapidAPI(): Promise<NewAPIDetection[]> {
  const discoveries: NewAPIDetection[] = []

  try {
    // Simulated discovery - in production, fetch from RapidAPI
    console.log('RapidAPI discovery skipped (requires API key)')
  } catch (error) {
    console.error('Error discovering APIs from RapidAPI:', error)
  }

  return discoveries
}

/**
 * Main discovery function - aggregates all sources
 */
export async function discoverNewAPIs(): Promise<NewAPIDetection[]> {
  console.log('Starting API discovery...')
  console.log('=' .repeat(50))

  const registry = loadRegistry()
  const oldCount = registry.knownPlatforms.size

  // Run all discovery methods in parallel
  const [apiGuruResults, githubResults] = await Promise.all([
    discoverAPIGuru(),
    discoverGitHubTrending()
    // discoverProgrammableWeb() - Disabled until API access is available
    // discoverRapidAPI() - Disabled until API key is available
  ])

  const allDiscoveries = [
    ...apiGuruResults,
    ...githubResults
  ]

  // Filter out duplicates
  const seen = new Set<string>()
  const uniqueDiscoveries = allDiscoveries.filter(d => {
    const key = `${d.source}:${d.platform.toLowerCase()}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })

  // Update registry
  registry.lastChecked = new Date().toISOString()
  registry.discoveries = [
    ...uniqueDiscoveries,
    ...registry.discoveries.slice(0, 100) // Keep last 100
  ]
  saveRegistry(registry)

  const newCount = registry.knownPlatforms.size

  console.log(`Discovery complete!`)
  console.log(`  Known platforms: ${oldCount} -> ${newCount}`)
  console.log(`  New discoveries: ${uniqueDiscoveries.length}`)
  console.log('=' .repeat(50))

  return uniqueDiscoveries
}

// ============================================================================
// GitHub Issue Creation
// ============================================================================

/**
 * Create a GitHub issue for an adapter request
 */
export async function createAdapterRequest(api: NewAPIDetection): Promise<boolean> {
  if (!GITHUB_TOKEN) {
    console.error('GITHUB_TOKEN environment variable not set')
    return false
  }

  try {
    const title = `Adapter Request: ${api.platform}`

    // Build issue body using the template
    const body = `
# Adapter Request: ${api.platform}

**Automated Discovery** - This adapter request was automatically generated by the Idiomark API Discovery Bot.

## Platform Information

- **Platform Name**: ${api.platform}
- **Platform Website**: ${api.apiUrl}
- **API Documentation**: ${api.docs}
- **Category**: ${api.category}
- **Priority**: ${api.priority}

## Description

${api.description || `The ${api.platform} platform offers an API that could be integrated into the Idiomark to extract personality characteristics from user data.`}

## Technical Details

- **Source**: ${api.source}
- **Discovered**: ${api.detectedAt.toISOString()}
- **Authentication**: ${api.authType || 'To be determined'}

## Use Cases

_${getUseCaseText(api.category)}_

## Data Sources

Based on the platform type, potential data sources may include:
${getDataSourcesText(api.category)}

## Bounty Information

This adapter qualifies for a bounty based on the ${api.priority} priority tier.

/label automation
/label api-discovery
/label adapter-request
/assign @idiomark-team
`.trim()

    const response = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/issues`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${GITHUB_TOKEN}`,
        'Accept': 'application/vnd.github.v3+json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        title,
        body,
        labels: ['automation', 'api-discovery', 'adapter-request', `priority:${api.priority}`]
      })
    })

    if (!response.ok) {
      const error = await response.text()
      console.error(`Failed to create issue for ${api.platform}: ${error}`)
      return false
    }

    const issue = await response.json()
    console.log(`Created issue #${issue.number} for ${api.platform}`)

    return true
  } catch (error) {
    console.error(`Error creating issue for ${api.platform}:`, error)
    return false
  }
}

function getUseCaseText(category: string): string {
  const useCases: Record<string, string> = {
    'social': '- Many developers have activity on this platform\n- The platform has unique communication patterns\n- Brands use this platform for customer engagement',
    'chat': '- Real-time messaging reveals communication patterns\n- Group dynamics provide personality insights\n- Chat history contains rich behavioral data',
    'development': '- Developer activity reveals technical preferences\n- Code style reflects personality\n- Collaboration patterns provide insights',
    'forum': '- Forum discussions reveal interests and expertise\n- Participation patterns show engagement style\n- Question/answer behavior indicates helpfulness',
    'content': '- Content creation reflects creativity and interests\n- Publishing patterns indicate consistency\n- Audience engagement shows social preferences',
    'professional': '- Professional network reveals career interests\n- Endorsements and skills show self-perception\n- Industry connections indicate networking style',
    'gaming': '- Gaming behavior reveals competitive nature\n- Team play shows collaboration style\n- Game preferences indicate interests',
    'email': '- Email communication patterns reveal professional style\n- Response times indicate organizational habits\n- Subject lines show communication preferences'
  }
  return useCases[category] || '- Platform-specific use cases to be determined'
}

function getDataSourcesText(category: string): string {
  const sources: Record<string, string> = {
    'social': '- Posts/tweets/messages\n- Comments/replies\n- Reactions/likes/upvotes\n- User profiles',
    'chat': '- Message history\n- Group chats\n- Direct messages\n- Reactions/emoji',
    'development': '- Commits and code changes\n- Issues and pull requests\n- Comments and reviews\n- Wiki contributions',
    'forum': '- Forum posts\n- Comments and replies\n- Upvotes/downvotes\n- User profiles',
    'content': '- Published content\n- Comments on content\n- Likes/shares\n- Subscriber analytics',
    'professional': '- Profile information\n- Posts and articles\n- Connections\n- Endorsements and recommendations',
    'gaming': '- Game library\n- Achievements\n- Play time\n- Friends and groups',
    'email': '- Sent emails\n- Received emails\n- Threads\n- Attachments'
  }
  return sources[category] || '- Platform-specific data sources'
}

// ============================================================================
// Community Notification
// ============================================================================

/**
 * Notify communities about new API discovery
 */
export async function notifyCommunity(api: NewAPIDetection): Promise<boolean> {
  const discordWebhook = process.env.DISCORD_WEBHOOK_URL
  const slackWebhook = process.env.SLACK_WEBHOOK_URL

  const message = {
    content: `🔍 New API Discovered: ${api.platform}`,
    embeds: [{
      title: `Adapter Request: ${api.platform}`,
      description: api.description || `A new API has been discovered for ${api.platform}.`,
      fields: [
        { name: 'Category', value: api.category, inline: true },
        { name: 'Priority', value: api.priority, inline: true },
        { name: 'Source', value: api.source, inline: true },
        { name: 'API Docs', value: api.docs, inline: false }
      ],
      url: `https://github.com/${GITHUB_REPO}/issues`,
      color: api.priority === 'P0' ? 0xff0000 : api.priority === 'P1' ? 0xffff00 : 0x00ff00,
      timestamp: api.detectedAt.toISOString()
    }]
  }

  let notified = false

  if (discordWebhook) {
    try {
      await fetch(discordWebhook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(message)
      })
      notified = true
    } catch (error) {
      console.error('Failed to notify Discord:', error)
    }
  }

  if (slackWebhook) {
    try {
      await fetch(slackWebhook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: `🔍 New API Discovered: ${api.platform}`,
          attachments: [{
            color: api.priority === 'P0' ? 'danger' : api.priority === 'P1' ? 'warning' : 'good',
            fields: [
              { title: 'Category', value: api.category, short: true },
              { title: 'Priority', value: api.priority, short: true },
              { title: 'Source', value: api.source, short: true },
              { title: 'API Docs', value: api.docs, short: false }
            ]
          }]
        })
      })
      notified = true
    } catch (error) {
      console.error('Failed to notify Slack:', error)
    }
  }

  return notified
}

// ============================================================================
// CLI
// ============================================================================

async function main() {
  const [, , command] = process.argv

  switch (command) {
    case 'discover':
      const discoveries = await discoverNewAPIs()
      console.log('\nDiscovered APIs:')
      for (const api of discoveries) {
        console.log(`  - ${api.platform} (${api.category}, ${api.priority})`)
      }
      break

    case 'issues':
      const registry = loadRegistry()
      const recentDiscoveries = registry.discoveries
        .filter(d => d.detectedAt > new Date(Date.now() - 24 * 60 * 60 * 1000))
        .filter(d => d.priority === 'P0' || d.priority === 'P1') // Only create issues for high priority

      console.log(`Creating ${recentDiscoveries.length} GitHub issues...`)

      for (const api of recentDiscoveries) {
        const created = await createAdapterRequest(api)
        if (created) {
          console.log(`Created issue for ${api.platform}`)
        }
      }
      break

    case 'notify':
      const notifyRegistry = loadRegistry()
      const toNotify = notifyRegistry.discoveries
        .filter(d => d.detectedAt > new Date(Date.now() - 24 * 60 * 60 * 1000))

      console.log(`Notifying communities about ${toNotify.length} discoveries...`)

      for (const api of toNotify) {
        const notified = await notifyCommunity(api)
        if (notified) {
          console.log(`Notified about ${api.platform}`)
        }
      }
      break

    case 'run-all':
      console.log('Running full discovery pipeline...\n')

      const newAPIs = await discoverNewAPIs()

      console.log('\nCreating GitHub issues for high-priority discoveries...')
      const highPriority = newAPIs.filter(d => d.priority === 'P0' || d.priority === 'P1')

      for (const api of highPriority) {
        await createAdapterRequest(api)
        await notifyCommunity(api)
      }

      console.log(`\nPipeline complete! Discovered ${newAPIs.length} new APIs.`)
      break

    default:
      console.log(`
Idiomark API Discovery Bot

Commands:
  discover              Discover new APIs from all sources
  issues                Create GitHub issues for recent discoveries (P0/P1 only)
  notify                Notify communities about recent discoveries
  run-all               Run full pipeline (discover + issues + notify)

Environment Variables:
  GITHUB_TOKEN          GitHub personal access token for creating issues
  GITHUB_REPOSITORY     Repository name (default: idiomark/idiomark)
  DISCORD_WEBHOOK_URL   Discord webhook URL for notifications
  SLACK_WEBHOOK_URL     Slack webhook URL for notifications

Examples:
  pnpm tsx scripts/growth/api-discovery.ts discover
  pnpm tsx scripts/growth/api-discovery.ts run-all
      `)
      process.exit(1)
  }
}

if (require.main === module) {
  main().catch(console.error)
}
