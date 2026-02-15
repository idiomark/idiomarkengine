'use client'

import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { TrendingUp, TrendingDown, ShoppingCart, Sparkles, Clock, Award, Gavel, Eye, ArrowUpRight, Crown, Shield, Diamond, Star, Zap, Heart } from 'lucide-react'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  getMarketplaceStats,
  getTrendingPersonalities,
  getListings,
} from '@/lib/marketplace-data'
import type { PersonalityListing, Rarity, MarketplaceTier, MarketplaceStats, TrendingPersonality } from '@/lib/marketplace-types'

// Mock data for the marketplace
interface MarketProfile {
  id: string
  name: string
  creator: string
  avatar: string
  price: number
  change24h: number
  volume: number
  owners: number
  rarity: 'common' | 'rare' | 'epic' | 'legendary'
  category: string
  traits: string[]
  listed: boolean
  endTime?: string
  bidCount?: number
}

const mockProfiles: MarketProfile[] = [
  {
    id: '1',
    name: 'The Visionary Founder',
    creator: 'satoshi_nakamoto',
    avatar: 'SN',
    price: 2.4,
    change24h: 15.8,
    volume: 48,
    owners: 12,
    rarity: 'legendary',
    category: 'Tech',
    traits: ['Direct', 'Innovative', 'Minimal'],
    listed: true,
    bidCount: 8,
  },
  {
    id: '2',
    name: 'Witty Developer',
    creator: 'code_wizard',
    avatar: 'CW',
    price: 0.8,
    change24h: -3.2,
    volume: 24,
    owners: 31,
    rarity: 'rare',
    category: 'Dev',
    traits: ['Humorous', 'Technical', 'Helpful'],
    listed: true,
    bidCount: 3,
  },
  {
    id: '3',
    name: 'Philosophical Thinker',
    creator: 'deep_thoughts',
    avatar: 'DT',
    price: 1.2,
    change24h: 8.4,
    volume: 15,
    owners: 8,
    rarity: 'epic',
    category: 'Philosophy',
    traits: ['Reflective', 'Analytical', 'Wise'],
    listed: true,
    bidCount: 12,
  },
  {
    id: '4',
    name: 'Crypto Enthusiast',
    creator: 'diamond_hands',
    avatar: 'DH',
    price: 0.5,
    change24h: 22.1,
    volume: 156,
    owners: 89,
    rarity: 'common',
    category: 'Finance',
    traits: ['Optimistic', 'Persistent', 'HODL'],
    listed: true,
    bidCount: 24,
  },
  {
    id: '5',
    name: 'Sarcastic Designer',
    creator: 'pixel_pusher',
    avatar: 'PP',
    price: 0.95,
    change24h: -1.8,
    volume: 32,
    owners: 24,
    rarity: 'rare',
    category: 'Design',
    traits: ['Sarcastic', 'Creative', 'Bold'],
    listed: true,
    bidCount: 5,
  },
  {
    id: '6',
    name: 'Academic Researcher',
    creator: 'prof_cipher',
    avatar: 'PC',
    price: 1.8,
    change24h: 5.6,
    volume: 8,
    owners: 4,
    rarity: 'epic',
    category: 'Research',
    traits: ['Formal', 'Precise', 'Thorough'],
    listed: false,
    endTime: '2h 34m',
    bidCount: 6,
  },
]

const categories = ['All', 'Social', 'Dev', 'Finance', 'Design', 'Media', 'Gaming']

