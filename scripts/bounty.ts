#!/usr/bin/env node
/**
 * Idiomark Adapter Bounty Management Script
 *
 * Usage:
 *   pnpm tsx scripts/bounty.ts list                    # List all bounties
 *   pnpm tsx scripts/bounty.ts claim <platform> <user>  # Claim a bounty
 *   pnpm tsx scripts/bounty.ts complete <platform>      # Mark bounty complete
 *   pnpm tsx scripts/bounty.ts stats                    # Show bounty statistics
 */

import { readFileSync, writeFileSync } from 'fs'
import { resolve } from 'path'

interface BountyConfig {
  priority: 'P0' | 'P1' | 'P2' | 'P3'
  adapters: AdapterBounty[]
}

interface AdapterBounty {
  name: string
  display_name: string
  bounty: number
  currency: 'USD'
  status: 'open' | 'claimed' | 'in_progress' | 'completed'
  claimed_by?: string
  claimed_at?: string
  completed_by?: string
  completed_at?: string
  pr_number?: number
  difficulty: 'easy' | 'medium' | 'hard'
  estimated_hours: number
  tags: string[]
}

const BOUNTY_FILE = resolve(__dirname, '../bounties.yaml')
const HALL_OF_FAME_FILE = resolve(__dirname, '../HALL_OF_FAME.md')

