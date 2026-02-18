'use client'

/**
 * Hall of Fame Page
 *
 * Matches the "Digital Archaeology" aesthetic of the homepage.
 * Displays contributor leaderboard with search and filters.
 */

import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { Trophy, Crown, Zap, Search, ChevronRight } from 'lucide-react'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import type { ContributorsResponse } from '@/lib/contributor-types'

export default function HallOfFamePage() {
  const [mounted, setMounted] = useState(false)
  const [data, setData] = useState<ContributorsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'diamond' | 'gold' | 'silver' | 'bronze'>('all')
  const [sortBy, setSortBy] = useState<'score' | 'badges' | 'recent' | 'username'>('score')
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    const timer = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(timer)
  }, [])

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
    <div className="min-h-screen flex flex-col bg-background relative">
      {/* Grain texture overlay */}
      <div className="grain-overlay" />

      <Navigation />

      <main className="flex-1 pt-20 md:pt-24">
        {/* Hero Section */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 archive-grid opacity-20" />
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

          <div className="relative max-w-4xl mx-auto px-6 py-16 md:py-24">
            {/* Badge */}
            <div
              className={cn(
                "inline-flex items-center gap-2 px-3 py-1.5 bg-primary/5 border border-primary/20 mb-8 transition-all duration-700",
                mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              )}
            >
              <Trophy className="w-3 h-3 text-primary" strokeWidth={1.5} />
              <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-primary">Pioneer Registry</span>
            </div>

            {/* Headline */}
            <h1
              className={cn(
                "text-4xl md:text-5xl lg:text-6xl font-display font-light text-foreground mb-6 leading-[1.05] tracking-tight transition-all duration-700 delay-100",
                mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              )}
            >
              Hall of
              <br />
              <span className="text-primary italic">Fame</span>
            </h1>

            {/* Subheadline */}
            <p
              className={cn(
                "text-base md:text-lg text-muted-foreground max-w-xl leading-relaxed font-light transition-all duration-700 delay-200",
                mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              )}
            >
              Build adapters. Earn badges. Claim your place in history.
            </p>
          </div>
        </section>

        {/* Stats */}
        <section
          className={cn(
            "border-t border-border/50 transition-all duration-700 delay-300",
            mounted ? "opacity-100" : "opacity-0"
          )}
        >
          <div className="max-w-4xl mx-auto px-6 py-10">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
              <StatCard
                value={(data?.stats.totalContributors || data?.contributors.length || 0).toString()}
                label="Pioneers"
                highlight
              />
              <StatCard value={earlyAdopters.toString()} label="Early Adopters" />
              <StatCard value={totalScore.toLocaleString()} label="Total Score" />
              <StatCard value={polyglots.toString()} label="Polyglots" />
            </div>
          </div>
        </section>

        {/* Search & Filters */}
        <section
          className={cn(
            "border-t border-border/50 transition-all duration-700 delay-400",
            mounted ? "opacity-100" : "opacity-0"
          )}
        >
          <div className="max-w-4xl mx-auto px-6 py-8">
            <div className="flex flex-col md:flex-row gap-4">
              {/* Search */}
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" strokeWidth={1.5} />
                <input
                  type="text"
                  placeholder="Search pioneers..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-11 pr-4 py-2.5 bg-muted/20 border border-border/50 font-mono text-sm focus:outline-none focus:border-primary/50 transition-colors"
                />
              </div>

              {/* Filter Pills */}
              <div className="flex flex-wrap gap-2">
                {(['all', 'diamond', 'gold', 'silver', 'bronze'] as const).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setFilter(tier)}
                    className={cn(
                      "px-3 py-1.5 font-mono text-xs transition-all",
                      filter === tier
                        ? "bg-primary/10 border border-primary/30 text-primary"
                        : "bg-muted/20 border border-border/50 text-muted-foreground hover:border-primary/30"
                    )}
                  >
                    {tier.charAt(0).toUpperCase() + tier.slice(1)}
                  </button>
                ))}
              </div>

              {/* Sort */}
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="px-3 py-2 bg-muted/20 border border-border/50 font-mono text-xs focus:outline-none focus:border-primary/50"
                title="Sort by"
              >
                <option value="score">Score</option>
                <option value="badges">Badges</option>
                <option value="recent">Recent</option>
                <option value="username">Name</option>
              </select>
            </div>
          </div>
        </section>

        {/* Top 3 Spotlight */}
        <section
          className={cn(
            "border-t border-border/50 transition-all duration-700 delay-500",
            mounted ? "opacity-100" : "opacity-0"
          )}
        >
          <div className="max-w-4xl mx-auto px-6 py-10">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-6 h-6 border border-primary/40 flex items-center justify-center">
                <Crown className="w-3 h-3 text-primary" strokeWidth={1.5} />
              </div>
              <h2 className="font-display text-base font-light">Top Contributors</h2>
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <div className="w-8 h-8 border border-primary border-t-transparent animate-spin" />
                <p className="font-mono text-xs text-muted-foreground mt-4">Loading...</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-3 gap-4">
                {topContributors.slice(0, 3).map((contributor, index) => (
                  <div
                    key={contributor.id}
                    className={cn(
                      "p-5 border hover:border-primary/30 transition-colors",
                      index === 0 ? "border-primary/30 bg-primary/5" : "border-border/50 bg-muted/20"
                    )}
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 border border-primary/40 flex items-center justify-center text-primary font-display text-lg">
                        {contributor.rank}
                      </div>
                      {contributor.avatar && (
                        <img src={contributor.avatar} alt="" className="w-10 h-10 border border-border/50" />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{contributor.username}</p>
                        <p className="text-xs text-muted-foreground">{contributor.badgeCount} badges</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex gap-1">
                        {contributor.earlyAdopter && (
                          <span className="px-2 py-0.5 bg-primary/10 text-primary text-[10px] font-mono">Early</span>
                        )}
                      </div>
                      <span className="font-display text-xl text-primary">{contributor.totalScore.toLocaleString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Full Leaderboard */}
        <section
          className={cn(
            "border-t border-border/50 transition-all duration-700 delay-600",
            mounted ? "opacity-100" : "opacity-0"
          )}
        >
          <div className="max-w-4xl mx-auto px-6 py-10">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 border border-primary/40 flex items-center justify-center">
                  <Trophy className="w-3 h-3 text-primary" strokeWidth={1.5} />
                </div>
                <h2 className="font-display text-base font-light">All Pioneers</h2>
              </div>
              <span className="font-mono text-xs text-muted-foreground">
                {data?.contributors.length || 0} total
              </span>
            </div>

            {loading ? null : (
              <div className="border border-border/50">
                {data?.contributors.map((contributor) => (
                  <div
                    key={contributor.id}
                    className="flex items-center gap-4 p-4 border-b border-border/50 last:border-0 hover:bg-muted/20 transition-colors"
                  >
                    <div className="w-8 text-center font-mono text-sm text-muted-foreground">
                      {String(contributor.rank).padStart(2, '0')}
                    </div>
                    {contributor.avatar && (
                      <img src={contributor.avatar} alt="" className="w-9 h-9 border border-border/50" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{contributor.username}</p>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">{contributor.badgeCount} badges</span>
                        {contributor.earlyAdopter && (
                          <span className="text-[10px] bg-primary/10 text-primary px-1.5 py-0.5 font-mono">Early</span>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-display text-lg text-primary">{contributor.totalScore.toLocaleString()}</p>
                      <p className="text-[10px] font-mono text-muted-foreground">points</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* CTA */}
        <section
          className={cn(
            "border-t border-border/50 transition-all duration-700 delay-700",
            mounted ? "opacity-100" : "opacity-0"
          )}
        >
          <div className="max-w-4xl mx-auto px-6 py-10">
            <Link
              href="/bounties"
              className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 border border-border/50 hover:border-primary/30 transition-colors group"
            >
              <div className="flex items-center gap-4">
                <div className="p-3 border border-primary/30">
                  <Zap className="w-5 h-5 text-primary" strokeWidth={1.5} />
                </div>
                <div>
                  <h3 className="font-display text-base font-light">Start Building</h3>
                  <p className="text-sm text-muted-foreground">Create adapters and earn your place in the registry</p>
                </div>
              </div>
              <div className="flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground font-mono text-xs uppercase tracking-wider hover:bg-accent transition-colors">
                View Bounties
                <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
              </div>
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}

// Component: Stat Card
function StatCard({ value, label, highlight }: { value: string; label: string; highlight?: boolean }) {
  return (
    <div className={cn("text-center p-4", highlight && "bg-primary/5 border border-primary/20")}>
      <p className={cn("font-display text-2xl md:text-3xl font-light mb-1", highlight ? "text-primary" : "text-foreground")}>{value}</p>
      <p className="font-mono text-[10px] text-muted-foreground uppercase tracking-wider">{label}</p>
    </div>
  )
}