const getRarityStyles = (rarity: Rarity) => {
  switch (rarity) {
    case 'mythic':
      return {
        border: 'border-pink-500/50',
        bg: 'bg-gradient-to-r from-pink-500/20 to-pink-600/20',
        text: 'text-pink-400',
        shadow: 'shadow-pink-500/20'
      }
    case 'legendary':
      return {
        border: 'border-orange-500/50',
        bg: 'bg-gradient-to-r from-orange-500/20 to-orange-600/20',
        text: 'text-orange-400',
        shadow: 'shadow-orange-500/20'
      }
    case 'epic':
      return {
        border: 'border-purple-500/50',
        bg: 'bg-gradient-to-r from-purple-500/20 to-purple-600/20',
        text: 'text-purple-400',
        shadow: 'shadow-purple-500/20'
      }
    case 'rare':
      return {
        border: 'border-blue-500/50',
        bg: 'bg-gradient-to-r from-blue-500/20 to-blue-600/20',
        text: 'text-blue-400',
        shadow: 'shadow-blue-500/20'
      }
    default:
      return {
        border: 'border-border',
        bg: 'bg-secondary',
        text: 'text-muted-foreground',
        shadow: ''
      }
  }
}

export default function MarketplacePage() {
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [sortBy, setSortBy] = useState<'trending' | 'price_high' | 'price_low' | 'recent'>('trending')
  const [filteredListings, setFilteredListings] = useState<PersonalityListing[]>([])
  const [stats, setStats] = useState<MarketplaceStats | null>(null)
  const [trending, setTrending] = useState<TrendingPersonality[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // User tier (would come from auth)
  const [userTier] = useState<MarketplaceTier>('gold') // Upgraded for demo
  const [userScore] = useState(3000) // Gold tier threshold

  // Initial data fetch
  useEffect(() => {
    async function loadInitialData() {
      setIsLoading(true)
      try {
        const [statsData, trendingData] = await Promise.all([
          getMarketplaceStats(),
          getTrendingPersonalities()
        ])
        setStats(statsData)
        setTrending(trendingData)
      } catch (error) {
        console.error('Failed to load initial marketplace data:', error)
      } finally {
        setIsLoading(false)
      }
    }
    loadInitialData()
  }, [])

  // Filter and sort listings via API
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
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 pt-32 pb-12">
        {/* Hero - Auction House Style */}
        <section className="text-center mb-16 animate-entry">
          {/* Auction Badge */}
          <div className="inline-flex items-center gap-3 mb-8">
            <div className="archive-badge animate-seal">
              <span>MARKETPLACE</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-primary animate-pulse"></div>
              <span className="font-mono-display text-xs uppercase tracking-wider text-muted-foreground">
                LIVE_AUCTION
              </span>
            </div>
          </div>

          {/* Main Heading */}
          <h1 className="font-display text-5xl md:text-7xl lg:text-8xl font-light leading-[0.95] mb-6">
            Personality <span className="text-primary italic">Exchange</span>
          </h1>

          <p className="font-display text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Discover unique digital personas. Bid on rare profiles.
            <span className="text-primary font-semibold"> Trade personality as digital artifacts.</span>
          </p>
        </section>

        {/* Divider */}
        <div className="section-divider my-12"></div>

        {/* User Tier Display - Badge Gated Access */}
        <section className="mb-12 animate-entry animate-entry-1">
          <div className="brutal-border bg-secondary p-6 sharp-shadow">
            <div className="flex items-center justify-between mb-4">
              <span className="font-mono-display text-xs uppercase tracking-widest text-muted-foreground">
                YOUR_TIER
              </span>
              <div className="flex items-center gap-2">
                {userTier === 'legendary' && <Sparkles className="w-4 h-4 text-primary" />}
                {userTier === 'diamond' && <Diamond className="w-4 h-4 text-primary" />}
                {userTier === 'gold' && <Star className="w-4 h-4 text-primary" />}
              </div>
            </div>
            <div className="font-display text-3xl font-bold uppercase mb-4">
              {userTier}
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 font-mono-display text-xs">
              <div>
                <span className="text-muted-foreground">YOUR_SCORE</span>
                <div className="text-foreground">{userScore.toLocaleString()} PCP</div>
              </div>
              <div>
                <span className="text-muted-foreground">MAX_LISTINGS</span>
                <div className="text-accent">{userTier === 'bronze' ? '3' : userTier === 'silver' ? '10' : userTier === 'gold' ? '25' : '∞'}</div>
              </div>
              <div>
                <span className="text-muted-foreground">LISTING_FEE</span>
                <div className="text-accent">{userTier === 'bronze' ? '5%' : userTier === 'silver' ? '3%' : userTier === 'gold' ? '2%' : userTier === 'diamond' ? '1%' : '0%'}</div>
              </div>
              <div>
                <span className="text-muted-foreground">MAX_BID</span>
                <div className="text-accent">{userTier === 'bronze' ? '500' : userTier === 'silver' ? '2,000' : userTier === 'gold' ? '10,000' : '∞'}</div>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-border">
              <div className="font-mono-display text-xs text-muted-foreground mb-2">
                NEXT_TIER
              </div>
              <div className="w-full bg-secondary h-2 brutal-border overflow-hidden">
                <div
                  className="h-full bg-primary transition-all duration-500"
                  style={{ width: `${Math.min(100, (userScore / 1000) * 100)}%` }}
                ></div>
              </div>
              <div className="font-mono-display text-xs text-muted-foreground mt-1">
                {Math.max(0, 1000 - userScore).toLocaleString()} PCP to Silver
              </div>
            </div>
          </div>
        </section>

        {/* Divider */}
        <div className="section-divider my-12"></div>

        {/* Stats - Auction Catalog Style */}
        <section className="mb-16 animate-entry animate-entry-1">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="brutal-border bg-secondary p-6 text-center sharp-shadow hover-lift aged-paper">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary mx-auto mb-4">
                <Gavel className="w-6 h-6" />
              </div>
              <div className="font-display text-4xl font-bold text-primary mb-2">
                {stats?.totalVolume || 0}
              </div>
              <div className="font-mono-display text-xs uppercase tracking-wider text-muted-foreground">
                TOTAL_VOLUME
              </div>
            </div>

            <div className="brutal-border bg-secondary p-6 text-center sharp-shadow hover-lift aged-paper">
              <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center text-accent mx-auto mb-4">
                <ShoppingCart className="w-6 h-6" />
              </div>
              <div className="font-display text-4xl font-bold text-accent mb-2">
                {stats?.activeAuctions || 0}
              </div>
              <div className="font-mono-display text-xs uppercase tracking-wider text-muted-foreground">
                LIVE_AUCTIONS
              </div>
            </div>

            <div className="brutal-border bg-secondary p-6 text-center sharp-shadow hover-lift aged-paper">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary mx-auto mb-4">
                <Award className="w-6 h-6" />
              </div>
              <div className="font-display text-4xl font-bold text-primary mb-2">
                {stats?.totalProfiles || 0}
              </div>
              <div className="font-mono-display text-xs uppercase tracking-wider text-muted-foreground">
                LISTINGS
              </div>
            </div>

            <div className="brutal-border bg-secondary p-6 text-center sharp-shadow hover-lift aged-paper">
              <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center text-accent mx-auto mb-4">
                <Eye className="w-6 h-6" />
              </div>
              <div className="font-display text-4xl font-bold text-accent mb-2">
                {stats ? Math.round(stats.avgPrice * 100) : 0}¢
              </div>
              <div className="font-mono-display text-xs uppercase tracking-wider text-muted-foreground">
                AVG_PRICE
              </div>
            </div>
          </div>
        </section>

        {/* Divider */}
        <div className="section-divider my-12"></div>

        {/* Filters Bar - Catalog Style */}
        <section className="mb-12 animate-entry animate-entry-2">
          <div className="flex flex-col md:flex-row gap-6 items-center justify-between p-6 brutal-border bg-secondary/50 aged-paper">
            {/* Category Filters */}
            <div className="flex flex-wrap gap-2">
              {categories.map(cat => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 font-mono-display text-xs uppercase transition-all ${
                    selectedCategory === cat
                      ? 'bg-primary text-background'
                      : 'bg-card hover:bg-primary/10 text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Sort */}
            <label className="flex items-center gap-3">
              <span className="font-catalog text-xs text-muted-foreground">SORT</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="px-4 py-3 brutal-border bg-card font-mono-display text-xs focus:outline-none"
              >
                <option value="trending">TRENDING</option>
                <option value="price_high">PRICE_HIGH</option>
                <option value="price_low">PRICE_LOW</option>
                <option value="recent">RECENT</option>
              </select>
            </label>
          </div>
        </section>

        {/* Divider */}
        <div className="section-divider my-12"></div>

        {/* Profile Grid - Auction Catalog */}
        <section className="animate-entry animate-entry-3">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredListings.map((listing, index) => {
              const rarityStyles = getRarityStyles(listing.rarity)
              return (
                <Link
                  key={listing.id}
                  href={`/marketplace/${listing.id}`}
                  className="group"
                >
                  {/* Card */}
                  <div className={`relative specimen-card brutal-border-thick bg-card/50 aged-paper archive-border-thick sharp-shadow hover-lift ${rarityStyles.shadow} ${
                    listing.rarity === 'mythic' || listing.rarity === 'legendary'
                      ? 'border-2 border-accent'
                      : ''
                  }`}>
                    {/* Rarity Indicator Bar */}
                    <div className={`h-1 ${rarityStyles.bg} border-b ${rarityStyles.border}`}></div>

                    {/* Verification Badge */}
                    {listing.verified && (
                      <div className="absolute top-3 right-3 z-10">
                        <div className="flex items-center gap-1 bg-primary text-background px-2 py-1 archive-border">
                          <Shield className="w-3 h-3" />
                          <span className="font-mono-display text-xs">VERIFIED</span>
                        </div>
                      </div>
                    )}

                    {/* Card Content */}
                    <div className="p-6">
                      {/* Header */}
                      <div className="mb-4">
                        <h3 className="font-display text-xl font-bold text-foreground truncate group-hover:text-primary transition-colors mb-1">
                          {listing.personalityName}
                        </h3>
                        <p className="font-mono-display text-xs text-muted-foreground">by @{listing.seller}</p>
                      </div>

                      {/* Sources */}
                      <div className="flex flex-wrap gap-2 mb-4">
                        {listing.sources.slice(0, 3).map(source => (
                          <span
                            key={source.platform}
                            className="px-2 py-1 archive-border bg-secondary/50 font-mono-display text-xs text-muted-foreground"
                          >
                            {source.platform}
                          </span>
                        ))}
                        {listing.sources.length > 3 && (
                          <span className="px-2 py-1 archive-border bg-secondary/50 font-mono-display text-xs text-muted-foreground">
                            +{listing.sources.length - 3}
                          </span>
                        )}
                      </div>

                      {/* Stats */}
                      <div className="grid grid-cols-2 gap-2 mb-4 p-3 bg-secondary/30 archive-border">
                        <div className="text-center">
                          <p className="font-catalog text-xs text-muted-foreground">DATA_PTS</p>
                          <p className="font-display text-base font-bold text-foreground">{(listing.dataPoints / 1000).toFixed(1)}k</p>
                        </div>
                        <div className="text-center">
                          <p className="font-catalog text-xs text-muted-foreground">FRESH</p>
                          <p className="font-display text-base font-bold text-foreground">
                            {Math.floor((Date.now() - listing.freshness.getTime()) / (1000 * 60 * 60 * 24))}d
                          </p>
                        </div>
                      </div>

                      {/* Engagement */}
                      <div className="flex gap-4 mb-4 font-mono-display text-xs text-muted-foreground">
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

                      {/* Price Section */}
                      <div className="flex items-center justify-between p-4 bg-background/50 archive-border">
                        <div>
                          <p className="font-catalog text-xs text-muted-foreground mb-1">
                            {listing.type === 'auction' ? 'CURRENT_BID' : 'BUY_NOW'}
                          </p>
                          <div className="flex items-baseline gap-1">
                            <span className="font-display text-2xl font-bold text-primary">
                              {listing.currentBid || listing.basePrice}
                            </span>
                            <span className="font-mono-display text-xs text-muted-foreground">PCP</span>
                          </div>
                        </div>

                        {/* Rarity Badge */}
                        <div className={`flex items-center gap-1.5 px-3 py-1.5 archive-border ${rarityStyles.bg}`}>
                          <span className={`font-mono-display text-xs font-bold uppercase ${rarityStyles.text}`}>
                            {listing.rarity}
                          </span>
                        </div>
                      </div>

                      {/* Auction Countdown */}
                      {listing.type === 'auction' && listing.expiresAt && (
                        <div className="mt-4 flex items-center justify-center gap-2 p-3 archive-border bg-accent/10">
                          <Clock className="w-4 h-4 text-accent" />
                          <span className="font-mono-display text-sm text-accent">
                            {Math.max(0, Math.floor((listing.expiresAt.getTime() - Date.now()) / (1000 * 60 * 60)))}h left
                          </span>
                        </div>
                      )}

                      {/* View Details */}
                      <div className="mt-4 pt-4 border-t border-border/50 flex items-center justify-center gap-2 font-mono-display text-xs text-primary group-hover:gap-3 transition-all">
                        <span>VIEW_LOT</span>
                        <ArrowUpRight className="w-4 h-4" />
                      </div>
                    </div>

                    {/* Corner Decoration */}
                    <div className="absolute top-3 left-3">
                      <div className={`w-3 h-3 border ${rarityStyles.border}`}></div>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        </section>

        {/* Divider */}
        <div className="section-divider my-12"></div>

        {/* Load More - Archive Style */}
        <section className="text-center animate-entry animate-entry-4">
          <button className="group inline-flex items-center gap-3 bg-foreground text-background hover:bg-primary hover:text-background font-mono-display text-sm uppercase tracking-wider px-10 py-6 brutal-border-thick sharp-shadow-lg hover-lift transition-all">
            <span>LOAD_MORE_LOTS()</span>
            <Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform" />
          </button>
        </section>

        {/* Divider */}
        <div className="section-divider my-12"></div>

        {/* CTA - Level Up Your Tier */}
        <section className="animate-entry animate-entry-5">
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
                <span>LEVEL_UP</span>
                <span className="w-1.5 h-1.5 bg-accent animate-pulse"></span>
                <span>YOUR_TIER</span>
              </div>

              <h2 className="font-display text-3xl md:text-5xl font-light mb-6">
                Build More.<span className="text-primary italic"> Trade More.</span>
              </h2>

              <p className="text-muted-foreground max-w-2xl mx-auto mb-8 leading-relaxed">
                Every adapter you build earns PCP Score. Higher score = better marketplace access.
                <span className="text-foreground font-semibold"> Diamond tier = unlimited listings, 1% fees.</span>
              </p>

              <div className="flex flex-wrap justify-center gap-4">
                <Link
                  href="/bounties"
                  className="group inline-flex items-center gap-2 bg-foreground text-background hover:bg-accent hover:text-foreground font-mono-display text-sm uppercase tracking-wider px-10 py-6 brutal-border-thick sharp-shadow-lg hover-lift transition-all"
                >
                  <span>VIEW_BOUNTIES()</span>
                  <Zap className="w-5 h-5" />
                </Link>
                <Link
                  href="/hall-of-fame"
                  className="group inline-flex items-center gap-2 bg-card hover:bg-foreground hover:text-background font-mono-display text-sm uppercase tracking-wider px-10 py-6 brutal-border-thick hover-lift transition-all"
                >
                  <span>LEADERBOARD</span>
                  <Crown className="w-5 h-5" />
                </Link>
              </div>

              {/* Tier Requirements */}
              <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="font-display text-2xl font-bold text-foreground">250</div>
                  <div className="font-mono-display text-xs text-muted-foreground">BRONZE</div>
                </div>
                <div className="text-center">
                  <div className="font-display text-2xl font-bold">1,000</div>
                  <div className="font-mono-display text-xs text-muted-foreground">SILVER</div>
                </div>
                <div className="text-center">
                  <div className="font-display text-2xl font-bold">3,000</div>
                  <div className="font-mono-display text-xs text-muted-foreground">GOLD</div>
                </div>
                <div className="text-center">
                  <div className="font-display text-2xl font-bold text-accent">10,000</div>
                  <div className="font-mono-display text-xs text-muted-foreground">DIAMOND</div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