// Parse YAML (simple parser for our specific format)
function parseYAML(content: string): BountyConfig {
  const lines = content.split('\n')
  const config: BountyConfig = { priority: 'P0', adapters: [] }
  let currentAdapter: Partial<AdapterBounty> | null = null
  let inAdapters = false
  let currentPriority = 'P0'

  for (const line of lines) {
    if (line.startsWith('P0_High:') || line.startsWith('P1_Medium:') || line.startsWith('P2_Low:')) {
      inAdapters = true
      currentPriority = line.split(':')[0].split('_')[0] as 'P0' | 'P1' | 'P2'
      config.priority = currentPriority
      continue
    }

    if (inAdapters && line.trim().startsWith('- name:')) {
      if (currentAdapter && currentAdapter.name) {
        config.adapters.push(currentAdapter as AdapterBounty)
      }
      currentAdapter = {
        name: line.split('name:')[1].trim(),
        display_name: '',
        bounty: 0,
        currency: 'USD',
        status: 'open',
        difficulty: 'medium',
        estimated_hours: 8,
        tags: [],
        priority: currentPriority
      }
      continue
    }

    if (currentAdapter && line.trim().startsWith('display_name:')) {
      currentAdapter.display_name = line.split('display_name:')[1].trim().replace(/"/g, '')
      continue
    }

    if (currentAdapter && line.trim().startsWith('bounty:')) {
      currentAdapter.bounty = parseInt(line.split('bounty:')[1].trim())
      continue
    }

    if (currentAdapter && line.trim().startsWith('status:')) {
      currentAdapter.status = line.split('status:')[1].trim() as AdapterBounty['status']
      continue
    }

    if (currentAdapter && line.trim().startsWith('claimed_by:')) {
      currentAdapter.claimed_by = line.split('claimed_by:')[1].trim().replace(/[@'"]/g, '')
      continue
    }

    if (currentAdapter && line.trim().startsWith('difficulty:')) {
      currentAdapter.difficulty = line.split('difficulty:')[1].trim() as AdapterBounty['difficulty']
      continue
    }
  }

  if (currentAdapter && currentAdapter.name) {
    config.adapters.push(currentAdapter as AdapterBounty)
  }

  return config
}

// Generate YAML from config
function generateYAML(config: BountyConfig): string {
  let yaml = `# Idiomark Adapter Bounties\n`
  yaml += `# Last updated: ${new Date().toISOString()}\n\n`

  const grouped = {
    P0: config.adapters.filter(a => a.bounty >= 100),
    P1: config.adapters.filter(a => a.bounty >= 50 && a.bounty < 100),
    P2: config.adapters.filter(a => a.bounty < 50)
  }

  for (const [priority, adapters] of Object.entries(grouped)) {
    if (adapters.length === 0) continue

    const label = priority === 'P0' ? 'High' : priority === 'P1' ? 'Medium' : 'Low'
    yaml += `${priority}_${label}:\n`

    for (const adapter of adapters) {
      yaml += `  - name: ${adapter.name}\n`
      yaml += `    display_name: "${adapter.display_name}"\n`
      yaml += `    bounty: ${adapter.bounty}\n`
      yaml += `    currency: ${adapter.currency}\n`
      yaml += `    status: ${adapter.status}\n`
      if (adapter.claimed_by) {
        yaml += `    claimed_by: "@${adapter.claimed_by}"\n`
        yaml += `    claimed_at: "${adapter.claimed_at}"\n`
      }
      if (adapter.completed_by) {
        yaml += `    completed_by: "@${adapter.completed_by}"\n`
        yaml += `    completed_at: "${adapter.completed_at}"\n`
        yaml += `    pr_number: ${adapter.pr_number}\n`
      }
      yaml += `    difficulty: ${adapter.difficulty}\n`
      yaml += `    estimated_hours: ${adapter.estimated_hours}\n`
      yaml += `    tags:\n`
      for (const tag of adapter.tags) {
        yaml += `      - ${tag}\n`
      }
      yaml += `\n`
    }
  }

  return yaml
}

// CLI commands
function listBounties(): void {
  const content = readFileSync(BOUNTY_FILE, 'utf-8')
  const config = parseYAML(content)

  console.log('\n📋 Idiomark Adapter Bounties\n')

  const totalBounty = config.adapters.reduce((sum, a) => sum + a.bounty, 0)
  const openCount = config.adapters.filter(a => a.status === 'open').length
  const claimedCount = config.adapters.filter(a => a.status === 'claimed' || a.status === 'in_progress').length
  const completedCount = config.adapters.filter(a => a.status === 'completed').length

  console.log(`Total Bounties: $${totalBounty}`)
  console.log(`Open: ${openCount} | Claimed: ${claimedCount} | Completed: ${completedCount}\n`)

  // Group by priority
  for (const priority of ['P0', 'P1', 'P2'] as const) {
    const adapters = config.adapters.filter(a => {
      if (priority === 'P0') return a.bounty >= 100
      if (priority === 'P1') return a.bounty >= 50 && a.bounty < 100
      return a.bounty < 50
    })

    if (adapters.length === 0) continue

    const label = priority === 'P0' ? '🔴 High Priority' : priority === 'P1' ? '🟡 Medium Priority' : '🟢 Low Priority'
    console.log(`${label}`)

    for (const adapter of adapters) {
      const status = adapter.status === 'open' ? '📖' : adapter.status === 'claimed' ? '🔒' : adapter.status === 'in_progress' ? '🔨' : '✅'
      const claimed = adapter.claimed_by ? ` (@${adapter.claimed_by})` : ''

      console.log(`  ${status} ${adapter.display_name}: $${adapter.bounty}${claimed}`)
      console.log(`     Difficulty: ${adapter.difficulty} | Est: ${adapter.estimated_hours}h`)
    }
    console.log()
  }
}

function claimBounty(platform: string, user: string): void {
  const content = readFileSync(BOUNTY_FILE, 'utf-8')
  const config = parseYAML(content)

  const adapter = config.adapters.find(a => a.name === platform)
  if (!adapter) {
    console.error(`❌ Adapter "${platform}" not found`)
    process.exit(1)
  }

  if (adapter.status !== 'open') {
    console.error(`❌ Adapter "${platform}" is not open (status: ${adapter.status})`)
    process.exit(1)
  }

  adapter.status = 'claimed'
  adapter.claimed_by = user
  adapter.claimed_at = new Date().toISOString()

  const newYaml = generateYAML(config)
  writeFileSync(BOUNTY_FILE, newYaml, 'utf-8')

  console.log(`✅ Bounty claimed: @${user} -> ${adapter.display_name} ($${adapter.bounty})`)
  console.log(`\nNext steps:`)
  console.log(`  1. Fork the repository`)
  console.log(`  2. Create a branch: adapter/${platform}`)
  console.log(`  3. Implement the adapter (see docs/CONTRIBUTING_ADAPTERS.md)`)
  console.log(`  4. Submit a PR with "feat: add ${platform} adapter"`)
}

function completeBounty(platform: string, prNumber?: string): void {
  const content = readFileSync(BOUNTY_FILE, 'utf-8')
  const config = parseYAML(content)

  const adapter = config.adapters.find(a => a.name === platform)
  if (!adapter) {
    console.error(`❌ Adapter "${platform}" not found`)
    process.exit(1)
  }

  if (!adapter.claimed_by) {
    console.error(`❌ Adapter "${platform}" has not been claimed`)
    process.exit(1)
  }

  adapter.status = 'completed'
  adapter.completed_by = adapter.claimed_by
  adapter.completed_at = new Date().toISOString()
  if (prNumber) {
    adapter.pr_number = parseInt(prNumber)
  }

  const newYaml = generateYAML(config)
  writeFileSync(BOUNTY_FILE, newYaml, 'utf-8')

  console.log(`✅ Bounty completed: ${adapter.display_name}`)
  console.log(`   Completed by: @${adapter.completed_by}`)
  console.log(`   Bounty: $${adapter.bounty}`)
  console.log(`\n🎉 Congratulations @${adapter.completed_by}! Your contribution has been recorded.`)
}

function showStats(): void {
  const content = readFileSync(BOUNTY_FILE, 'utf-8')
  const config = parseYAML(content)

  console.log('\n📊 Bounty Statistics\n')

  const totalBounty = config.adapters.reduce((sum, a) => sum + a.bounty, 0)
  const paidOut = config.adapters
    .filter(a => a.status === 'completed')
    .reduce((sum, a) => sum + a.bounty, 0)
  const available = totalBounty - paidOut

  console.log(`Total Bounty Pool: $${totalBounty}`)
  console.log(`Paid Out: $${paidOut}`)
  console.log(`Available: $${available}\n`)

  // Top contributors
  const contributorMap = new Map<string, number>()
  for (const adapter of config.adapters.filter(a => a.status === 'completed')) {
    const user = adapter.completed_by || 'unknown'
    contributorMap.set(user, (contributorMap.get(user) || 0) + adapter.bounty)
  }

  const sorted = Array.from(contributorMap.entries()).sort((a, b) => b[1] - a[1])

  if (sorted.length > 0) {
    console.log('🏆 Top Contributors:\n')
    for (const [user, amount] of sorted.slice(0, 5)) {
      console.log(`  @${user}: $${amount}`)
    }
    console.log()
  }

  // Status breakdown
  console.log('Status Breakdown:')
  console.log(`  Open: ${config.adapters.filter(a => a.status === 'open').length}`)
  console.log(`  Claimed: ${config.adapters.filter(a => a.status === 'claimed').length}`)
  console.log(`  In Progress: ${config.adapters.filter(a => a.status === 'in_progress').length}`)
  console.log(`  Completed: ${config.adapters.filter(a => a.status === 'completed').length}\n`)

  // Difficulty breakdown
  console.log('Difficulty Breakdown:')
  console.log(`  Easy: ${config.adapters.filter(a => a.difficulty === 'easy').length}`)
  console.log(`  Medium: ${config.adapters.filter(a => a.difficulty === 'medium').length}`)
  console.log(`  Hard: ${config.adapters.filter(a => a.difficulty === 'hard').length}\n`)
}

// Main CLI
const [, , command, ...args] = process.argv

switch (command) {
  case 'list':
    listBounties()
    break
  case 'claim':
    if (args.length < 2) {
      console.error('Usage: bounty.ts claim <platform> <username>')
      process.exit(1)
    }
    claimBounty(args[0], args[1])
    break
  case 'complete':
    if (args.length < 1) {
      console.error('Usage: bounty.ts complete <platform> [pr_number]')
      process.exit(1)
    }
    completeBounty(args[0], args[1])
    break
  case 'stats':
    showStats()
    break
  default:
    console.log(`
Idiomark Bounty Management Tool

Commands:
  list                    List all available bounties
  claim <platform> <user> Claim a bounty for development
  complete <platform> [pr] Mark a bounty as completed
  stats                   Show bounty statistics

Examples:
  pnpm tsx scripts/bounty.ts list
  pnpm tsx scripts/bounty.ts claim reddit @username
  pnpm tsx scripts/bounty.ts complete reddit 123
  pnpm tsx scripts/bounty.ts stats
    `)
    process.exit(1)
}
