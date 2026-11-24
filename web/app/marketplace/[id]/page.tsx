'use client'

import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { TrendingUp, TrendingDown, ShoppingCart, Heart, Share2, ArrowLeft, Activity, BarChart3, MessageCircle, Sparkles, Brain, Award, Users } from 'lucide-react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useState } from 'react'

interface PriceHistory {
  timestamp: string
  price: number
}

interface Trade {
  id: string
  type: 'buy' | 'sell'
  price: number
  from: string
  to: string
  timestamp: string
}

// Mock profile data
const getMockProfile = (id: string) => ({
  id,
  name: 'The Visionary Founder',
  creator: 'satoshi_nakamoto',
  creatorAvatar: 'SN',
  description: 'A rare personality profile extracted from the digital writings of a legendary tech pioneer. This persona exhibits direct communication patterns, innovative thinking processes, and a distinctive minimal expression style. A truly unique artifact for collectors.',
  price: 2.4,
  change24h: 15.8,
  change7d: 32.4,
  volume24h: 48,
  totalVolume: 1240,
  owners: 12,
  rarity: 'legendary' as const,
  category: 'Tech',
  traits: [
    { name: 'Direct', value: 92 },
    { name: 'Innovative', value: 88 },
    { name: 'Minimal', value: 85 },
    { name: 'Technical', value: 94 },
    { name: 'Visionary', value: 90 },
  ],
  emojiPatterns: ['🚀', '💡', '⚡', '🔥', '🎯'],
  domains: [
    { name: 'Blockchain', confidence: 0.95 },
    { name: 'Cryptography', confidence: 0.88 },
    { name: 'Economics', confidence: 0.82 },
    { name: 'Systems Design', confidence: 0.91 },
  ],
  values: [
    { name: 'Decentralization', sentiment: 'positive' },
    { name: 'Privacy', sentiment: 'positive' },
    { name: 'Freedom', sentiment: 'positive' },
    { name: 'Innovation', sentiment: 'positive' },
  ],
  listed: true,
  createdAt: '2024-01-15',
  lastSale: 2.1,
  bidCount: 8,
  highestBid: 2.35,
})

const mockPriceHistory: PriceHistory[] = [
  { timestamp: '00:00', price: 2.05 },
  { timestamp: '04:00', price: 2.12 },
  { timestamp: '08:00', price: 2.18 },
  { timestamp: '12:00', price: 2.25 },
  { timestamp: '16:00', price: 2.32 },
  { timestamp: '20:00', price: 2.40 },
]

const mockTrades: Trade[] = [
  { id: '1', type: 'buy', price: 2.4, from: '0x7a3...f92', to: '0x2b1...c48', timestamp: '2 min ago' },
  { id: '2', type: 'sell', price: 2.35, from: '0x9c4...e21', to: '0x7a3...f92', timestamp: '15 min ago' },
  { id: '3', type: 'buy', price: 2.3, from: '0x4d8...b75', to: '0x9c4...e21', timestamp: '1 hour ago' },
  { id: '4', type: 'sell', price: 2.25, from: '0x1e2...a63', to: '0x4d8...b75', timestamp: '3 hours ago' },
  { id: '5', type: 'buy', price: 2.18, from: '0x6f5...d19', to: '0x1e2...a63', timestamp: '5 hours ago' },
]

