/**
 * Idiomark Bounty Dashboard - Home
 *
 * Gamified bounty system for adapter contributions
 */

import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'

export default function BountiesPage() {
  // TODO: Load from API
  const stats = {
    activeBounties: 47,
    completedAdapters: 12,
    totalContributors: 28,
    bountyPool: 3500
  }

  const topContributors = [
    { github: 'contributor1', adapters: 5, earned: 400 },
    { github: 'contributor2', adapters: 3, earned: 250 },
    { github: 'contributor3', adapters: 2, earned: 150 }
  ]

  const recentActivity = [
    { type: 'claim', platform: 'reddit', user: '@user1', time: '2h ago' },
    { type: 'complete', platform: 'github', user: '@user2', time: '5h ago' },
    { type: 'claim', platform: 'discord', user: '@user3', time: '8h ago' }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-950/50 backdrop-blur">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                Idiomark Bounties
              </div>
              <Badge variant="outline" className="text-cyan-400 border-cyan-400/30">
                v1.0.0
              </Badge>
            </div>
            <nav className="flex gap-4">
              <Link href="/bounties/list" className="text-slate-400 hover:text-white transition">
                All Bounties
              </Link>
              <Link href="/bounties/leaderboard" className="text-slate-400 hover:text-white transition">
                Leaderboard
              </Link>
              <Link href="/bounties/mine" className="text-slate-400 hover:text-white transition">
                My Bounties
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-12">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 bg-clip-text text-transparent">
            Earn Money Building Adapters
          </h1>
          <p className="text-xl text-slate-400 max-w-2xl mx-auto">
            Help build the future of AI personality by creating adapters for your favorite platforms.
            Get paid for every accepted contribution.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <Card className="bg-slate-900/50 border-slate-800 p-6">
            <div className="text-3xl font-bold text-cyan-400">{stats.activeBounties}</div>
            <div className="text-slate-400 text-sm mt-1">Active Bounties</div>
          </Card>
          <Card className="bg-slate-900/50 border-slate-800 p-6">
            <div className="text-3xl font-bold text-green-400">{stats.completedAdapters}</div>
            <div className="text-slate-400 text-sm mt-1">Completed Adapters</div>
          </Card>
          <Card className="bg-slate-900/50 border-slate-800 p-6">
            <div className="text-3xl font-bold text-purple-400">{stats.totalContributors}</div>
            <div className="text-slate-400 text-sm mt-1">Contributors</div>
          </Card>
          <Card className="bg-slate-900/50 border-slate-800 p-6">
            <div className="text-3xl font-bold text-yellow-400">${stats.bountyPool}</div>
            <div className="text-slate-400 text-sm mt-1">Bounty Pool</div>
          </Card>
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Top Contributors */}
          <Card className="bg-slate-900/50 border-slate-800 p-6">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <span>🏆</span> Top Contributors This Month
            </h2>
            <div className="space-y-3">
              {topContributors.map((contributor, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">
                      {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}
                    </span>
                    <span className="font-medium">@{contributor.github}</span>
                  </div>
                  <div className="text-right">
                    <div className="text-green-400 font-medium">${contributor.earned}</div>
                    <div className="text-slate-500 text-sm">{contributor.adapters} adapters</div>
                  </div>
                </div>
              ))}
            </div>
            <Link href="/bounties/leaderboard" className="block mt-4 text-center text-cyan-400 hover:text-cyan-300">
              View Full Leaderboard →
            </Link>
          </Card>

          {/* Recent Activity */}
          <Card className="bg-slate-900/50 border-slate-800 p-6">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <span>⚡</span> Recent Activity
            </h2>
            <div className="space-y-3">
              {recentActivity.map((activity, i) => (
                <div key={i} className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-lg">
                  <Badge variant={
                    activity.type === 'claim' ? 'outline' : 'default'
                  } className={
                    activity.type === 'claim'
                      ? 'border-yellow-400/50 text-yellow-400'
                      : 'bg-green-500/20 text-green-400'
                  }>
                    {activity.type === 'claim' ? 'Claimed' : 'Completed'}
                  </Badge>
                  <div className="flex-1">
                    <div className="font-medium capitalize">{activity.platform}</div>
                    <div className="text-slate-500 text-sm">by {activity.user}</div>
                  </div>
                  <div className="text-slate-500 text-sm">{activity.time}</div>
                </div>
              ))}
            </div>
            <Link href="/bounties/list" className="block mt-4 text-center text-cyan-400 hover:text-cyan-300">
              Browse All Bounties →
            </Link>
          </Card>
        </div>

        {/* CTA Section */}
        <Card className="mt-12 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border-cyan-500/30 p-8 text-center">
          <h2 className="text-2xl font-bold mb-3">Ready to Start Earning?</h2>
          <p className="text-slate-400 mb-6">
            Browse available bounties and claim your first adapter today.
          </p>
          <div className="flex gap-4 justify-center">
            <Link
              href="/bounties/list"
              className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-lg font-medium hover:opacity-90 transition"
            >
              Browse Bounties
            </Link>
            <Link
              href="/docs/contributing"
              className="px-6 py-3 bg-slate-800 rounded-lg font-medium hover:bg-slate-700 transition"
            >
              Learn How
            </Link>
          </div>
        </Card>
      </div>
    </div>
  )
}
