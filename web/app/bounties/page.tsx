'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { BountyCard } from '@/components/bounties/bounty-card'
import { StatsCard } from '@/components/bounties/stats-card'
import { ContributorBadge } from '@/components/bounties/contributor-badge'
import { ActivityFeed } from '@/components/bounties/activity-feed'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { getAllBounties, getBountyStats, getAllCategories, getAllTags, mockStats, mockActivity } from '@/lib/bounty-data'
import type { Bounty, BountyFilters } from '@/lib/bounty-types'
import { Search, Filter, Trophy, TrendingUp, Users, Zap, Code2, X, Loader2 } from 'lucide-react'

export default function BountiesPage() {
  const router = useRouter()
  const [filters, setFilters] = useState<BountyFilters>({})
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTab, setActiveTab] = useState<'all' | 'claimed' | 'completed'>('all')
  const [bounties, setBounties] = useState<Bounty[]>([])
  const [stats, setStats] = useState(mockStats)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      setLoading(true)
      const [loadedBounties, loadedStats] = await Promise.all([
        getAllBounties(),
        getBountyStats(),
      ])
      setBounties(loadedBounties)
      setStats(loadedStats)
      setLoading(false)
    }
    loadData()
  }, [])

  const filteredBounties = bounties.filter(bounty => {
    if (filters.category && bounty.category !== filters.category) return false
    if (filters.priority && bounty.priority !== filters.priority) return false
    if (filters.status && bounty.status !== filters.status) return false
    if (filters.difficulty && bounty.difficulty !== filters.difficulty) return false
    if (searchQuery && !bounty.displayName.toLowerCase().includes(searchQuery.toLowerCase())) return false
    return true
  })

  const categories = getAllCategories()
  const tags = getAllTags()

  const hasActiveFilters = Object.keys(filters).length > 0 || searchQuery.length > 0

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      {/* Marquee Banner */}
      <div className="overflow-hidden border-b-2 border-foreground bg-accent flex items-center">
        <div className="marquee whitespace-nowrap font-mono-display text-sm font-medium py-2">
          <span className="mx-8">★ BUILD ADAPTERS • EARN PCP SCORE</span>
          <span className="mx-8">★ OPEN SOURCE • COMMUNITY DRIVEN</span>
          <span className="mx-8">★ 30+ PLATFORMS • INFINITE POSSIBILITIES</span>
          <span className="mx-8">★ BUILD ADAPTERS • EARN PCP SCORE</span>
          <span className="mx-8">★ OPEN SOURCE • COMMUNITY DRIVEN</span>
          <span className="mx-8">★ 30+ PLATFORMS • INFINITE POSSIBILITIES</span>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 pt-32 pb-12">
        {/* Loading State */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-32">
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
            <p className="font-mono-display text-sm text-muted-foreground mt-4">
              LOADING_REGISTRY_DATA
            </p>
          </div>
        ) : (
          <>
        {/* Header */}
        <section className="mb-12 animate-entry">
          <div className="flex items-center gap-3 mb-4">
            <div className="lab-badge">
              <span>BOUNTY</span>
              <span className="w-2 h-2 bg-foreground animate-pulse"></span>
              <span>PROGRAM</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-accent animate-pulse"></div>
              <span className="font-mono-display text-xs uppercase tracking-wider text-muted-foreground">
                ACTIVE
              </span>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8 items-start">
            <div>
              <h1 className="font-display text-5xl md:text-7xl font-bold leading-[0.9] tracking-tight mb-4">
                Build.<br />
                <span className="text-accent px-2 bg-foreground">Ship.</span><br />
                Earn.
              </h1>
              <p className="font-display text-xl text-muted-foreground max-w-md leading-relaxed">
                Create adapters for your favorite platforms. Get rewarded with PCP Score.
                <span className="text-foreground font-semibold"> Join the pioneers.</span>
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="brutal-border bg-secondary p-6 sharp-shadow">
                <div className="font-mono-display text-xs uppercase tracking-widest text-muted-foreground mb-2">
                  [ TOTAL_POOL ]
                </div>
                <div className="font-display text-4xl font-bold">
                  {stats.totalPointsPool.toLocaleString()}
                </div>
                <div className="font-mono-display text-xs uppercase tracking-wider text-muted-foreground mt-1">
                  PCP SCORE
                </div>
              </div>
              <div className="brutal-border bg-secondary p-6 sharp-shadow">
                <div className="font-mono-display text-xs uppercase tracking-widest text-muted-foreground mb-2">
                  [ ACTIVE ]
                </div>
                <div className="font-display text-4xl font-bold text-accent">
                  {stats.activeBounties}
                </div>
                <div className="font-mono-display text-xs uppercase tracking-wider text-muted-foreground mt-1">
                  BOUNTIES
                </div>
              </div>
              <div className="brutal-border bg-secondary p-6 sharp-shadow">
                <div className="font-mono-display text-xs uppercase tracking-widest text-muted-foreground mb-2">
                  [ SHIPPED ]
                </div>
                <div className="font-display text-4xl font-bold">
                  {stats.completedAdapters}
                </div>
                <div className="font-mono-display text-xs uppercase tracking-wider text-muted-foreground mt-1">
                  ADAPTERS
                </div>
              </div>
              <div className="brutal-border bg-secondary p-6 sharp-shadow">
                <div className="font-mono-display text-xs uppercase tracking-widest text-muted-foreground mb-2">
                  [ PIONEERS ]
                </div>
                <div className="font-display text-4xl font-bold">
                  {stats.totalContributors}
                </div>
                <div className="font-mono-display text-xs uppercase tracking-wider text-muted-foreground mt-1">
                  JOINED
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Divider */}
        <div className="section-divider my-12"></div>

        {/* Search and Filters */}
        <section className="mb-8 animate-entry animate-entry-1">
          <div className="brutal-border-thick bg-card p-6">
            <div className="flex flex-col md:flex-row gap-6">
              {/* Search */}
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="SEARCH_BOUNTIES..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 brutal-border bg-secondary font-mono-display text-sm uppercase tracking-wider text-foreground placeholder:text-muted-foreground focus:outline-none focus:bg-foreground focus:text-background transition-colors"
                />
              </div>

              {/* Filters */}
              <div className="flex flex-wrap gap-3">
                <select
                  id="category-filter"
                  value={filters.category || ''}
                  onChange={(e) => setFilters({ ...filters, category: e.target.value as any || undefined })}
                  className="px-4 py-3 brutal-border bg-card font-mono-display text-sm uppercase tracking-wider text-foreground focus:outline-none focus:bg-foreground focus:text-background transition-colors cursor-pointer"
                  aria-label="Filter by category"
                  title="Filter bounties by category"
                >
                  <option value="">ALL_CATEGORIES</option>
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat.toUpperCase()}</option>
                  ))}
                </select>

                <select
                  id="priority-filter"
                  value={filters.priority || ''}
                  onChange={(e) => setFilters({ ...filters, priority: e.target.value as any || undefined })}
                  className="px-4 py-3 brutal-border bg-card font-mono-display text-sm uppercase tracking-wider text-foreground focus:outline-none focus:bg-foreground focus:text-background transition-colors cursor-pointer"
                  aria-label="Filter by priority"
                  title="Filter bounties by priority level"
                >
                  <option value="">ALL_PRIORITIES</option>
                  <option value="P0">P0_CRITICAL</option>
                  <option value="P1">P1_HIGH</option>
                  <option value="P2">P2_NORMAL</option>
                </select>

                <select
                  id="difficulty-filter"
                  value={filters.difficulty || ''}
                  onChange={(e) => setFilters({ ...filters, difficulty: e.target.value as any || undefined })}
                  className="px-4 py-3 brutal-border bg-card font-mono-display text-sm uppercase tracking-wider text-foreground focus:outline-none focus:bg-foreground focus:text-background transition-colors cursor-pointer"
                  aria-label="Filter by difficulty"
                  title="Filter by difficulty"
                >
                  <option value="">ALL_DIFFICULTIES</option>
                  <option value="easy">EASY</option>
                  <option value="medium">MEDIUM</option>
                  <option value="hard">HARD</option>
                </select>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={() => {
                      setFilters({})
                      setSearchQuery('')
                    }}
                    className="px-4 py-3 brutal-border bg-foreground text-background font-mono-display text-sm uppercase tracking-wider hover:bg-accent hover:text-foreground transition-colors flex items-center gap-2"
                  >
                    <X className="w-4 h-4" />
                    CLEAR
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Tabs */}
        <div className="flex gap-3 mb-8 animate-entry animate-entry-2">
          <button type="button"
            onClick={() => setActiveTab('all')}
            className={`px-6 py-3 font-mono-display text-sm uppercase tracking-wider brutal-border-thick transition-all hover-lift ${
              activeTab === 'all'
                ? 'bg-foreground text-background sharp-shadow'
                : 'bg-card text-foreground hover:bg-secondary'
            }`}
          >
            ALL ({filteredBounties.length})
          </button>
          <button type="button"
            onClick={() => setActiveTab('claimed')}
            className={`px-6 py-3 font-mono-display text-sm uppercase tracking-wider brutal-border-thick transition-all hover-lift ${
              activeTab === 'claimed'
                ? 'bg-foreground text-background sharp-shadow'
                : 'bg-card text-foreground hover:bg-secondary'
            }`}
          >
            CLAIMED
          </button>
          <button type="button"
            onClick={() => setActiveTab('completed')}
            className={`px-6 py-3 font-mono-display text-sm uppercase tracking-wider brutal-border-thick transition-all hover-lift ${
              activeTab === 'completed'
                ? 'bg-foreground text-background sharp-shadow'
                : 'bg-card text-foreground hover:bg-secondary'
            }`}
          >
            COMPLETED
          </button>
        </div>

        {/* Two Column Layout */}
        <div className="grid lg:grid-cols-3 gap-8 animate-entry animate-entry-3">
          {/* Bounties Grid */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-mono-display text-sm uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                [ AVAILABLE_BOUNTIES ]
              </h2>
              <span className="font-mono-display text-xs uppercase tracking-wider text-muted-foreground">
                {filteredBounties.length} RESULTS
              </span>
            </div>

            {filteredBounties.length === 0 ? (
              <div className="brutal-border-thick bg-secondary p-16 text-center">
                <p className="font-display text-2xl text-muted-foreground mb-6">NO_BOUNTIES_FOUND</p>
                <Button
                  onClick={() => {
                    setFilters({})
                    setSearchQuery('')
                  }}
                  className="bg-foreground text-background hover:bg-accent hover:text-foreground font-mono-display text-sm uppercase tracking-wider px-8 py-4 brutal-border-thick sharp-shadow-lg hover-lift"
                >
                  CLEAR_FILTERS
                </Button>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {filteredBounties.slice(0, 12).map(bounty => (
                  <BountyCard key={bounty.id} bounty={bounty} />
                ))}
              </div>
            )}
          </div>

          {/* Sidebar - Stats Summary */}
          <div className="space-y-8 animate-entry animate-entry-4">
            {/* Registry Stats */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-mono-display text-sm uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-accent" />
                  [ REGISTRY_STATS ]
                </h3>
                <span className="font-mono-display text-xs uppercase tracking-wider text-muted-foreground">
                  60_ADAPTERS_COMPLETED
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 text-center">
                <div>
                  <div className="font-mono-display text-xs uppercase tracking-widest text-muted-foreground mb-2">
                    TOTAL_POINTS_POOL
                  </div>
                  <div className="font-display text-3xl font-bold">
                    {stats.totalPointsPool.toLocaleString()}
                  </div>
                  <div className="font-mono-display text-xs uppercase tracking-wider text-muted-foreground mt-1">
                    PCP_SCORE
                  </div>
                </div>
                <div>
                  <div className="font-mono-display text-xs uppercase tracking-widest text-muted-foreground mb-2">
                    ACTIVE_BOUNTIES
                  </div>
                  <div className="font-display text-4xl font-bold text-accent">
                    {stats.activeBounties}
                  </div>
                  <div className="font-mono-display text-xs uppercase tracking-wider text-muted-foreground mt-1">
                    OPEN_NOW
                  </div>
                </div>
                <div>
                  <div className="font-mono-display text-xs uppercase tracking-widest text-muted-foreground mb-2">
                    SHIPPED_ADAPTERS
                  </div>
                  <div className="font-display text-4xl font-bold">
                    {stats.completedAdapters}
                  </div>
                  <div className="font-mono-display text-xs uppercase tracking-wider text-muted-foreground mt-1">
                    TOTAL_CONTRIBUTORS
                  </div>
                </div>
                <div>
                  <div className="font-mono-display text-xs uppercase tracking-widest text-muted-foreground mb-2">
                    ALL_BUILT_BY
                  </div>
                  <div className="font-display text-4xl font-bold">
                    @pcp-team
                  </div>
                  <div className="font-mono-display text-xs uppercase tracking-wider text-muted-foreground mt-1">
                    100%_COMPLETE
                  </div>
                </div>
              </div>
            </div>

            {/* Activity Feed */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-mono-display text-sm uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                  <Zap className="w-4 h-4 text-accent" />
                  [ ACTIVITY_FEED ]
                </h3>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-accent animate-pulse"></div>
                  <span className="font-mono-display text-xs uppercase tracking-wider text-muted-foreground">
                    LIVE
                  </span>
                </div>
              </div>

              <ActivityFeed activities={mockActivity.slice(0, 6)} />
            </div>
          </div>
        </div>

        {/* Popular Tags */}
        <section className="mt-16 animate-entry animate-entry-5">
          <div className="brutal-border bg-secondary p-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-mono-display text-sm uppercase tracking-widest text-muted-foreground">
                [ POPULAR_TECHNOLOGIES ]
              </h3>
              <span className="font-mono-display text-xs uppercase tracking-wider text-muted-foreground">
                CLICK_TO_FILTER
              </span>
            </div>
            <div className="flex flex-wrap gap-3">
              {tags.slice(0, 20).map((tag, i) => (
                <button type="button"
                  key={tag}
                  onClick={() => setSearchQuery(tag)}
                  className="font-mono-display text-xs uppercase tracking-wider px-3 py-2 brutal-border bg-card hover:bg-foreground hover:text-background transition-colors hover-lift"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="mt-16 border-t-2 border-foreground pt-16">
          <div className="grid-bg brutal-border-thick bg-secondary/50 p-12 md:p-16 text-center relative overflow-hidden">
            {/* Ambient Glow */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(201,168,108,0.08)_0%,transparent_70%)] pointer-events-none"></div>
            {/* Decorative corner */}
            <div className="absolute top-0 left-0 w-16 h-16 bg-accent border-b-2 border-r-2 border-foreground"></div>
            <div className="absolute bottom-0 right-0 w-16 h-16 bg-accent border-t-2 border-l-2 border-foreground"></div>

            <h2 className="font-display text-4xl md:text-6xl font-bold mb-6 relative z-10">
              Ready to Build?
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8 relative z-10">
              Join the pioneer program. Create adapters. Earn rewards.
              <span className="text-foreground font-semibold"> Shape the future of portable AI personality.</span>
            </p>
            <div className="flex flex-wrap justify-center gap-4 relative z-10">
              <Button
                onClick={() => router.push('/extract')}
                className="bg-foreground text-background hover:bg-accent hover:text-foreground font-mono-display text-sm uppercase tracking-wider px-10 py-6 brutal-border-thick sharp-shadow-lg hover-lift"
              >
                <span>START_BUILDING()</span>
              </Button>
              <a
                href="https://github.com/pcp-protocol/pcp-protocol"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center font-mono-display text-sm uppercase tracking-wider px-10 py-6 brutal-border-thick bg-transparent hover:bg-background hover-lift"
              >
                <span>VIEW_ON_GITHUB</span>
                <span className="ml-2">⭐</span>
              </a>
            </div>
          </div>
        </section>
          </>
        )}
      </main>

      <Footer />
    </div>
  )
}

function cn(...classes: (string | undefined | false | null | 0)[]) {
  return classes.filter(Boolean).join(' ');
}
