'use client'

import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { Trophy, Crown, Flame, Zap, Medal, Search, Filter } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { ContributorsResponse, Contributor } from '@/lib/contributor-types'
import { PioneerCard } from '@/components/pioneer'

export default function HallOfFamePage() {
  const [data, setData] = useState<ContributorsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'diamond' | 'gold' | 'silver' | 'bronze'>('all')
  const [sortBy, setSortBy] = useState<'score' | 'badges' | 'recent' | 'username'>('score')
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    fetchContributors()
  }, [filter, sortBy, searchQuery])

  async function fetchContributors() {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        sort: sortBy,
        tier: filter,
        ...(searchQuery && { search: searchQuery }),
      })
      const response = await fetch(`/api/contributors?${params}`)
      const result = await response.json()
      setData(result)
    } catch (error) {
      console.error('Failed to load contributors:', error)
    } finally {
      setLoading(false)
    }
  }

  const topContributors = data?.contributors.slice(0, 10) || []
  const totalScore = data?.contributors.reduce((sum, c) => sum + c.totalScore, 0) || 0
  const earlyAdopters = data?.contributors.filter(c => c.earlyAdopter).length || 0
  const polyglots = data?.contributors.filter(c => c.badges.length >= 5).length || 0

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 pt-32 pb-12">
        {/* Hero - Archival Record Style */}
        <section className="text-center mb-16 animate-entry">
          {/* Archive Badge */}
          <div className="inline-flex items-center gap-3 mb-8">
            <div className="archive-badge animate-seal">
              <span>HALL_OF_FAME</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-accent animate-pulse"></div>
              <span className="font-mono-display text-xs uppercase tracking-wider text-muted-foreground">
                ESTABLISHED_V1.0
              </span>
            </div>
          </div>

          {/* Main Heading - Archeological Display */}
          <h1 className="font-display text-5xl md:text-7xl lg:text-8xl font-light leading-[0.95] mb-6">
            The <span className="text-primary italic">Pioneer</span>
            <br />Registry
          </h1>

          <p className="font-display text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Build adapters. Earn badges. Claim your place in history.
            <span className="text-primary font-semibold"> When PCP becomes the standard, these pioneers were here first.</span>
          </p>
        </section>

        {/* Divider */}
        <div className="section-divider my-12"></div>

        {/* Search & Filter Bar */}
        <section className="mb-12 animate-entry animate-entry-1">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            {/* Search */}
            <div className="relative flex-1 max-w-md w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search pioneers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 brutal-border bg-card font-mono-display text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            {/* Filter Tiers */}
            <div className="flex items-center gap-2">
              <Filter className="w-5 h-5 text-muted-foreground" />
              <div className="flex gap-2">
                {(['all', 'diamond', 'gold', 'silver', 'bronze'] as const).map((tier) => (
                  <button
                    key={tier}
                    onClick={() => setFilter(tier)}
                    className={`px-4 py-2 brutal-border font-mono-display text-xs uppercase transition-all ${
                      filter === tier
                        ? 'bg-primary text-background'
                        : 'bg-card hover:bg-card/80'
                    }`}
                  >
                    {tier}
                  </button>
                ))}
              </div>
            </div>

            {/* Sort */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-4 py-3 brutal-border bg-card font-mono-display text-xs focus:outline-none"
            >
              <option value="score">Sort: Score</option>
              <option value="badges">Sort: Badges</option>
              <option value="recent">Sort: Recent</option>
              <option value="username">Sort: Name</option>
            </select>
          </div>
        </section>

        {/* Divider */}
        <div className="section-divider my-12"></div>

        {/* Stats - Museum Label Style */}
        <section className="mb-16 animate-entry animate-entry-2">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="brutal-border bg-secondary p-6 text-center sharp-shadow hover-lift">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary mx-auto mb-4">
                <Trophy className="w-6 h-6" />
              </div>
              <div className="font-display text-4xl font-bold text-primary mb-2">
                {data?.stats.totalContributors || data?.contributors.length || 0}
              </div>
              <div className="font-mono-display text-xs uppercase tracking-wider text-muted-foreground">
                PIONEERS
              </div>
            </div>

            <div className="brutal-border bg-secondary p-6 text-center sharp-shadow hover-lift">
              <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center text-accent mx-auto mb-4">
                <Flame className="w-6 h-6" />
              </div>
              <div className="font-display text-4xl font-bold text-accent mb-2">
                {earlyAdopters}
              </div>
              <div className="font-mono-display text-xs uppercase tracking-wider text-muted-foreground">
                EARLY_ADOPTERS
              </div>
            </div>

            <div className="brutal-border bg-secondary p-6 text-center sharp-shadow hover-lift">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary mx-auto mb-4">
                <Zap className="w-6 h-6" />
              </div>
              <div className="font-display text-4xl font-bold text-primary mb-2">
                {totalScore.toLocaleString()}
              </div>
              <div className="font-mono-display text-xs uppercase tracking-wider text-muted-foreground">
                TOTAL_PCP_SCORE
              </div>
            </div>

            <div className="brutal-border bg-secondary p-6 text-center sharp-shadow hover-lift">
              <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center text-accent mx-auto mb-4">
                <Medal className="w-6 h-6" />
              </div>
              <div className="font-display text-4xl font-bold text-accent mb-2">
                {polyglots}
              </div>
              <div className="font-mono-display text-xs uppercase tracking-wider text-muted-foreground">
                POLYGLOTS (5+)
              </div>
            </div>
          </div>
        </section>

        {/* Divider */}
        <div className="section-divider my-12"></div>

        {/* Top 3 Spotlight - The Trinity Display */}
        <section className="mb-16 animate-entry animate-entry-3">
          <div className="flex items-center justify-between mb-8">
            <h2 className="font-display text-2xl md:text-3xl font-light flex items-center gap-3">
              <Crown className="w-6 h-6 text-primary" />
              <span className="text-primary italic">The Trinity</span>
            </h2>
            <div className="font-catalog text-xs text-primary tracking-[0.2em]">
              TOP_CONTRIBUTORS
            </div>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="font-mono-display text-sm text-muted-foreground">LOADING_REGISTRY...</div>
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-6 md:gap-8">
              {topContributors.slice(0, 3).map((contributor, index) => (
                <div
                  key={contributor.id}
                  className={index === 0 ? 'md:-mt-6 md:scale-105' : ''}
                >
                  <PioneerCard contributor={contributor} showRank={true} />
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Divider */}
        <div className="section-divider my-12"></div>

        {/* Full Leaderboard - Archive Catalog */}
        <section className="mb-16 animate-entry animate-entry-4">
          <div className="flex items-center justify-between mb-8">
            <h2 className="font-display text-2xl md:text-3xl font-light flex items-center gap-3">
              <Trophy className="w-6 h-6 text-primary" />
              <span>Complete <span className="text-primary italic">Registry</span></span>
            </h2>
            <div className="font-catalog text-xs text-primary tracking-[0.2em]">
              ALL_RANKINGS
            </div>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="font-mono-display text-sm text-muted-foreground">LOADING_REGISTRY...</div>
            </div>
          ) : (
            <div className="brutal-border-thick bg-card/50 aged-paper archive-border-thick sharp-shadow-lg">
              {/* Header Row */}
              <div className="grid grid-cols-12 gap-4 px-6 py-4 border-b-2 border-primary/30 bg-primary/5">
                <div className="col-span-1 font-catalog text-xs text-primary">RANK</div>
                <div className="col-span-5 font-catalog text-xs text-primary">PIONEER</div>
                <div className="col-span-4 font-catalog text-xs text-primary">BADGES</div>
                <div className="col-span-2 font-catalog text-xs text-primary text-right">SCORE</div>
              </div>

              {/* Leaderboard Rows */}
              {data?.contributors.map((contributor) => (
                <div
                  key={contributor.id}
                  className={`grid grid-cols-12 gap-4 px-6 py-4 border-b border-border/50 items-center transition-colors ${
                    contributor.rank <= 3
                      ? 'bg-primary/5 hover:bg-primary/10'
                      : 'hover:bg-card/50'
                  }`}
                >
                  {/* Rank */}
                  <div className="col-span-1 flex items-center justify-center">
                    <div className={`w-10 h-10 flex items-center justify-center font-display text-lg font-bold archive-border ${
                      contributor.rank === 1
                        ? 'bg-primary text-background sharp-shadow'
                        : contributor.rank === 2
                        ? 'bg-secondary text-foreground'
                        : contributor.rank === 3
                        ? 'bg-secondary text-foreground'
                        : 'bg-card text-muted-foreground'
                    }`}>
                      {String(contributor.rank).padStart(2, '0')}
                    </div>
                  </div>

                  {/* Profile */}
                  <div className="col-span-5 flex items-center gap-3">
                    {contributor.avatar && (
                      <img
                        src={contributor.avatar}
                        alt={contributor.username}
                        className="w-10 h-10 rounded-full archive-border"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="font-display text-lg text-foreground truncate">{contributor.username}</p>
                      <div className="flex items-center gap-2">
                        <span className="font-mono-display text-xs text-muted-foreground">
                          {contributor.badgeCount} BADGES
                        </span>
                        {contributor.earlyAdopter && (
                          <span className="font-catalog text-xs bg-accent text-background px-1.5 py-0.5">
                            EARLY
                          </span>
                        )}
                        {contributor.achievements?.polyglot && (
                          <span className="font-catalog text-xs bg-primary/20 text-primary px-1.5 py-0.5">
                            POLYGLOT
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Badge Display */}
                  <div className="col-span-4 flex items-center gap-1.5">
                    {contributor.badges.slice(0, 5).map((badge) => (
                      <div
                        key={badge.id}
                        title={`${badge.title} (${badge.platformName})`}
                        className={`w-7 h-7 rounded archive-border transition-transform hover:scale-110 ${
                          badge.tier === 'diamond'
                            ? 'bg-gradient-to-br from-primary to-accent'
                            : badge.tier === 'gold'
                            ? 'bg-primary/80'
                            : badge.tier === 'silver'
                            ? 'bg-secondary/60'
                            : 'bg-secondary/40'
                        }`}
                      />
                    ))}
                    {contributor.badges.length > 5 && (
                      <span className="font-mono-display text-xs text-muted-foreground self-center">
                        +{contributor.badges.length - 5}
                      </span>
                    )}
                  </div>

                  {/* Score */}
                  <div className="col-span-2 text-right">
                    <p className="font-display text-xl font-bold text-primary">
                      {contributor.totalScore.toLocaleString()}
                    </p>
                    <p className="font-mono-display text-xs text-muted-foreground">POINTS</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Divider */}
        <div className="section-divider my-12"></div>

        {/* CTA - Join Registry */}
        <section className="mt-16 border-t-2 border-foreground pt-16">
          <div className="grid-bg brutal-border-thick bg-secondary/50 p-12 md:p-16 text-center relative overflow-hidden sharp-shadow-lg">
            {/* Ambient Glow */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(201,168,108,0.08)_0%,transparent_70%)] pointer-events-none"></div>
            {/* Decorative corners */}
            <div className="absolute top-0 left-0 w-16 h-16 border-t-2 border-l-2 border-primary"></div>
            <div className="absolute top-0 right-0 w-16 h-16 border-t-2 border-r-2 border-primary"></div>
            <div className="absolute bottom-0 left-0 w-16 h-16 border-b-2 border-l-2 border-primary"></div>
            <div className="absolute bottom-0 right-0 w-16 h-16 border-b-2 border-r-2 border-primary"></div>

            {/* Wax Seal decoration */}
            <div className="absolute top-8 right-8 w-20 h-20 wax-seal opacity-30"></div>

            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 lab-badge mb-6">
                <span>JOIN</span>
                <span className="w-1.5 h-1.5 bg-accent animate-pulse"></span>
                <span>REGISTRY</span>
              </div>

              <h2 className="font-display text-3xl md:text-5xl font-light mb-6">
                Build Your First <span className="text-primary italic">Adapter</span>
              </h2>

              <p className="text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
                Create an adapter. Get it merged to the registry. Earn your badge.
                <span className="text-foreground font-semibold"> Your work lives forever in the Pioneer Registry.</span>
              </p>

              <div className="flex flex-wrap justify-center gap-4">
                <a
                  href="/bounties"
                  className="group inline-flex items-center gap-2 bg-foreground text-background hover:bg-accent hover:text-foreground font-mono-display text-sm uppercase tracking-wider px-10 py-6 brutal-border-thick sharp-shadow-lg hover-lift transition-all"
                >
                  <span>VIEW_BOUNTIES()</span>
                  <Zap className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </a>
                <a
                  href="https://github.com/pcp-protocol/pcp-protocol"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2 bg-card hover:bg-foreground hover:text-background font-mono-display text-sm uppercase tracking-wider px-10 py-6 brutal-border-thick hover-lift transition-all"
                >
                  <span>START_BUILDING</span>
                  <span className="group-hover:scale-110 transition-transform">⭐</span>
                </a>
              </div>

              <p className="font-mono-display text-xs text-muted-foreground mt-8">
                Open source • Community driven • Permanent recognition
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
