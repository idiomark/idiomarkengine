'use client'

/**
 * Marketplace Page
 *
 * Matches the "Digital Archaeology" aesthetic of the homepage.
 * Personality exchange with listings, stats, and tier system.
 */

import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { Gavel, ShoppingCart, Award, Eye, ArrowUpRight, Crown, Shield, Star, Zap, Heart, Clock } from 'lucide-react'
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

const getRarityStyles = (rarity: Rarity) => {
  switch (rarity) {
    case 'mythic':
      return { border: 'border-pink-500/50', bg: 'bg-pink-500/10', text: 'text-pink-400' }
    case 'legendary':
      return { border: 'border-accent/50', bg: 'bg-accent/10', text: 'text-accent' }
    case 'epic':
      return { border: 'border-purple-500/50', bg: 'bg-purple-500/10', text: 'text-purple-400' }
    case 'rare':
      return { border: 'border-blue-500/50', bg: 'bg-blue-500/10', text: 'text-blue-400' }
    default:
      return { border: 'border-border/50', bg: 'bg-muted/20', text: 'text-muted-foreground' }
  }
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
              <div className="w-2 h-2 bg-primary animate-pulse" />
              <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-primary">Live Market</span>
            </div>

            {/* Headline */}
            <h1
              className={cn(
                "text-4xl md:text-5xl lg:text-6xl font-display font-light text-foreground mb-6 leading-[1.05] tracking-tight transition-all duration-700 delay-100",
                mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              )}
            >
              Personality
              <br />
              <span className="text-primary italic">Exchange</span>
            </h1>

            {/* Subheadline */}
            <p
              className={cn(
                "text-base md:text-lg text-muted-foreground max-w-xl leading-relaxed font-light transition-all duration-700 delay-200",
                mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              )}
            >
              Discover unique digital personas. Bid on rare profiles.
              Trade personality as digital artifacts.
            </p>
          </div>
        </section>

        {/* User Tier Display */}
        <section
          className={cn(
            "border-t border-border/50 transition-all duration-700 delay-300",
            mounted ? "opacity-100" : "opacity-0"
          )}
        >
          <div className="max-w-4xl mx-auto px-6 py-8">
            <div className="p-5 border border-border/50 bg-muted/20">
              <div className="flex items-center justify-between mb-4">
                <span className="font-mono text-[10px] text-muted-foreground uppercase tracking-wider">Your Tier</span>
                <Star className="w-4 h-4 text-primary" strokeWidth={1.5} />
              </div>
              <div className="font-display text-2xl text-primary uppercase mb-4">{userTier}</div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 font-mono text-xs">
                <div>
                  <span className="text-muted-foreground">Score</span>
                  <div className="text-foreground">{userScore.toLocaleString()} Idiomark</div>
                </div>
                <div>
                  <span className="text-muted-foreground">Max Listings</span>
                  <div className="text-accent">{userTier === 'gold' ? '25' : '∞'}</div>
                </div>
                <div>
                  <span className="text-muted-foreground">Listing Fee</span>
                  <div className="text-accent">{userTier === 'gold' ? '2%' : '0%'}</div>
                </div>
                <div>
                  <span className="text-muted-foreground">Max Bid</span>
                  <div className="text-accent">{userTier === 'gold' ? '10,000' : '∞'}</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section
          className={cn(
            "border-t border-border/50 transition-all duration-700 delay-400",
            mounted ? "opacity-100" : "opacity-0"
          )}
        >
          <div className="max-w-4xl mx-auto px-6 py-10">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
              <StatCard
                icon={<Gavel className="w-4 h-4" strokeWidth={1.5} />}
                value={stats?.totalVolume?.toString() || '0'}
                label="Volume"
                highlight
              />
              <StatCard
                icon={<ShoppingCart className="w-4 h-4" strokeWidth={1.5} />}
                value={stats?.activeAuctions?.toString() || '0'}
                label="Auctions"
              />
              <StatCard
                icon={<Award className="w-4 h-4" strokeWidth={1.5} />}
                value={stats?.totalProfiles?.toString() || '0'}
                label="Listings"
              />
              <StatCard
                icon={<Eye className="w-4 h-4" strokeWidth={1.5} />}
                value={stats ? `${Math.round(stats.avgPrice * 100)}¢` : '0¢'}
                label="Avg Price"
              />
            </div>
          </div>
        </section>

        {/* Filters */}
        <section
          className={cn(
            "border-t border-border/50 transition-all duration-700 delay-500",
            mounted ? "opacity-100" : "opacity-0"
          )}
        >
          <div className="max-w-4xl mx-auto px-6 py-8">
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
              {/* Category Filters */}
              <div className="flex flex-wrap gap-2">
                {categories.map(cat => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={cn(
                      "px-3 py-1.5 font-mono text-xs transition-all",
                      selectedCategory === cat
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted/20 border border-border/50 text-muted-foreground hover:border-primary/30"
                    )}
                  >
                    {cat}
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
                <option value="trending">Trending</option>
                <option value="price_high">Price: High</option>
                <option value="price_low">Price: Low</option>
                <option value="recent">Recent</option>
              </select>
            </div>
          </div>
        </section>

        {/* Listings Grid */}
        <section
          className={cn(
            "transition-all duration-700 delay-600",
            mounted ? "opacity-100" : "opacity-0"
          )}
        >
          <div className="max-w-4xl mx-auto px-6 py-8">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-24">
                <div className="w-8 h-8 border border-primary border-t-transparent animate-spin" />
                <p className="font-mono text-xs text-muted-foreground mt-4">Loading...</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredListings.map((listing) => {
                  const rarityStyles = getRarityStyles(listing.rarity)
                  return (
                    <Link
                      key={listing.id}
                      href={`/marketplace/${listing.id}`}
                      className="group"
                    >
                      <div className={cn(
                        "border hover:border-primary/30 transition-colors",
                        listing.rarity === 'legendary' || listing.rarity === 'mythic'
                          ? "border-accent/30 bg-accent/5"
                          : "border-border/50 bg-muted/20"
                      )}>
                        {/* Rarity bar */}
                        <div className={cn("h-1", rarityStyles.bg)} />

                        {/* Verified badge */}
                        {listing.verified && (
                          <div className="absolute top-3 right-3 z-10 flex items-center gap-1 bg-primary text-primary-foreground px-2 py-1">
                            <Shield className="w-3 h-3" />
                            <span className="font-mono text-[10px]">Verified</span>
                          </div>
                        )}

                        <div className="p-5">
                          {/* Header */}
                          <h3 className="font-display text-base mb-1 group-hover:text-primary transition-colors truncate">
                            {listing.personalityName}
                          </h3>
                          <p className="font-mono text-[10px] text-muted-foreground mb-4">
                            by @{listing.seller}
                          </p>

                          {/* Sources */}
                          <div className="flex flex-wrap gap-1 mb-4">
                            {listing.sources.slice(0, 3).map(source => (
                              <span
                                key={source.platform}
                                className="px-2 py-0.5 bg-muted/30 border border-border/30 font-mono text-[10px] text-muted-foreground"
                              >
                                {source.platform}
                              </span>
                            ))}
                            {listing.sources.length > 3 && (
                              <span className="px-2 py-0.5 bg-muted/30 border border-border/30 font-mono text-[10px] text-muted-foreground">
                                +{listing.sources.length - 3}
                              </span>
                            )}
                          </div>

                          {/* Engagement */}
                          <div className="flex gap-4 mb-4 font-mono text-[10px] text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Eye className="w-3 h-3" />
                              {listing.views}
                            </span>
                            <span className="flex items-center gap-1">
                              <Heart className="w-3 h-3" />
                              {listing.likes}
                            </span>
                            {listing.type === 'auction' && (
                              <span className="flex items-center gap-1">
                                <Gavel className="w-3 h-3" />
                                {listing.bidCount}
                              </span>
                            )}
                          </div>

                          {/* Price */}
                          <div className="flex items-center justify-between p-3 bg-background/50 border border-border/30">
                            <div>
                              <p className="font-mono text-[10px] text-muted-foreground mb-1">
                                {listing.type === 'auction' ? 'Current Bid' : 'Buy Now'}
                              </p>
                              <div className="flex items-baseline gap-1">
                                <span className="font-display text-lg text-primary">
                                  {listing.currentBid || listing.basePrice}
                                </span>
                                <span className="font-mono text-[10px] text-muted-foreground">Idiomark</span>
                              </div>
                            </div>
                            <span className={cn("px-2 py-1 font-mono text-[10px] uppercase", rarityStyles.bg, rarityStyles.text)}>
                              {listing.rarity}
                            </span>
                          </div>

                          {/* Auction countdown */}
                          {listing.type === 'auction' && listing.expiresAt && (
                            <div className="mt-3 flex items-center justify-center gap-2 p-2 border border-accent/30 bg-accent/5">
                              <Clock className="w-3 h-3 text-accent" strokeWidth={1.5} />
                              <span className="font-mono text-xs text-accent">
                                {Math.max(0, Math.floor((listing.expiresAt.getTime() - Date.now()) / (1000 * 60 * 60)))}h left
                              </span>
                            </div>
                          )}

                          {/* View link */}
                          <div className="mt-4 pt-3 border-t border-border/30 flex items-center justify-center gap-2 font-mono text-[10px] text-primary group-hover:gap-3 transition-all">
                            <span>View</span>
                            <ArrowUpRight className="w-3 h-3" strokeWidth={1.5} />
                          </div>
                        </div>
                      </div>
                    </Link>
                  )
                })}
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
                  <h3 className="font-display text-base font-light">Build More. Trade More.</h3>
                  <p className="text-sm text-muted-foreground">Earn Idiomark Score to unlock higher marketplace tiers</p>
                </div>
              </div>
              <div className="flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground font-mono text-xs uppercase tracking-wider hover:bg-accent transition-colors">
                View Bounties
                <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
              </div>
            </Link>

            {/* Tier requirements */}
            <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <p className="font-display text-lg text-foreground">250</p>
                <p className="font-mono text-[10px] text-muted-foreground uppercase">Bronze</p>
              </div>
              <div>
                <p className="font-display text-lg text-foreground">1,000</p>
                <p className="font-mono text-[10px] text-muted-foreground uppercase">Silver</p>
              </div>
              <div>
                <p className="font-display text-lg text-primary">3,000</p>
                <p className="font-mono text-[10px] text-muted-foreground uppercase">Gold</p>
              </div>
              <div>
                <p className="font-display text-lg text-accent">10,000</p>
                <p className="font-mono text-[10px] text-muted-foreground uppercase">Diamond</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}

// Component: Stat Card
function StatCard({ icon, value, label, highlight }: { icon: React.ReactNode; value: string; label: string; highlight?: boolean }) {
  return (
    <div className={cn("text-center p-4", highlight && "bg-primary/5 border border-primary/20")}>
      <div className="flex justify-center mb-2 text-primary">{icon}</div>
      <p className={cn("font-display text-xl md:text-2xl font-light mb-1", highlight ? "text-primary" : "text-foreground")}>{value}</p>
      <p className="font-mono text-[10px] text-muted-foreground uppercase tracking-wider">{label}</p>
    </div>
  )
}
