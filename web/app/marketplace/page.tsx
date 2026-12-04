'use client'

/**
 * Marketplace Page — Signature System
 * Personality exchange with listings, stats, and tier system.
 */

import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { Eye, ArrowUpRight, Shield, Zap, Heart, Clock, Gavel } from 'lucide-react'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import {
  getMarketplaceStats,
  getTrendingPersonalities,
  getListings,
} from '@/lib/marketplace-data'
import type { PersonalityListing, Rarity, MarketplaceTier, MarketplaceStats } from '@/lib/marketplace-types'

const categories = ['All', 'Social', 'Dev', 'Finance', 'Design', 'Media', 'Gaming']

// Rarity = text treatment only (mono chips), no rainbow borders
const getRarityText = (rarity: Rarity) => {
  switch (rarity) {
    case 'mythic':
    case 'legendary':
      return 'text-sepia-deep dark:text-sepia border-sepia'
    case 'epic':
    case 'rare':
      return 'text-foreground border-muted-foreground/40'
    default:
      return 'text-muted-foreground border-border'
  }
}

function SectionKicker({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-mono text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground before:content-['—_'] before:text-sepia-deep dark:before:text-sepia">
      {children}
    </p>
  )
}

export default function MarketplacePage() {
  const [mounted, setMounted] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [sortBy, setSortBy] = useState<'trending' | 'price_high' | 'price_low' | 'recent'>('trending')
  const [filteredListings, setFilteredListings] = useState<PersonalityListing[]>([])
  const [stats, setStats] = useState<MarketplaceStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // User tier (would come from auth)
  const [userTier] = useState<MarketplaceTier>('gold')
  const [userScore] = useState(3000)

  useEffect(() => {
    const timer = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(timer)
  }, [])

  useEffect(() => {
    async function loadInitialData() {
      setIsLoading(true)
      try {
        const [statsData] = await Promise.all([getMarketplaceStats()])
        setStats(statsData)
      } catch (error) {
        console.error('Failed to load marketplace data:', error)
      } finally {
        setIsLoading(false)
      }
    }
    loadInitialData()
  }, [])

  useEffect(() => {
    async function fetchListings() {
      try {
        const listings = await getListings({
          category: selectedCategory === 'All' ? undefined : selectedCategory,
          sort: sortBy === 'trending' ? 'popular' :
                sortBy === 'price_high' ? 'price_desc' :
                sortBy === 'price_low' ? 'price_asc' : 'recent'
        })
        setFilteredListings(listings)
      } catch (error) {
        console.error('Failed to fetch listings:', error)
      }
    }
    fetchListings()
  }, [selectedCategory, sortBy])

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navigation />

      <main className="flex-1 pt-32 pb-24">
        <div className="mx-auto max-w-[1152px] px-6">
          {/* Hero */}
          <section
            className={cn(
              "mb-14 transition-all duration-700",
              mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            )}
          >
            <SectionKicker>Live market</SectionKicker>
            <h1 className="mt-3 font-display font-medium text-4xl md:text-5xl leading-[1.05] tracking-tight">
              Personality
              <br />
              <span className="text-sepia-deep dark:text-sepia">exchange.</span>
            </h1>
            <p className="mt-5 max-w-xl text-[15px] leading-[1.62] text-foreground/80">
              Discover unique digital personas. Bid on rare profiles.
              Trade personality as digital artifacts.
            </p>
          </section>

          {/* User Tier */}
          <section
            className={cn(
              "mb-14 transition-all duration-700 delay-300",
              mounted ? "opacity-100" : "opacity-0"
            )}
          >
            <SectionKicker>Your tier</SectionKicker>
            <div className="mt-4 border border-border">
              <div className="px-4 py-2.5 border-b border-border flex items-center justify-between">
                <span className="font-display text-lg font-medium text-sepia-deep dark:text-sepia uppercase">{userTier}</span>
                <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">Member tier</span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-border font-mono text-[11px]">
                <div className="p-4">
                  <span className="block text-[9px] uppercase tracking-[0.14em] text-muted-foreground">Score</span>
                  <div className="mt-1 text-foreground">{userScore.toLocaleString()} Idiomark</div>
                </div>
                <div className="p-4">
                  <span className="block text-[9px] uppercase tracking-[0.14em] text-muted-foreground">Max listings</span>
                  <div className="mt-1 text-foreground">{userTier === 'gold' ? '25' : '∞'}</div>
                </div>
                <div className="p-4">
                  <span className="block text-[9px] uppercase tracking-[0.14em] text-muted-foreground">Listing fee</span>
                  <div className="mt-1 text-foreground">{userTier === 'gold' ? '2%' : '0%'}</div>
                </div>
                <div className="p-4">
                  <span className="block text-[9px] uppercase tracking-[0.14em] text-muted-foreground">Max bid</span>
                  <div className="mt-1 text-foreground">{userTier === 'gold' ? '10,000' : '∞'}</div>
                </div>
              </div>
            </div>
          </section>

          {/* Stats */}
          <section
            className={cn(
              "mb-14 transition-all duration-700 delay-400",
              mounted ? "opacity-100" : "opacity-0"
            )}
          >
            <div className="flex flex-wrap items-center gap-x-10 gap-y-6 border-y border-border py-8">
              {[
                { value: stats?.totalVolume?.toString() || '0', label: 'Volume' },
                { value: stats?.activeAuctions?.toString() || '0', label: 'Auctions' },
                { value: stats?.totalProfiles?.toString() || '0', label: 'Listings' },
                { value: stats ? `${Math.round(stats.avgPrice * 100)}¢` : '0¢', label: 'Avg price' },
              ].map((s, i) => (
                <div key={s.label} className="flex items-center gap-10">
                  {i > 0 && <span className="w-1 h-1 rounded-full bg-sepia" aria-hidden />}
                  <div>
                    <div className="font-display text-3xl font-medium">{s.value}</div>
                    <div className="mt-1 font-mono text-[9px] uppercase tracking-[0.15em] text-muted-foreground">{s.label}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Filters */}
          <section
            className={cn(
              "mb-10 flex flex-col md:flex-row gap-4 items-center justify-between transition-all duration-700 delay-500",
              mounted ? "opacity-100" : "opacity-0"
            )}
          >
            <div className="flex flex-wrap gap-2">
              {categories.map(cat => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={cn(
                    "px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors border",
                    selectedCategory === cat
                      ? "bg-primary text-primary-foreground border-primary"
                      : "border-border text-muted-foreground hover:text-foreground hover:border-muted-foreground/50"
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-2 bg-transparent border border-border font-mono text-[11px] focus:outline-none focus:border-sepia"
              title="Sort by"
            >
              <option value="trending">Trending</option>
              <option value="price_high">Price: High</option>
              <option value="price_low">Price: Low</option>
              <option value="recent">Recent</option>
            </select>
          </section>

          {/* Listings */}
          <section
            className={cn(
              "mb-14 transition-all duration-700 delay-600",
              mounted ? "opacity-100" : "opacity-0"
            )}
          >
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-24">
                <div className="w-6 h-6 border-2 border-sepia border-t-transparent rounded-full animate-spin" />
                <p className="font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground mt-4">Loading</p>
              </div>
            ) : filteredListings.length === 0 ? (
              <div className="py-16 border-y border-border text-center">
                <p className="font-display text-xl text-muted-foreground">No listings</p>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                  Nothing in this category yet
                </p>
              </div>
            ) : (
              <div className="divide-y divide-border border-y border-border">
                {filteredListings.map((listing) => {
                  const rarityText = getRarityText(listing.rarity)
                  return (
                    <Link
                      key={listing.id}
                      href={`/marketplace/${listing.id}`}
                      className="group py-5 hover:bg-card transition-colors px-2 -mx-2 block"
                    >
                      <div className="flex items-start justify-between gap-6">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <h3 className="font-display text-lg font-medium group-hover:text-sepia-deep dark:group-hover:text-sepia transition-colors truncate">
                              {listing.personalityName}
                            </h3>
                            {listing.verified && (
                              <Shield className="w-3.5 h-3.5 text-success flex-none" strokeWidth={1.5} />
                            )}
                          </div>
                          <p className="mt-0.5 font-mono text-[10px] text-muted-foreground">
                            by @{listing.seller}
                          </p>

                          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5">
                            {listing.sources.slice(0, 3).map(source => (
                              <span key={source.platform} className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                                {source.platform}
                              </span>
                            ))}
                            {listing.sources.length > 3 && (
                              <span className="font-mono text-[10px] text-muted-foreground">+{listing.sources.length - 3}</span>
                            )}
                            <span className="text-muted-foreground/40">·</span>
                            <span className="font-mono text-[10px] text-muted-foreground inline-flex items-center gap-1">
                              <Eye className="w-3 h-3" /> {listing.views}
                            </span>
                            <span className="font-mono text-[10px] text-muted-foreground inline-flex items-center gap-1">
                              <Heart className="w-3 h-3" /> {listing.likes}
                            </span>
                            {listing.type === 'auction' && (
                              <span className="font-mono text-[10px] text-muted-foreground inline-flex items-center gap-1">
                                <Gavel className="w-3 h-3" /> {listing.bidCount}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="text-right flex-none">
                          <div className="font-display text-xl font-medium text-sepia-deep dark:text-sepia">
                            {listing.currentBid || listing.basePrice}
                          </div>
                          <div className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
                            {listing.type === 'auction' ? 'Current bid' : 'Buy now'} · Idiomark
                          </div>
                          <span className={cn("mt-2 inline-block px-2 py-0.5 border font-mono text-[9px] uppercase tracking-[0.12em]", rarityText)}>
                            {listing.rarity}
                          </span>
                          {listing.type === 'auction' && listing.expiresAt && (
                            <div className="mt-2 font-mono text-[10px] text-warning inline-flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {Math.max(0, Math.floor((listing.expiresAt.getTime() - Date.now()) / (1000 * 60 * 60)))}h left
                            </div>
                          )}
                        </div>

                        <ArrowUpRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity flex-none mt-1" strokeWidth={1.5} />
                      </div>
                    </Link>
                  )
                })}
              </div>
            )}
          </section>

          {/* CTA */}
          <section
            className={cn(
              "transition-all duration-700 delay-700",
              mounted ? "opacity-100" : "opacity-0"
            )}
          >
            <Link
              href="/bounties"
              className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 py-6 border-t border-border hover:bg-card transition-colors px-2 -mx-2 group"
            >
              <div className="flex items-center gap-4">
                <Zap className="w-4 h-4 text-sepia-deep dark:text-sepia" strokeWidth={1.5} />
                <div>
                  <h3 className="font-display text-lg font-medium">Build more. Trade more.</h3>
                  <p className="text-[13.5px] text-muted-foreground">Earn idiomark score to unlock higher marketplace tiers</p>
                </div>
              </div>
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground group-hover:text-foreground transition-colors inline-flex items-center gap-1.5">
                View bounties
                <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.5} />
              </span>
            </Link>

            {/* Tier requirements */}
            <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-px bg-border border border-border">
              {[
                ['250', 'Bronze', false],
                ['1,000', 'Silver', false],
                ['3,000', 'Gold', false],
                ['10,000', 'Diamond', true],
              ].map(([value, label, active]) => (
                <div key={label as string} className="bg-background p-4 text-center">
                  <p className={cn("font-display text-lg font-medium", active ? "text-sepia-deep dark:text-sepia" : "text-foreground")}>{value}</p>
                  <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground mt-0.5">{label}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  )
}
