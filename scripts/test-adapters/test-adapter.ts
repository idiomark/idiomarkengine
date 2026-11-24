/**
 * Local Adapter Test Harness
 *
 * Run adapters locally with your own test credentials.
 * This script NEVER exposes credentials to the web - it runs entirely client-side.
 *
 * Usage:
 *   GITHUB_TOKEN=ghp_xxx npx tsx scripts/test-adapters/test-adapter.ts github
 *   TWITTER_BEARER=xxxxx npx tsx scripts/test-adapters/test-adapter.ts twitter
 */

import type { PlatformAdapter } from '@idiomark/core'

// Test results interface
interface TestResult {
  adapter: string
  authenticated: boolean
  fetchedData: boolean
  itemCount: number
  sources: string[]
  errors: string[]
  duration: number
}

/**
 * Test a single adapter
 */
async function testAdapter(
  adapterName: string,
  auth: Record<string, any>
): Promise<TestResult> {
  const startTime = Date.now()
  const errors: string[] = []

  console.log(`\n🔍 Testing ${adapterName} adapter...`)

  try {
    // Dynamic import to avoid loading all adapters
    const adapterModule = await import(`@idiomark/adapter-${adapterName}`)
    const AdapterClass = adapterModule[`${adapterName.charAt(0).toUpperCase() + adapterName.slice(1)}Adapter`]

    if (!AdapterClass) {
      throw new Error(`Adapter class not found for ${adapterName}`)
    }

    // Instantiate adapter
    const adapter: PlatformAdapter = new AdapterClass(auth)

    // Test authentication
    console.log(`  → Authenticating...`)
    const authenticated = await adapter.authenticate?.() ?? true
    if (!authenticated) {
      errors.push('Authentication failed')
      return {
        adapter: adapterName,
        authenticated: false,
        fetchedData: false,
        itemCount: 0,
        sources: [],
        errors,
        duration: Date.now() - startTime
      }
    }
    console.log(`  ✓ Authenticated`)

    // Test data fetching with small limit
    console.log(`  → Fetching data (limit: 5)...`)
    const content = await adapter.fetchData?.({ limit: 5 }) ?? []
    console.log(`  ✓ Fetched ${content.length} items`)

    // Extract sources
    const sources = Array.from(new Set(content.map((c: any) => c.type)))
    console.log(`  📊 Sources: ${sources.join(', ')}`)

    return {
      adapter: adapterName,
      authenticated: true,
      fetchedData: true,
      itemCount: content.length,
      sources,
      errors,
      duration: Date.now() - startTime
    }
  } catch (error: any) {
    errors.push(error.message)
    console.log(`  ✗ Error: ${error.message}`)

    return {
      adapter: adapterName,
      authenticated: false,
      fetchedData: false,
      itemCount: 0,
      sources: [],
      errors,
      duration: Date.now() - startTime
    }
  }
}

/**
 * Get auth config from environment variables
 */
function getAuthConfig(adapterName: string): Record<string, any> {
  const env = process.env

  switch (adapterName) {
    case 'github':
      return {
        token: env.GITHUB_TOKEN || env.GITHUB_PAT,
        username: env.GITHUB_USERNAME
      }

    case 'twitter':
      return {
        bearerToken: env.TWITTER_BEARER || env.TWITTER_BEARER_TOKEN,
        userId: env.TWITTER_USER_ID,
        username: env.TWITTER_USERNAME
      }

    case 'reddit':
      return {
        clientId: env.REDDIT_CLIENT_ID,
        clientSecret: env.REDDIT_CLIENT_SECRET,
        username: env.REDDIT_USERNAME,
        password: env.REDDIT_PASSWORD
      }

    case 'discord':
      return {
        token: env.DISCORD_TOKEN
      }

    case 'bluesky':
      return {
        identifier: env.BLUESKY_IDENTIFIER,
        password: env.BLUESKY_PASSWORD
      }

    case 'mastodon':
      return {
        accessToken: env.MASTODON_ACCESS_TOKEN,
        instance: env.MASTODON_INSTANCE || 'mastodon.social'
      }

    case 'steam':
      return {
        apiKey: env.STEAM_API_KEY,
        steamId: env.STEAM_USER_ID
      }

    case 'spotify':
      return {
        accessToken: env.SPOTIFY_ACCESS_TOKEN
      }

    case 'strava':
      return {
        accessToken: env.STRAVA_ACCESS_TOKEN
      }

    case 'youtube':
      return {
        apiKey: env.YOUTUBE_API_KEY
      }

    default:
      throw new Error(`No auth configuration found for adapter: ${adapterName}`)
  }
}

/**
 * Main test runner
 */
async function main() {
  const adapterName = process.argv[2]?.toLowerCase()

  if (!adapterName) {
    console.log(`
🧪 Idiomark Adapter Test Harness

Usage:
  GITHUB_TOKEN=ghp_xxx npx tsx scripts/test-adapters/test-adapter.ts github
  TWITTER_BEARER=xxxxx npx tsx scripts/test-adapters/test-adapter.ts twitter

Supported adapters:
  github, twitter, reddit, discord, bluesky, mastodon, steam, spotify,
  strava, youtube, telegram, tumblr, twitch, vimeo, whatsapp, threads

Get test tokens:
  GitHub: https://github.com/settings/tokens
  Twitter: https://developer.twitter.com/en/portal/dashboard
  Reddit: https://www.reddit.com/prefs/apps (create script app)
`)
    process.exit(1)
  }

  // Get auth config
  let auth: Record<string, any>
  try {
    auth = getAuthConfig(adapterName)
  } catch (error: any) {
    console.error(`\n❌ ${error.message}`)
    console.log(`\nSet the required environment variables for ${adapterName} and try again.`)
    process.exit(1)
  }

  // Check if auth is empty
  const hasAuth = Object.values(auth).some(v => v !== undefined)
  if (!hasAuth) {
    console.error(`\n❌ No credentials provided for ${adapterName}`)
    console.log(`\nPlease set the required environment variables:`)
    console.log(`  ${Object.keys(getAuthConfig(adapterName)).map(k => `${k.toUpperCase()}=...`).join(' ')}`)
    process.exit(1)
  }

  // Run test
  const result = await testAdapter(adapterName, auth)

  // Print summary
  console.log(`\n${'='.repeat(50)}`)
  console.log(`📋 Test Results for ${result.adapter}`)
  console.log(`{'='.repeat(50)}`)
  console.log(`Status:      ${result.authenticated && result.fetchedData ? '✅ PASSED' : '❌ FAILED'}`)
  console.log(`Authenticated: ${result.authenticated ? '✓' : '✗'}`)
  console.log(`Data fetched: ${result.fetchedData ? '✓' : '✗'}`)
  console.log(`Items found:  ${result.itemCount}`)
  console.log(`Sources:      ${result.sources.join(', ') || 'none'}`)
  console.log(`Duration:     ${result.duration}ms`)

  if (result.errors.length > 0) {
    console.log(`\nErrors:`)
    result.errors.forEach(err => console.log(`  - ${err}`))
  }

  console.log('')

  // Exit with appropriate code
  process.exit(result.authenticated && result.fetchedData ? 0 : 1)
}

main()
