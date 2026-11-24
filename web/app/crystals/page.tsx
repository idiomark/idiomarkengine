/**
 * Crystals Dashboard Page
 *
 * Server component that fetches initial data server-side and renders the client dashboard.
 * Shows mock data when the API is unavailable for development.
 */

import { CrystalsDashboard } from '@/components/crystals/crystals-dashboard'

// Mock data for development when API is unavailable
const mockBalance = {
  sparkle: 12547n,
  crystal: 847n,
  prism: 12n,
  orb: 3n,
  star: 0n,
}

const mockStreak = {
  currentStreak: 14,
  longestStreak: 14,
  totalCheckins: 14,
  lastCheckinAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
  streakFreezeAvailable: true,
}

const mockEvents = [
  {
    id: '1',
    type: 'idiomark.created',
    crystalType: 'crystal' as const,
    amount: 50n,
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
    metadata: {},
  },
  {
    id: '2',
    type: 'user.daily_checkin',
    crystalType: 'sparkle' as const,
    amount: 10n,
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
    metadata: {},
  },
  {
    id: '3',
    type: 'git.commit',
    crystalType: 'sparkle' as const,
    amount: 15n,
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
    metadata: {},
  },
]

const mockNextReward = {
  type: 'prism' as const,
  amount: 1n,
  daysAway: 7,
}

export default async function CrystalsPage() {
  // For now, show mock data so the UI can be reviewed
  // TODO: Integrate with real API once backend is running
  return (
    <CrystalsDashboard
      initialBalance={mockBalance}
      initialStreak={mockStreak}
      initialEvents={mockEvents}
      hasMoreEvents={false}
      nextReward={mockNextReward}
    />
  )
}