export default function ProfileDetailPage() {
  const params = useParams()
  const profile = getMockProfile(params.id as string)
  const [bidAmount, setBidAmount] = useState(profile.price.toFixed(2))
  const [isLiked, setIsLiked] = useState(false)
  const [activeTab, setActiveTab] = useState<'overview' | 'history' | 'traits'>('overview')

  const maxPrice = Math.max(...mockPriceHistory.map(p => p.price))
  const minPrice = Math.min(...mockPriceHistory.map(p => p.price))

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 pt-32 pb-12">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6 font-mono-display">
          <Link href="/marketplace" className="hover:text-primary transition-colors">MARKETPLACE</Link>
          <span className="text-border">/</span>
          <span className="text-border">/</span>
          <span className="text-primary">{profile.name.toUpperCase()}</span>
        </div>

        {/* Back Button */}
        <Link
          href="/marketplace"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-8 font-mono-display text-xs uppercase tracking-wider"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Auction Floor</span>
        </Link>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Profile Card */}
          <div className="lg:col-span-2 space-y-6">
            {/* Main Profile Card */}
            <div className="relative overflow-hidden rounded-xl brutal-border-thick bg-card/50 aged-paper archive-border-thick sharp-shadow-lg">
              {/* Rarity Header */}
              <div className="h-2 bg-gradient-to-r from-amber-500/80 to-primary"></div>

              <div className="p-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row gap-6 mb-8">
                  {/* Avatar */}
                  <div className="relative w-32 h-32 shrink-0">
                    <div className="w-full h-full rounded-lg archive-border bg-gradient-to-br from-amber-500/20 to-primary/20 p-0.5">
                      <div className="w-full h-full rounded-lg bg-card flex items-center justify-center">
                        <span className="text-5xl font-display font-bold text-primary">{profile.creatorAvatar}</span>
                      </div>
                    </div>
                    {/* Wax seal for legendary */}
                    <div className="absolute -top-3 -right-3 w-12 h-12 wax-seal opacity-80"></div>
                  </div>

                  {/* Info */}
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h1 className="font-display text-3xl md:text-4xl font-light mb-2">
                          {profile.name}
                        </h1>
                        <p className="font-mono-display text-sm text-muted-foreground">
                          by <span className="text-primary">@{profile.creator}</span>
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setIsLiked(!isLiked)}
                          aria-label={isLiked ? 'Remove from favorites' : 'Add to favorites'}
                          className={`p-3 archive-border transition-all ${
                            isLiked ? 'bg-destructive/20 text-destructive' : 'bg-secondary text-muted-foreground hover:text-destructive'
                          }`}
                        >
                          <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
                        </button>
                        <button
                          type="button"
                          aria-label="Share this profile"
                          className="p-3 archive-border bg-secondary text-muted-foreground hover:text-primary transition-colors"
                        >
                          <Share2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>

                    <p className="text-foreground/80 mb-6 font-display leading-relaxed">{profile.description}</p>

                    <div className="flex flex-wrap gap-3">
                      <span className="archive-badge">
                        {profile.rarity.toUpperCase()}
                      </span>
                      <span className="font-catalog text-xs px-3 py-2 bg-secondary text-muted-foreground archive-border">
                        {profile.category.toUpperCase()}
                      </span>
                      <span className="font-catalog text-xs px-3 py-2 bg-primary/10 text-primary archive-border">
                        {profile.owners} OWNERS
                      </span>
                    </div>
                  </div>
                </div>

                {/* Divider */}
                <div className="section-divider my-6"></div>

                {/* Tabs */}
                <div className="flex gap-1 mb-6 p-1 bg-secondary/50 rounded-lg">
                  {(['overview', 'history', 'traits'] as const).map(tab => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setActiveTab(tab)}
                      className={`flex-1 px-4 py-2 rounded-md font-mono-display text-xs uppercase tracking-wider transition-all ${
                        activeTab === tab
                          ? 'bg-primary text-background'
                          : 'text-muted-foreground hover:text-foreground hover:bg-card/50'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>

                {/* Tab Content */}
                {activeTab === 'overview' && (
                  <div className="space-y-8 animate-entry">
                    {/* Emoji Patterns */}
                    <div>
                      <h3 className="font-catalog text-xs text-primary tracking-[0.2em] mb-4 flex items-center gap-2">
                        <Sparkles className="w-4 h-4" />
                        SIGNATURE_EMOJIS
                      </h3>
                      <div className="flex gap-4">
                        {profile.emojiPatterns.map((emoji, i) => (
                          <div key={i} className="w-16 h-16 rounded-lg archive-border bg-secondary/50 flex items-center justify-center text-3xl hover:scale-110 transition-transform cursor-pointer hover:bg-card">
                            {emoji}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Top Domains */}
                    <div>
                      <h3 className="font-catalog text-xs text-primary tracking-[0.2em] mb-4 flex items-center gap-2">
                        <BarChart3 className="w-4 h-4" />
                        EXPERTISE_DOMAINS
                      </h3>
                      <div className="space-y-4">
                        {profile.domains.map(domain => (
                          <div key={domain.name}>
                            <div className="flex justify-between mb-2">
                              <span className="font-display text-sm text-foreground">{domain.name}</span>
                              <span className="font-mono-display text-sm text-primary">
                                {Math.round(domain.confidence * 100)}%
                              </span>
                            </div>
                            <div className="h-2 bg-secondary rounded-full overflow-hidden archive-border">
                              <div
                                className="h-full bg-gradient-to-r from-primary to-accent rounded-full"
                                style={{ width: `${domain.confidence * 100}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Values */}
                    <div>
                      <h3 className="font-catalog text-xs text-primary tracking-[0.2em] mb-4 flex items-center gap-2">
                        <Brain className="w-4 h-4" />
                        CORE_VALUES
                      </h3>
                      <div className="flex flex-wrap gap-3">
                        {profile.values.map(value => (
                          <span key={value.name} className="px-4 py-2 bg-primary/10 text-primary archive-border font-display text-sm">
                            {value.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'history' && (
                  <div className="animate-entry">
                    <h3 className="font-catalog text-xs text-primary tracking-[0.2em] mb-6 flex items-center gap-2">
                      <Activity className="w-4 h-4" />
                      PRICE_HISTORY_24H
                    </h3>
                    <div className="flex items-end gap-3 h-48 p-6 bg-secondary/30 archive-border">
                      {mockPriceHistory.map((point, i) => {
                        const height = ((point.price - minPrice) / (maxPrice - minPrice)) * 100
                        return (
                          <div key={i} className="flex-1 flex flex-col items-center gap-2">
                            <div className="w-full bg-primary hover:bg-accent transition-colors rounded-t-sm" style={{ height: `${height * 0.8}%`, minHeight: '4px' }} />
                            <span className="font-mono-display text-xs text-muted-foreground">{point.timestamp}</span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}

                {activeTab === 'traits' && (
                  <div className="animate-entry">
                    <h3 className="font-catalog text-xs text-primary tracking-[0.2em] mb-6 flex items-center gap-2">
                      <MessageCircle className="w-4 h-4" />
                      PERSONALITY_TRAITS
                    </h3>
                    <div className="space-y-5">
                      {profile.traits.map(trait => (
                        <div key={trait.name}>
                          <div className="flex justify-between mb-2">
                            <span className="font-display text-sm capitalize text-foreground">{trait.name}</span>
                            <span className="font-mono-display text-sm font-bold text-primary">{trait.value}%</span>
                          </div>
                          <div className="h-3 bg-secondary rounded-full overflow-hidden archive-border">
                            <div
                              className="h-full bg-gradient-to-r from-amber-500 to-primary rounded-full transition-all"
                              style={{ width: `${trait.value}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Corner Decorations */}
              <div className="absolute top-4 right-4 w-4 h-4 border-t-2 border-r-2 border-primary/50"></div>
              <div className="absolute bottom-4 left-4 w-4 h-4 border-b-2 border-l-2 border-primary/50"></div>
            </div>

            {/* Trading Activity */}
            <div className="rounded-xl brutal-border bg-card/50 aged-paper archive-border-thick p-6 sharp-shadow">
              <h3 className="font-display text-xl font-light mb-6 flex items-center gap-3">
                <Activity className="w-5 h-5 text-primary" />
                <span>Auction <span className="text-primary italic">Activity</span></span>
              </h3>
              <div className="space-y-3">
                {mockTrades.map(trade => (
                  <div key={trade.id} className="flex items-center justify-between p-4 bg-secondary/30 archive-border">
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center archive-border ${
                        trade.type === 'buy' ? 'bg-primary/10' : 'bg-destructive/10'
                      }`}>
                        {trade.type === 'buy' ? (
                          <TrendingUp className="w-5 h-5 text-primary" />
                        ) : (
                          <TrendingDown className="w-5 h-5 text-destructive" />
                        )}
                      </div>
                      <div>
                        <p className="font-display text-sm capitalize">{trade.type === 'buy' ? 'Purchase' : 'Sale'}</p>
                        <p className="font-mono-display text-xs text-muted-foreground">{trade.from} → {trade.to}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-display text-lg font-bold text-foreground">{trade.price.toFixed(2)} Idiomark</p>
                      <p className="font-mono-display text-xs text-muted-foreground">{trade.timestamp}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column - Trading Panel */}
          <div className="space-y-6">
            {/* Price Card */}
            <div className="rounded-xl brutal-border bg-card/50 aged-paper archive-border p-6 sharp-shadow">
              <h3 className="font-catalog text-xs text-primary tracking-[0.2em] mb-6">
                CURRENT_PRICE
              </h3>
              <div className="flex items-baseline gap-2 mb-6">
                <span className="font-display text-5xl font-bold text-primary">{profile.price.toFixed(2)}</span>
                <span className="font-mono-display text-sm text-muted-foreground">Idiomark</span>
              </div>

              <div className="flex items-center justify-between mb-6 p-4 bg-secondary/30 archive-border">
                <div>
                  <p className="font-catalog text-xs text-muted-foreground">24H_CHANGE</p>
                  <p className={`font-display text-lg font-bold flex items-center gap-1 ${profile.change24h >= 0 ? 'text-primary' : 'text-destructive'}`}>
                    {profile.change24h >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                    {Math.abs(profile.change24h)}%
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-catalog text-xs text-muted-foreground">24H_VOLUME</p>
                  <p className="font-display text-lg font-bold text-foreground">{profile.volume24h} Idiomark</p>
                </div>
              </div>

              <button type="button" className="w-full py-4 bg-primary text-background hover:bg-accent hover:text-foreground font-mono-display text-sm uppercase tracking-wider brutal-border-thick sharp-shadow hover-lift transition-all mb-3">
                <span className="flex items-center justify-center gap-2">
                  <ShoppingCart className="w-5 h-5" />
                  BUY_NOW
                </span>
              </button>

              <button type="button" className="w-full py-4 archive-border bg-secondary text-foreground hover:text-primary font-mono-display text-sm uppercase tracking-wider hover-lift transition-all">
                PLACE_BID
              </button>
            </div>

            {/* Bid Panel */}
            <div className="rounded-xl brutal-border bg-card/50 aged-paper archive-border p-6 sharp-shadow">
              <h3 className="font-catalog text-xs text-primary tracking-[0.2em] mb-6">
                PLACE_A_BID
              </h3>
              <div className="mb-4">
                <label htmlFor="bid-amount" className="font-catalog text-xs text-muted-foreground mb-2 block">BID_AMOUNT (Idiomark)</label>
                <div className="relative">
                  <input
                    id="bid-amount"
                    type="number"
                    step="0.01"
                    placeholder="Enter amount"
                    value={bidAmount}
                    onChange={(e) => setBidAmount(e.target.value)}
                    className="w-full px-4 py-3 bg-background archive-border font-display text-lg text-foreground focus:border-primary focus:outline-none"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 font-mono-display text-sm text-muted-foreground">Idiomark</span>
                </div>
              </div>

              <div className="grid grid-cols-5 gap-2 mb-6">
                {[0.9, 0.95, 1, 1.05, 1.1].map(multiplier => (
                  <button
                    key={multiplier}
                    type="button"
                    onClick={() => setBidAmount((profile.price * multiplier).toFixed(2))}
                    className="py-2 bg-secondary hover:bg-card archive-border font-mono-display text-xs text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {(multiplier * 100).toFixed(0)}%
                  </button>
                ))}
              </div>

              <div className="p-4 bg-secondary/30 archive-border mb-6 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="font-mono-display text-muted-foreground">SERVICE_FEE (2.5%)</span>
                  <span className="font-mono-display text-foreground">{(parseFloat(bidAmount) * 0.025).toFixed(4)} Idiomark</span>
                </div>
                <div className="flex justify-between text-sm pt-2 border-t border-border/50">
                  <span className="font-mono-display text-muted-foreground">TOTAL</span>
                  <span className="font-display font-bold text-foreground">{(parseFloat(bidAmount) * 1.025).toFixed(4)} Idiomark</span>
                </div>
              </div>

              <button type="submit" className="w-full py-3 bg-foreground text-background hover:bg-primary font-mono-display text-xs uppercase tracking-wider brutal-border sharp-shadow hover-lift transition-all">
                SUBMIT_BID
              </button>
            </div>

            {/* Stats */}
            <div className="rounded-xl brutal-border bg-card/50 aged-paper archive-border p-6 sharp-shadow">
              <h3 className="font-catalog text-xs text-primary tracking-[0.2em] mb-6">
                LOT_STATISTICS
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="font-mono-display text-xs text-muted-foreground">CREATED</span>
                  <span className="font-display text-sm text-foreground">{profile.createdAt}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-mono-display text-xs text-muted-foreground">LAST_SALE</span>
                  <span className="font-display text-sm text-foreground">{profile.lastSale.toFixed(2)} Idiomark</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-mono-display text-xs text-muted-foreground">TOTAL_VOLUME</span>
                  <span className="font-display text-sm text-foreground">{profile.totalVolume} Idiomark</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-mono-display text-xs text-muted-foreground">7D_CHANGE</span>
                  <span className={`font-display text-sm ${profile.change7d >= 0 ? 'text-primary' : 'text-destructive'}`}>
                    {profile.change7d >= 0 ? '+' : ''}{profile.change7d}%
                  </span>
                </div>
                <div className="flex justify-between items-center pt-4 border-t border-border/50">
                  <span className="font-mono-display text-xs text-muted-foreground">TOTAL_OWNERS</span>
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-primary" />
                    <span className="font-display text-sm font-bold text-foreground">{profile.owners}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Verified Badge */}
            <div className="rounded-xl bg-primary/10 border border-primary/30 p-4 flex items-center gap-4 sharp-shadow">
              <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center archive-border">
                <Award className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="font-display font-bold text-primary">VERIFIED_ARTIFACT</p>
                <p className="font-mono-display text-xs text-muted-foreground">VALIDATED_BY_IDIOMARK_PROTOCOL</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
