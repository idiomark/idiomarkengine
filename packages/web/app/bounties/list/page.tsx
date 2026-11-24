/**
 * Idiomark Bounty List
 *
 * Browse all available bounties with filtering
 */

'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

export default function BountiesListPage() {
  const [filter, setFilter] = useState<'all' | 'open' | 'claimed'>('all')
  const [category, setCategory] = useState<'all' | 'social' | 'dev' | 'communication'>('all')

  // TODO: Load from API
  const bounties = [
    {
      platform: 'reddit',
      category: 'social',
      priority: 'P0',
      amount: 100,
      status: 'open',
      difficulty: 'medium',
      estimatedHours: 8,
      description: 'Reddit API adapter for fetching posts, comments, and karma',
      authMethod: 'OAuth 2.0',
      apiDocs: 'https://www.reddit.com/dev/api/'
    },
    {
      platform: 'discord',
      category: 'communication',
      priority: 'P0',
      amount: 100,
      status: 'claimed',
      difficulty: 'medium',
      estimatedHours: 10,
      description: 'Discord API adapter for messages and server activity',
      authMethod: 'Bot Token',
      apiDocs: 'https://discord.com/developers/docs/intro',
      claimedBy: '@user1'
    },
    {
      platform: 'youtube',
      category: 'social',
      priority: 'P0',
      amount: 100,
      status: 'open',
      difficulty: 'hard',
      estimatedHours: 12,
      description: 'YouTube API adapter for comments and channel data',
      authMethod: 'API Key',
      apiDocs: 'https://developers.google.com/youtube/v3'
    },
    {
      platform: 'linkedin',
      category: 'social',
      priority: 'P1',
      amount: 50,
      status: 'open',
      difficulty: 'hard',
      estimatedHours: 15,
      description: 'LinkedIn API adapter for professional posts and activity',
      authMethod: 'OAuth 2.0',
      apiDocs: 'https://learn.microsoft.com/en-us/linkedin/'
    },
    {
      platform: 'medium',
      category: 'social',
      priority: 'P1',
      amount: 50,
      status: 'open',
      difficulty: 'easy',
      estimatedHours: 4,
      description: 'Medium API adapter for blog posts and claps',
      authMethod: 'API Key',
      apiDocs: 'https://github.com/Medium/medium-api-docs'
    },
    {
      platform: 'stackoverflow',
      category: 'dev',
      priority: 'P0',
      amount: 75,
      status: 'open',
      difficulty: 'medium',
      estimatedHours: 6,
      description: 'Stack Overflow API adapter for answers and activity',
      authMethod: 'API Key',
      apiDocs: 'https://api.stackexchange.com/'
    }
  ]

  const filteredBounties = bounties.filter(b => {
    if (filter !== 'all' && b.status !== filter) return false
    if (category !== 'all' && b.category !== category) return false
    return true
  })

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
              <Link href="/bounties/leaderboard" className="text-slate-400 hover:text-white transition">
                Leaderboard
              </Link>
              <Link href="/bounties/mine" className="text-slate-400 hover:text-white transition">
                My Bounties
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">Browse Bounties</h1>

        {/* Filters */}
        <div className="flex flex-wrap gap-4 mb-8">
          <div className="flex gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-lg transition ${
                filter === 'all'
                  ? 'bg-cyan-500 text-white'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setFilter('open')}
              className={`px-4 py-2 rounded-lg transition ${
                filter === 'open'
                  ? 'bg-cyan-500 text-white'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              }`}
            >
              Open
            </button>
            <button
              onClick={() => setFilter('claimed')}
              className={`px-4 py-2 rounded-lg transition ${
                filter === 'claimed'
                  ? 'bg-cyan-500 text-white'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              }`}
            >
              Claimed
            </button>
          </div>
          <div className="flex gap-2 ml-auto">
            <button
              onClick={() => setCategory('all')}
              className={`px-4 py-2 rounded-lg transition ${
                category === 'all'
                  ? 'bg-purple-500 text-white'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              }`}
            >
              All Categories
            </button>
            <button
              onClick={() => setCategory('social')}
              className={`px-4 py-2 rounded-lg transition ${
                category === 'social'
                  ? 'bg-purple-500 text-white'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              }`}
            >
              Social
            </button>
            <button
              onClick={() => setCategory('dev')}
              className={`px-4 py-2 rounded-lg transition ${
                category === 'dev'
                  ? 'bg-purple-500 text-white'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              }`}
            >
              Dev
            </button>
            <button
              onClick={() => setCategory('communication')}
              className={`px-4 py-2 rounded-lg transition ${
                category === 'communication'
                  ? 'bg-purple-500 text-white'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              }`}
            >
              Communication
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="text-slate-400 mb-6">
          Showing {filteredBounties.length} of {bounties.length} bounties
        </div>

        {/* Bounty Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBounties.map((bounty) => (
            <Card key={bounty.platform} className="bg-slate-900/50 border-slate-800 overflow-hidden hover:border-slate-700 transition">
              <div className="p-6">
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-bold capitalize">{bounty.platform}</h3>
                    <Badge variant="outline" className="text-xs mt-1 border-slate-700 text-slate-400">
                      {bounty.category}
                    </Badge>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-green-400">${bounty.amount}</div>
                    <Badge
                      variant={bounty.priority === 'P0' ? 'default' : 'outline'}
                      className={bounty.priority === 'P0' ? 'bg-red-500/20 text-red-400' : 'border-yellow-500/50 text-yellow-500'}
                    >
                      {bounty.priority}
                    </Badge>
                  </div>
                </div>

                {/* Status */}
                <div className="mb-4">
                  {bounty.status === 'open' ? (
                    <Badge className="bg-green-500/20 text-green-400">Open</Badge>
                  ) : (
                    <Badge variant="outline" className="border-yellow-500/50 text-yellow-500">
                      Claimed by {bounty.claimedBy}
                    </Badge>
                  )}
                </div>

                {/* Description */}
                <p className="text-slate-400 text-sm mb-4 line-clamp-2">
                  {bounty.description}
                </p>

                {/* Meta */}
                <div className="flex items-center gap-4 text-sm text-slate-500 mb-4">
                  <span>📊 {bounty.difficulty}</span>
                  <span>⏱️ {bounty.estimatedHours}h</span>
                  <span>🔑 {bounty.authMethod}</span>
                </div>

                {/* Actions */}
                <Link href={`/bounties/${bounty.platform}`}>
                  <Button
                    className="w-full"
                    variant={bounty.status === 'open' ? 'default' : 'outline'}
                    disabled={bounty.status !== 'open'}
                  >
                    {bounty.status === 'open' ? 'Claim Bounty' : 'View Details'}
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
