/**
 * Idiomark Leaderboard
 *
 * Top contributors and rankings
 */

import Link from 'next/link'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export default function LeaderboardPage() {
  // TODO: Load from API
  const allTimeContributors = [
    { rank: 1, github: 'contributor1', avatar: '', adapters: 10, earned: 850, badge: 'champion', specializations: ['social', 'communication'] },
    { rank: 2, github: 'contributor2', avatar: '', adapters: 7, earned: 550, badge: 'gold', specializations: ['dev'] },
    { rank: 3, github: 'contributor3', avatar: '', adapters: 5, earned: 400, badge: 'gold', specializations: ['communication'] },
    { rank: 4, github: 'contributor4', avatar: '', adapters: 4, earned: 300, badge: 'silver', specializations: ['social'] },
    { rank: 5, github: 'contributor5', avatar: '', adapters: 3, earned: 250, badge: 'silver', specializations: ['dev', 'social'] },
    { rank: 6, github: 'contributor6', avatar: '', adapters: 2, earned: 150, badge: 'bronze', specializations: [] },
    { rank: 7, github: 'contributor7', avatar: '', adapters: 2, earned: 150, badge: 'bronze', specializations: [] },
    { rank: 8, github: 'contributor8', avatar: '', adapters: 1, earned: 100, badge: 'bronze', specializations: [] },
  ]

  const monthlyContributors = [
    { rank: 1, github: 'user_march_1', adapters: 4, earned: 300 },
    { rank: 2, github: 'user_march_2', adapters: 3, earned: 250 },
    { rank: 3, github: 'user_march_3', adapters: 2, earned: 150 },
  ]

  const getBadgeColor = (badge: string) => {
    switch (badge) {
      case 'champion': return 'text-yellow-400'
      case 'gold': return 'text-yellow-500'
      case 'silver': return 'text-slate-300'
      case 'bronze': return 'text-orange-400'
      default: return 'text-slate-500'
    }
  }

  const getBadgeEmoji = (badge: string) => {
    switch (badge) {
      case 'champion': return '🏆'
      case 'gold': return '🥇'
      case 'silver': return '🥈'
      case 'bronze': return '🥉'
      default: return '🎖️'
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-950/50 backdrop-blur">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/bounties" className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
              ← Idiomark Bounties
            </Link>
            <div className="flex gap-4">
              <Link href="/bounties/list" className="text-slate-400 hover:text-white transition">
                All Bounties
              </Link>
              <Link href="/bounties/mine" className="text-slate-400 hover:text-white transition">
                My Bounties
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-2">🏆 Leaderboard</h1>
        <p className="text-slate-400 mb-8">Top contributors earning bounties for building adapters</p>

        {/* Toggle */}
        <div className="flex gap-2 mb-8">
          <button className="px-4 py-2 bg-cyan-500 text-white rounded-lg">All Time</button>
          <button className="px-4 py-2 bg-slate-800 text-slate-400 rounded-lg hover:bg-slate-700">This Month</button>
        </div>

        {/* Top 3 Podium */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {/* 2nd Place */}
          <Card className="bg-slate-900/50 border-slate-700 p-6 mt-8">
            <div className="text-center">
              <div className="text-4xl mb-2">🥈</div>
              <div className="text-2xl font-bold">#{allTimeContributors[1].rank}</div>
              <div className="text-lg font-medium mt-2">@{allTimeContributors[1].github}</div>
              <div className="text-slate-400 text-sm mt-1">{allTimeContributors[1].adapters} adapters</div>
              <div className="text-green-400 font-bold mt-2">${allTimeContributors[1].earned}</div>
            </div>
          </Card>

          {/* 1st Place */}
          <Card className="bg-gradient-to-b from-yellow-500/20 to-slate-900/50 border-yellow-500/50 p-6">
            <div className="text-center">
              <div className="text-5xl mb-2">🏆</div>
              <div className="text-3xl font-bold text-yellow-400">#{allTimeContributors[0].rank}</div>
              <div className="text-xl font-medium mt-2">@{allTimeContributors[0].github}</div>
              <Badge className="bg-yellow-500/20 text-yellow-400 mt-2">Champion</Badge>
              <div className="text-slate-400 text-sm mt-2">{allTimeContributors[0].adapters} adapters</div>
              <div className="text-green-400 text-2xl font-bold mt-2">${allTimeContributors[0].earned}</div>
              <div className="text-slate-500 text-xs mt-2">
                {allTimeContributors[0].specializations.join(', ')}
              </div>
            </div>
          </Card>

          {/* 3rd Place */}
          <Card className="bg-slate-900/50 border-slate-700 p-6 mt-8">
            <div className="text-center">
              <div className="text-4xl mb-2">🥉</div>
              <div className="text-2xl font-bold">#{allTimeContributors[2].rank}</div>
              <div className="text-lg font-medium mt-2">@{allTimeContributors[2].github}</div>
              <div className="text-slate-400 text-sm mt-1">{allTimeContributors[2].adapters} adapters</div>
              <div className="text-green-400 font-bold mt-2">${allTimeContributors[2].earned}</div>
            </div>
          </Card>
        </div>

        {/* Full Leaderboard */}
        <Card className="bg-slate-900/50 border-slate-800">
          <div className="p-6">
            <h2 className="text-xl font-bold mb-4">All Contributors</h2>
            <div className="space-y-2">
              {allTimeContributors.map((contributor) => (
                <div
                  key={contributor.github}
                  className="flex items-center justify-between p-4 bg-slate-800/50 rounded-lg hover:bg-slate-800 transition"
                >
                  <div className="flex items-center gap-4">
                    <div className="text-2xl font-bold text-slate-500 w-8">
                      #{contributor.rank}
                    </div>
                    <div>
                      <span className="text-2xl mr-2">{getBadgeEmoji(contributor.badge)}</span>
                    </div>
                    <div>
                      <div className="font-medium">{'@' + contributor.github}</div>
                      {contributor.specializations.length > 0 && (
                        <div className="text-slate-500 text-xs">
                          {contributor.specializations.join(', ')}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-green-400 font-bold">${contributor.earned}</div>
                    <div className="text-slate-500 text-sm">{contributor.adapters} adapters</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* CTA */}
        <Card className="mt-8 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border-cyan-500/30 p-6 text-center">
          <h3 className="text-xl font-bold mb-2">Want to be on the leaderboard?</h3>
          <p className="text-slate-400 mb-4">
            Claim your first bounty and start earning today!
          </p>
          <Link href="/bounties/list">
            <button className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-lg font-medium hover:opacity-90 transition">
              Browse Bounties
            </button>
          </Link>
        </Card>
      </div>
    </div>
  )
}
