'use client'

import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { TrendingUp, TrendingDown, Heart, Share2, ArrowLeft, ShieldCheck } from 'lucide-react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useState } from 'react'
import { cn } from '@/lib/utils'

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

function SectionKicker({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-mono text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground before:content-['—_'] before:text-sepia-deep dark:before:text-sepia">
      {children}
    </p>
  )
}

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

      <main className="mx-auto max-w-[1152px] px-6 pt-32 pb-24">
        {/* Breadcrumb + back */}
        <div className="flex items-center justify-between mb-10">
          <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
            <Link href="/marketplace" className="hover:text-foreground transition-colors">Marketplace</Link>
            <span className="mx-2 text-border" aria-hidden>/</span>
            <span className="text-foreground">{profile.name}</span>
          </div>
          <Link
            href="/marketplace"
            className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Auction floor
          </Link>
        </div>

        <div className="grid lg:grid-cols-3 gap-x-12 gap-y-14">
          {/* Left — profile */}
          <div className="lg:col-span-2">
            <div className="flex items-start justify-between gap-6 mb-8">
              {/* Avatar — square plate */}
              <div className="w-24 h-24 flex-none border border-border bg-card flex items-center justify-center">
                <span className="font-display text-3xl font-medium text-sepia-deep dark:text-sepia">{profile.creatorAvatar}</span>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h1 className="font-display font-medium text-3xl md:text-4xl tracking-tight">
                      {profile.name}
                    </h1>
                    <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                      by <span className="text-sepia-deep dark:text-sepia">@{profile.creator}</span>
                    </p>
                  </div>
                  <div className="flex gap-2 flex-none">
                    <button
                      type="button"
                      onClick={() => setIsLiked(!isLiked)}
                      aria-label={isLiked ? 'Remove from favorites' : 'Add to favorites'}
                      className={cn(
                        'p-2.5 border transition-colors',
                        isLiked ? 'border-danger text-danger' : 'border-border text-muted-foreground hover:text-danger'
                      )}
                    >
                      <Heart className={cn('w-4 h-4', isLiked ? 'fill-current' : '')} />
                    </button>
                    <button
                      type="button"
                      aria-label="Share this profile"
                      className="p-2.5 border border-border text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-1 border border-sepia text-sepia-deep dark:text-sepia font-mono text-[9px] uppercase tracking-[0.14em]">
                    {profile.rarity}
                  </span>
                  <span className="px-2.5 py-1 border border-border text-muted-foreground font-mono text-[9px] uppercase tracking-[0.14em]">
                    {profile.category}
                  </span>
                  <span className="px-2.5 py-1 border border-border text-muted-foreground font-mono text-[9px] uppercase tracking-[0.14em]">
                    {profile.owners} owners
                  </span>
                </div>
              </div>
            </div>

            <p className="text-[15px] leading-[1.62] text-foreground/80 mb-10 max-w-2xl">{profile.description}</p>

            {/* Tabs */}
            <div className="border-b border-border flex gap-7 mb-8">
              {(['overview', 'history', 'traits'] as const).map(tab => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={cn(
                    'pb-2.5 -mb-px font-mono text-[10px] uppercase tracking-[0.16em] border-b-2 transition-colors',
                    activeTab === tab
                      ? 'text-foreground border-sepia'
                      : 'text-muted-foreground border-transparent hover:text-foreground'
                  )}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Overview */}
            {activeTab === 'overview' && (
              <div className="space-y-10">
                <div>
                  <SectionKicker>Signature emojis</SectionKicker>
                  <div className="mt-4 flex gap-px bg-border border border-border max-w-md">
                    {profile.emojiPatterns.map((emoji, i) => (
                      <div key={i} className="flex-1 aspect-square bg-background flex items-center justify-center text-2xl hover:bg-card transition-colors cursor-pointer">
                        {emoji}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <SectionKicker>Expertise domains</SectionKicker>
                  <div className="mt-4 divide-y divide-border border-y border-border max-w-2xl">
                    {profile.domains.map(domain => (
                      <div key={domain.name} className="py-3.5">
                        <div className="flex items-center justify-between font-mono text-[11.5px]">
                          <span className="text-foreground">{domain.name}</span>
                          <span className="text-sepia-deep dark:text-sepia">{Math.round(domain.confidence * 100)}%</span>
                        </div>
                        <div className="mt-1.5 h-[2px] bg-border overflow-hidden">
                          <div className="h-full bg-sepia" style={{ width: `${domain.confidence * 100}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <SectionKicker>Core values</SectionKicker>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {profile.values.map(value => (
                      <span key={value.name} className="px-3 py-1.5 border border-sepia text-sepia-deep dark:text-sepia font-mono text-[10px] uppercase tracking-[0.12em]">
                        {value.name}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* History */}
            {activeTab === 'history' && (
              <div>
                <SectionKicker>Price history · 24h</SectionKicker>
                <div className="mt-6 flex items-end gap-3 h-48 border-b border-border pb-0 max-w-2xl">
                  {mockPriceHistory.map((point, i) => {
                    const height = ((point.price - minPrice) / (maxPrice - minPrice)) * 100
                    return (
                      <div key={i} className="flex-1 flex flex-col items-center justify-end gap-2 h-full">
                        <div className="w-full bg-sepia hover:bg-sepia-deep dark:hover:bg-sepia transition-colors" style={{ height: `${height * 0.85}%`, minHeight: '4px' }} />
                        <span className="font-mono text-[9px] text-muted-foreground">{point.timestamp}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Traits */}
            {activeTab === 'traits' && (
              <div>
                <SectionKicker>Personality traits</SectionKicker>
                <div className="mt-4 divide-y divide-border border-y border-border max-w-2xl">
                  {profile.traits.map(trait => (
                    <div key={trait.name} className="py-3.5">
                      <div className="flex items-center justify-between font-mono text-[11.5px]">
                        <span className="text-foreground capitalize">{trait.name}</span>
                        <span className="text-sepia-deep dark:text-sepia">{trait.value}%</span>
                      </div>
                      <div className="mt-1.5 h-[2px] bg-border overflow-hidden">
                        <div className="h-full bg-sepia transition-all" style={{ width: `${trait.value}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Trading Activity */}
            <div className="mt-12 pt-10 border-t border-border">
              <SectionKicker>Auction activity</SectionKicker>
              <div className="mt-4 divide-y divide-border border-b border-border">
                {mockTrades.map(trade => (
                  <div key={trade.id} className="flex items-center justify-between py-3.5">
                    <div className="flex items-center gap-3 min-w-0">
                      {trade.type === 'buy' ? (
                        <TrendingUp className="w-4 h-4 text-success flex-none" />
                      ) : (
                        <TrendingDown className="w-4 h-4 text-danger flex-none" />
                      )}
                      <div className="min-w-0">
                        <p className="font-display text-[15px] font-medium capitalize">{trade.type === 'buy' ? 'Purchase' : 'Sale'}</p>
                        <p className="font-mono text-[10px] text-muted-foreground truncate">{trade.from} → {trade.to}</p>
                      </div>
                    </div>
                    <div className="text-right flex-none">
                      <p className="font-mono text-[12px] text-foreground">{trade.price.toFixed(2)} Idiomark</p>
                      <p className="font-mono text-[9px] text-muted-foreground">{trade.timestamp}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right — trading panel */}
          <div className="space-y-10">
            {/* Price */}
            <div className="border border-border bg-card p-6">
              <SectionKicker>Current price</SectionKicker>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-display text-4xl font-medium text-sepia-deep dark:text-sepia">{profile.price.toFixed(2)}</span>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Idiomark</span>
              </div>

              <div className="mt-5 grid grid-cols-2 divide-x divide-border border border-border font-mono text-[11px]">
                <div className="p-3">
                  <span className="block text-[9px] uppercase tracking-[0.14em] text-muted-foreground">24h change</span>
                  <p className={cn('mt-1 flex items-center gap-1', profile.change24h >= 0 ? 'text-success' : 'text-danger')}>
                    {profile.change24h >= 0 ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                    {Math.abs(profile.change24h)}%
                  </p>
                </div>
                <div className="p-3">
                  <span className="block text-[9px] uppercase tracking-[0.14em] text-muted-foreground">24h volume</span>
                  <p className="mt-1 text-foreground">{profile.volume24h} Idiomark</p>
                </div>
              </div>

              <button type="button" className="mt-5 w-full py-3 bg-primary text-primary-foreground font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] hover:opacity-90 transition-opacity">
                Buy now
              </button>
              <button type="button" className="mt-3 w-full py-3 border border-sepia font-mono text-[10px] uppercase tracking-[0.14em] text-foreground hover:bg-sepia-tint transition-colors">
                Place bid
              </button>
            </div>

            {/* Bid panel */}
            <div className="border border-border bg-card p-6">
              <SectionKicker>Place a bid</SectionKicker>
              <div className="mt-5">
                <label htmlFor="bid-amount" className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground mb-2 block">
                  Bid amount (Idiomark)
                </label>
                <div className="relative">
                  <input
                    id="bid-amount"
                    type="number"
                    step="0.01"
                    placeholder="Enter amount"
                    value={bidAmount}
                    onChange={(e) => setBidAmount(e.target.value)}
                    className="w-full px-4 py-3 bg-transparent border border-border font-mono text-base text-foreground focus:border-sepia focus:outline-none rounded-none"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 font-mono text-[10px] text-muted-foreground">Idiomark</span>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-5 gap-px bg-border border border-border">
                {[0.9, 0.95, 1, 1.05, 1.1].map(multiplier => (
                  <button
                    key={multiplier}
                    type="button"
                    onClick={() => setBidAmount((profile.price * multiplier).toFixed(2))}
                    className="py-2 bg-background hover:bg-card font-mono text-[10px] text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {(multiplier * 100).toFixed(0)}%
                  </button>
                ))}
              </div>

              <div className="mt-5 font-mono text-[11.5px]">
                <div className="flex justify-between border-b border-border py-2.5">
                  <span className="text-muted-foreground">Service fee (2.5%)</span>
                  <span className="text-foreground">{(parseFloat(bidAmount) * 0.025).toFixed(4)} Idiomark</span>
                </div>
                <div className="flex justify-between py-2.5">
                  <span className="text-muted-foreground">Total</span>
                  <span className="text-foreground font-medium">{(parseFloat(bidAmount) * 1.025).toFixed(4)} Idiomark</span>
                </div>
              </div>

              <button type="submit" className="mt-4 w-full py-3 bg-foreground text-background font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] hover:bg-sepia-deep dark:hover:bg-sepia hover:text-paper transition-colors">
                Submit bid
              </button>
            </div>

            {/* Stats */}
            <div className="border border-border bg-card p-6">
              <SectionKicker>Lot statistics</SectionKicker>
              <div className="mt-4 font-mono text-[11.5px]">
                {[
                  ['Created', profile.createdAt],
                  ['Last sale', `${profile.lastSale.toFixed(2)} Idiomark`],
                  ['Total volume', `${profile.totalVolume} Idiomark`],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between border-b border-border py-2.5">
                    <span className="text-muted-foreground">{label}</span>
                    <span className="text-foreground">{value}</span>
                  </div>
                ))}
                <div className="flex justify-between py-2.5">
                  <span className={cn('text-muted-foreground')}>7d change</span>
                  <span className={profile.change7d >= 0 ? 'text-success' : 'text-danger'}>
                    {profile.change7d >= 0 ? '+' : ''}{profile.change7d}%
                  </span>
                </div>
                <div className="flex justify-between border-t border-border pt-2.5">
                  <span className="text-muted-foreground">Total owners</span>
                  <span className="text-foreground font-medium">{profile.owners}</span>
                </div>
              </div>
            </div>

            {/* Verified */}
            <div className="border border-success p-4 flex items-center gap-4">
              <ShieldCheck className="w-6 h-6 text-success flex-none" strokeWidth={1.5} />
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-success">Verified artifact</p>
                <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">Validated by idiomark protocol</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
