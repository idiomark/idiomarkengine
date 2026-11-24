import { NextResponse } from 'next/server'
import { getRecentActivity } from '@/lib/contributor-data'

export const dynamic = 'force-dynamic'

// ============================================================================
// GET /api/dev/activity - Get recent activity feed for dev hub
// ============================================================================

interface ActivityFeedItem {
  id: string
  type: 'bounty_claimed' | 'idiomark_created' | 'pep_proposed' | 'hall_of_fame' | 'forum_post'
  user: string
  title: string
  points: number
  time: string
}

// Fallback mock data
const mockActivity: ActivityFeedItem[] = [
  { id: '1', type: 'bounty_claimed', user: 'devuser', title: 'Completed bounty #42 - Discord Adapter', points: 50, time: '5 min ago' },
  { id: '2', type: 'idiomark_created', user: 'alice', title: 'Created a .idiomark profile from Twitter', points: 10, time: '12 min ago' },
  { id: '3', type: 'pep_proposed', user: 'bob', title: 'PEP-007: "Binary Format V2" proposed', points: 25, time: '1 hr ago' },
  { id: '4', type: 'hall_of_fame', user: 'charlie', title: 'Added to Hall of Fame', points: 100, time: '2 hrs ago' },
  { id: '5', type: 'forum_post', user: 'diana', title: '"Best practices for gaming profiles?"', points: 5, time: '3 hrs ago' },
]

export async function GET() {
  try {
    // Try to get real activity from the contributor system
    const realActivity = getRecentActivity(10)

    if (realActivity && realActivity.length > 0) {
      // Transform to the expected format
      const activity: ActivityFeedItem[] = realActivity.map(item => ({
        id: item.id,
        type: mapActivityType(item.type),
        user: item.actor,
        title: item.description,
        points: item.badge?.points || 0,
        time: formatTimeAgo(item.timestamp),
      }))

      return NextResponse.json(activity)
    }

    // Fall back to mock data
    return NextResponse.json(mockActivity)
  } catch (error) {
    console.error('Error fetching activity feed:', error)
    return NextResponse.json(mockActivity)
  }
}

// ============================================================================
// Helper Functions
// ============================================================================

function mapActivityType(type: string): ActivityFeedItem['type'] {
  switch (type) {
    case 'badge_earned':
      return 'bounty_claimed'
    case 'adapter_submitted':
      return 'idiomark_created'
    case 'quality_rating':
      return 'pep_proposed'
    default:
      return 'forum_post'
  }
}

function formatTimeAgo(date: Date): string {
  const now = new Date()
  const diffMs = now.getTime() - new Date(date).getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMins / 60)
  const diffDays = Math.floor(diffHours / 24)

  if (diffMins < 1) return 'just now'
  if (diffMins < 60) return `${diffMins} min ago`
  if (diffHours < 24) return `${diffHours} hr${diffHours > 1 ? 's' : ''} ago`
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`

  return new Date(date).toLocaleDateString()
}
