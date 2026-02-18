import { NextResponse } from 'next/server'
import { getContributors } from '@/lib/contributor-data'

export const dynamic = 'force-dynamic'

// ============================================================================
// GET /api/dev/spotlight - Get contributor spotlight for dev hub
// ============================================================================

interface SpotlightData {
  username: string
  displayName?: string
  avatar?: string
  bountiesCompleted: number
  adaptersBuilt: number
  quote: string
  rank: number
  score: number
}

// Fallback mock data
const mockSpotlight: SpotlightData = {
  username: 'tophacker',
  bountiesCompleted: 23,
  adaptersBuilt: 5,
  quote: 'Building the future of identity, one adapter at a time.',
  rank: 1,
  score: 5000,
}

// Inspirational quotes for contributors without quotes
const defaultQuotes = [
  'Building the future of identity, one adapter at a time.',
  'Open source is not just code, it is community.',
  'Every profile tells a story.',
  'Standardizing personality for the AI age.',
  'Privacy-first, community-driven.',
  'Decentralizing identity, one commit at a time.',
]

export async function GET() {
  try {
    // Try to get real contributor data
    const contributorsData = await getContributors({ sort: 'score', limit: 10 })

    if (contributorsData.contributors && contributorsData.contributors.length > 0) {
      // Get the top contributor for spotlight
      // Could also pick randomly from top 5 for variety
      const topContributors = contributorsData.contributors.slice(0, 5)
      const randomIndex = Math.floor(Math.random() * Math.min(topContributors.length, 3))
      const featured = topContributors[randomIndex]

      const spotlight: SpotlightData = {
        username: featured.username,
        displayName: featured.displayName,
        avatar: featured.avatar,
        bountiesCompleted: featured.badgeCount, // Use badge count as bounties
        adaptersBuilt: featured.badges.filter(b => b.adapterVerified).length,
        quote: defaultQuotes[randomIndex % defaultQuotes.length],
        rank: featured.rank,
        score: featured.totalScore,
      }

      return NextResponse.json(spotlight)
    }

    // Fall back to mock data
    return NextResponse.json(mockSpotlight)
  } catch (error) {
    console.error('Error fetching spotlight:', error)
    return NextResponse.json(mockSpotlight)
  }
}
