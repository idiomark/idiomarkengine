'use client'

/**
 * Bounties Page
 *
 * Matches the "Digital Archaeology" aesthetic of the homepage.
 * Displays available bounties, stats, and filters.
 */

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { BountyCard } from '@/components/bounties/bounty-card'
import { getAllBounties, getBountyStats, getAllCategories, getAllTags, mockStats } from '@/lib/bounty-data'
import type { Bounty, BountyFilters } from '@/lib/bounty-types'
import { Search, Zap, Code2, X, ChevronRight, Bug } from 'lucide-react'
import { cn } from '@/lib/utils'

// GitHub icon SVG
function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
    </svg>
  )
}

export default function BountiesPage() {
  const [mounted, setMounted] = useState(false)
  const [filters, setFilters] = useState<BountyFilters>({})
  const [searchQuery, setSearchQuery] = useState('')
  const [bounties, setBounties] = useState<Bounty[]>([])
  const [stats, setStats] = useState(mockStats)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const timer = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(timer)
  }, [])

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
              <Zap className="w-3 h-3 text-primary" strokeWidth={1.5} />
              <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-primary">Bounty Program</span>
            </div>

            {/* Headline */}
            <h1
              className={cn(
                "text-4xl md:text-5xl lg:text-6xl font-display font-light text-foreground mb-6 leading-[1.05] tracking-tight transition-all duration-700 delay-100",
                mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              )}
            >
              Build. Ship.
              <br />
              <span className="text-primary italic">Earn.</span>
            </h1>

            {/* Subheadline */}
            <p
              className={cn(
                "text-base md:text-lg text-muted-foreground max-w-xl leading-relaxed mb-10 font-light transition-all duration-700 delay-200",
                mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              )}
            >
              Create adapters for your favorite platforms.
              Get rewarded with Idiomark Score.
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
              <StatCard value={stats.totalPointsPool.toLocaleString()} label="Total Pool" highlight />
              <StatCard value={stats.activeBounties.toString()} label="Active" />
              <StatCard value={stats.completedAdapters.toString()} label="Shipped" />
              <StatCard value={stats.totalContributors.toString()} label="Pioneers" />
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
                  placeholder="Search bounties..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-11 pr-4 py-2.5 bg-muted/20 border border-border/50 font-mono text-sm focus:outline-none focus:border-primary/50 transition-colors"
                />
              </div>

              {/* Filters */}
              <div className="flex flex-wrap gap-2">
                <select
                  value={filters.category || ''}
                  onChange={(e) => setFilters({ ...filters, category: e.target.value as any || undefined })}
                  className="px-3 py-2 bg-muted/20 border border-border/50 font-mono text-xs focus:outline-none focus:border-primary/50"
                  title="Filter by category"
                >
                  <option value="">All Categories</option>
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>

                <select
                  value={filters.priority || ''}
                  onChange={(e) => setFilters({ ...filters, priority: e.target.value as any || undefined })}
                  className="px-3 py-2 bg-muted/20 border border-border/50 font-mono text-xs focus:outline-none focus:border-primary/50"
                  title="Filter by priority"
                >
                  <option value="">All Priorities</option>
                  <option value="P0">P0 Critical</option>
                  <option value="P1">P1 High</option>
                  <option value="P2">P2 Normal</option>
                </select>

                <select
                  value={filters.difficulty || ''}
                  onChange={(e) => setFilters({ ...filters, difficulty: e.target.value as any || undefined })}
                  className="px-3 py-2 bg-muted/20 border border-border/50 font-mono text-xs focus:outline-none focus:border-primary/50"
                  title="Filter by difficulty"
                >
                  <option value="">All Difficulties</option>
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={() => { setFilters({}); setSearchQuery('') }}
                    className="px-3 py-2 bg-primary/10 text-primary border border-primary/30 font-mono text-xs hover:bg-primary/20 transition-colors flex items-center gap-1"
                  >
                    <X className="w-3 h-3" />
                    Clear
                  </button>
                )}
              </div>
            </div>

            {/* Results count */}
            <p className="mt-4 font-mono text-xs text-muted-foreground">
              {filteredBounties.length} bounties
            </p>
          </div>
        </section>

        {/* Bounties Grid */}
        <section
          className={cn(
            "transition-all duration-700 delay-500",
            mounted ? "opacity-100" : "opacity-0"
          )}
        >
          <div className="max-w-4xl mx-auto px-6 py-8">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-24">
                <div className="w-8 h-8 border border-primary border-t-transparent animate-spin" />
                <p className="font-mono text-xs text-muted-foreground mt-4">Loading...</p>
              </div>
            ) : filteredBounties.length === 0 ? (
              <div className="text-center py-16 bg-muted/20 border border-border/30">
                <Bug className="w-10 h-10 mx-auto text-muted-foreground mb-4" strokeWidth={1.5} />
                <p className="text-muted-foreground mb-4">No bounties found</p>
                <button
                  type="button"
                  onClick={() => { setFilters({}); setSearchQuery('') }}
                  className="px-4 py-2 bg-primary text-primary-foreground font-mono text-xs hover:bg-accent transition-colors"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {filteredBounties.slice(0, 12).map(bounty => (
                  <BountyCard key={bounty.id} bounty={bounty} />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Tags */}
        <section
          className={cn(
            "border-t border-border/50 transition-all duration-700 delay-600",
            mounted ? "opacity-100" : "opacity-0"
          )}
        >
          <div className="max-w-4xl mx-auto px-6 py-10">
            <h3 className="font-mono text-[10px] text-muted-foreground uppercase tracking-wider mb-4">Technologies</h3>
            <div className="flex flex-wrap gap-2">
              {tags.slice(0, 16).map((tag) => (
                <button
                  type="button"
                  key={tag}
                  onClick={() => setSearchQuery(tag)}
                  className="px-3 py-1.5 bg-muted/20 border border-border/30 font-mono text-xs hover:border-primary/30 hover:text-primary transition-colors"
                >
                  {tag}
                </button>
              ))}
            </div>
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
              href="https://github.com/idiomark/idiomarkengine"
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 border border-border/50 hover:border-primary/30 transition-colors group"
            >
              <div className="flex items-center gap-4">
                <div className="p-3 border border-primary/30">
                  <Code2 className="w-5 h-5 text-primary" strokeWidth={1.5} />
                </div>
                <div>
                  <h3 className="font-display text-base font-light">Start Contributing</h3>
                  <p className="text-sm text-muted-foreground">Join the community and build adapters</p>
                </div>
              </div>
              <div className="flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground font-mono text-xs uppercase tracking-wider hover:bg-accent transition-colors">
                <GitHubIcon className="w-4 h-4" />
                GitHub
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
