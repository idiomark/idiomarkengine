'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { cn } from '@/lib/utils'
import {
  TrendingUp, BarChart3, Users, Zap, ArrowRight, ExternalLink,
  Play, Pause, Activity, Target, Layers, Globe, Shield,
  ChevronRight, Sparkles, LineChart, Wallet, Settings
} from 'lucide-react'

// Ticker animation component
function Ticker() {
  const items = [
    'PCP/USDT · 847.32 · +12.4%',
    'PERSONALITY-INDEX · 2,847 · Active',
    'MARKETS CREATED · 1,294',
    'VOLUME 24H · $2.4M',
    'PROTOCOLS · 47 Live',
  ]

  return (
    <div className="overflow-hidden border-y border-[#C9A86C]/10 py-3 bg-[#0A0A0C]/50">
      <div className="flex animate-ticker whitespace-nowrap">
        {[...items, ...items].map((item, i) => (
          <span key={i} className="mx-8 text-xs font-mono text-[#8B8578]">
            {item}
          </span>
        ))}
      </div>
    </div>
  )
}

// Metric display
function Metric({ label, value, change }: { label: string; value: string; change?: string }) {
  return (
    <div className="border border-[#C9A86C]/20 bg-[#0F0F12]/50 p-4">
      <p className="text-[10px] font-mono text-[#8B8578] uppercase tracking-wider mb-1">{label}</p>
      <p className="font-serif text-2xl text-[#E8E4DC]">{value}</p>
      {change && (
        <p className={cn(
          "text-xs font-mono mt-1",
          change.startsWith('+') ? "text-[#C9A86C]" : "text-[#8B8578]"
        )}>
          {change}
        </p>
      )}
    </div>
  )
}

// Step component
function Step({ number, title, description }: { number: number; title: string; description: string }) {
  return (
    <div className="flex gap-4 group">
      <div className="w-10 h-10 flex items-center justify-center border border-[#C9A86C]/30 text-[#C9A86C] font-mono text-sm flex-shrink-0 group-hover:bg-[#C9A86C]/10 transition-colors">
        {number}
      </div>
      <div>
        <h4 className="font-serif text-lg text-[#E8E4DC] mb-1">{title}</h4>
        <p className="text-sm text-[#8B8578] leading-relaxed">{description}</p>
      </div>
    </div>
  )
}

// Feature card
function FeatureCard({
  icon: Icon,
  title,
  description,
  accent
}: {
  icon: React.ElementType
  title: string
  description: string
  accent?: boolean
}) {
  return (
    <div className={cn(
      "border p-5 transition-all duration-300",
      accent
        ? "border-[#C9A86C]/30 bg-[#C9A86C]/5"
        : "border-[#C9A86C]/15 bg-[#0F0F12]/30 hover:border-[#C9A86C]/25"
    )}>
      <div className="w-10 h-10 flex items-center justify-center border border-[#C9A86C]/20 mb-4">
        <Icon className="w-5 h-5 text-[#C9A86C]" strokeWidth={1.5} />
      </div>
      <h3 className="font-serif text-base text-[#E8E4DC] mb-2">{title}</h3>
      <p className="text-xs text-[#8B8578] leading-relaxed">{description}</p>
    </div>
  )
}

// Protocol card
function ProtocolCard({
  name,
  type,
  status,
  volume
}: {
  name: string
  type: string
  status: 'live' | 'beta' | 'coming'
  volume?: string
}) {
  return (
    <div className="border border-[#C9A86C]/15 bg-[#0F0F12]/30 p-4 hover:border-[#C9A86C]/30 transition-colors">
      <div className="flex items-center justify-between mb-3">
        <span className="font-serif text-sm text-[#E8E4DC]">{name}</span>
        <span className={cn(
          "text-[10px] font-mono uppercase tracking-wider",
          status === 'live' && "text-[#C9A86C]",
          status === 'beta' && "text-[#D4A574]",
          status === 'coming' && "text-[#8B8578]"
        )}>
          {status}
        </span>
      </div>
      <div className="flex items-center justify-between text-xs">
        <span className="text-[#8B8578]">{type}</span>
        {volume && <span className="font-mono text-[#C9A86C]/60">{volume}</span>}
      </div>
    </div>
  )
}

// Live demo component
function LiveDemo() {
  const [isPlaying, setIsPlaying] = useState(true)
  const [price, setPrice] = useState(847.32)

  useEffect(() => {
    if (!isPlaying) return
    const interval = setInterval(() => {
      setPrice(p => p + (Math.random() - 0.48) * 2)
    }, 1500)
    return () => clearInterval(interval)
  }, [isPlaying])

  return (
    <div className="border border-[#C9A86C]/20 bg-[#0A0A0C] p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-[#C9A86C] animate-pulse" />
          <span className="text-xs font-mono text-[#C9A86C] uppercase tracking-wider">Live Preview</span>
        </div>
        <button
          type="button"
          onClick={() => setIsPlaying(!isPlaying)}
          className="p-1.5 border border-[#C9A86C]/20 hover:border-[#C9A86C]/40 transition-colors"
        >
          {isPlaying ? (
            <Pause className="w-3.5 h-3.5 text-[#C9A86C]" />
          ) : (
            <Play className="w-3.5 h-3.5 text-[#C9A86C]" />
          )}
        </button>
      </div>

      {/* Price display */}
      <div className="mb-6">
        <p className="text-[10px] font-mono text-[#8B8578] uppercase tracking-wider mb-1">PCP/USD</p>
        <p className="font-serif text-4xl text-[#E8E4DC]">
          ${price.toFixed(2)}
        </p>
        <p className={cn(
          "text-sm font-mono mt-1",
          price > 847.32 ? "text-[#C9A86C]" : "text-[#8B8578]"
        )}>
          {price > 847.32 ? '+' : ''}{(price - 847.32).toFixed(2)} ({((price - 847.32) / 847.32 * 100).toFixed(2)}%)
        </p>
      </div>

      {/* Mini chart placeholder */}
      <div className="h-24 border border-[#C9A86C]/10 flex items-end gap-1 px-2">
        {[40, 65, 45, 80, 55, 70, 50, 85, 60, 75, 55, 90, 65, 70, 80].map((h, i) => (
          <div
            key={i}
            className="flex-1 bg-[#C9A86C]/20"
            style={{ height: `${h}%` }}
          />
        ))}
      </div>

      <p className="text-[10px] font-mono text-[#8B8578] mt-3 text-center">
        Simulated market data · Updates every 1.5s
      </p>
    </div>
  )
}

export default function AMCPage() {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const timer = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(timer)
  }, [])

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-[#E8E4DC] font-['Cormorant_Garamond',serif]">
      {/* Grain overlay */}
      <div className="fixed inset-0 pointer-events-none z-50 opacity-[0.015]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`
        }}
      />

      {/* Archive grid */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.04]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(201, 168, 108, 0.5) 1px, transparent 1px),
            linear-gradient(90deg, rgba(201, 168, 108, 0.5) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px'
        }}
      />

      {/* Gold accent lines */}
      <div className="fixed top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#C9A86C]/30 to-transparent z-40" />
      <div className="fixed bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#C9A86C]/20 to-transparent z-40" />

      {/* Header */}
      <header className="relative z-30 border-b border-[#C9A86C]/10">
        <div className="max-w-6xl mx-auto px-6 md:px-8 py-5 flex items-center justify-between">
          <Link href="/" className="group flex items-center gap-3">
            <div className="relative w-10 h-10">
              <Image
                src="/brand/logos/pcp.bl.gld.png"
                alt="PCP"
                fill
                className="object-contain"
                priority
              />
            </div>
            <div>
              <span className="font-serif text-lg tracking-wide">AMC Protocol</span>
              <span className="hidden md:inline ml-3 text-[10px] text-[#8B8578] tracking-[0.2em] uppercase">Markets</span>
            </div>
          </Link>

          <nav className="flex items-center gap-6">
            <div className="hidden md:flex items-center gap-6 text-xs text-[#8B8578]">
              <Link href="/fun-landing" className="hover:text-[#C9A86C] transition-colors">Gallery</Link>
              <Link href="/fun" className="hover:text-[#C9A86C] transition-colors">Collection Room</Link>
              <Link href="/elements" className="hover:text-[#C9A86C] transition-colors">Ecosystem</Link>
            </div>
            <Link
              href="/"
              className="px-4 py-2 border border-[#C9A86C]/30 text-[#C9A86C] text-xs font-mono uppercase tracking-wider hover:border-[#C9A86C]/60 transition-colors"
            >
              Protocol Home
            </Link>
          </nav>
        </div>
      </header>

      <main className={cn(
        "relative z-10 transition-opacity duration-700",
        mounted ? "opacity-100" : "opacity-0"
      )}>
        <Ticker />

        {/* Hero */}
        <section className="py-16 md:py-24 px-6 md:px-8">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center gap-3 mb-6">
              <span className="text-xs font-mono text-[#C9A86C]/60 uppercase tracking-wider">Automated Market Creator</span>
              <span className="text-[#8B8578]/30">·</span>
              <span className="text-xs font-mono text-[#8B8578]/50">v0.1.0-alpha</span>
            </div>

            <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl leading-tight mb-6 max-w-3xl">
              Markets that understand
              <br />
              <span className="text-[#C9A86C]">human personality.</span>
            </h1>

            <p className="text-lg text-[#8B8578] max-w-xl mb-8 leading-relaxed">
              The AMC protocol creates prediction markets, trading strategies, and
              financial instruments based on PCP personality data. Trade on collective
              sentiment. Hedge against chaos.
            </p>

            <div className="flex flex-wrap gap-4">
              <Link
                href="#demo"
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#C9A86C] text-[#0A0A0C] font-mono text-sm uppercase tracking-wider hover:bg-[#D4B87A] transition-colors"
              >
                <Play className="w-4 h-4" />
                View Demo
              </Link>
              <a
                href="https://github.com/pcp-protocol/amc-protocol"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 border border-[#C9A86C]/30 font-mono text-sm text-[#C9A86C] uppercase tracking-wider hover:border-[#C9A86C]/60 transition-colors"
              >
                Read Spec
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </section>

        {/* Metrics */}
        <section className="border-y border-[#C9A86C]/10 bg-[#0F0F12]/30">
          <div className="max-w-6xl mx-auto px-6 md:px-8 py-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Metric label="Total Markets" value="1,294" change="+47 today" />
              <Metric label="24h Volume" value="$2.4M" change="+18.2%" />
              <Metric label="Active Protocols" value="47" />
              <Metric label="Personalities Indexed" value="3,247" />
            </div>
          </div>
        </section>

        {/* What is AMC */}
        <section className="py-16 md:py-20 px-6 md:px-8">
          <div className="max-w-6xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-12 items-start">
              <div>
                <div className="flex items-center gap-2 mb-6">
                  <Layers className="w-4 h-4 text-[#C9A86C]" />
                  <h2 className="text-xs font-mono text-[#C9A86C] uppercase tracking-wider">What is AMC</h2>
                </div>

                <h3 className="font-serif text-2xl md:text-3xl mb-6">
                  Personality as a tradable asset class.
                </h3>

                <div className="space-y-4 text-[#8B8578] leading-relaxed">
                  <p>
                    The Automated Market Creator (AMC) is a protocol that transforms
                    PCP personality data into financial instruments. Create prediction
                    markets on personality traits, build trading strategies based on
                    collective sentiment, or hedge against market chaos.
                  </p>
                  <p>
                    Every personality in the PCP database becomes a potential market.
                    Historical figures, tech leaders, fictional characters—all can be
                    packaged into tradable positions.
                  </p>
                </div>
              </div>

              <LiveDemo />
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="py-16 md:py-20 px-6 md:px-8 border-t border-[#C9A86C]/10">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center gap-2 mb-10">
              <Sparkles className="w-4 h-4 text-[#C9A86C]" />
              <h2 className="text-xs font-mono text-[#C9A86C] uppercase tracking-wider">Core Capabilities</h2>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              <FeatureCard
                icon={TrendingUp}
                title="Prediction Markets"
                description="Create markets on any personality trait. Will Elons tweets be more chaotic this week? Trade it."
                accent
              />
              <FeatureCard
                icon={BarChart3}
                title="Sentiment Indices"
                description="Aggregate personality data into tradable indices. The Tech Founder Index. The Chaos Index."
              />
              <FeatureCard
                icon={Target}
                title="Strategy Builder"
                description="Build automated trading strategies based on personality shifts and collective sentiment."
              />
              <FeatureCard
                icon={Users}
                title="Collective Analysis"
                description="Pool personality data from multiple sources. Better signal, smarter markets."
              />
              <FeatureCard
                icon={Wallet}
                title="Multi-Chain"
                description="Deploy on Ethereum, Solana, or any EVM chain. Your markets, your chain."
              />
              <FeatureCard
                icon={Shield}
                title="Privacy Preserved"
                description="Trade personality data without exposing individual profiles. Zero-knowledge proofs."
              />
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="py-16 md:py-20 px-6 md:px-8 bg-[#0F0F12]/30 border-y border-[#C9A86C]/10">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center gap-2 mb-10">
              <Zap className="w-4 h-4 text-[#C9A86C]" />
              <h2 className="text-xs font-mono text-[#C9A86C] uppercase tracking-wider">How It Works</h2>
            </div>

            <div className="grid md:grid-cols-2 gap-16">
              <div className="space-y-8">
                <Step
                  number={1}
                  title="Define Your Market"
                  description="Specify the personality trait, time horizon, and settlement conditions. The protocol generates oracle contracts automatically."
                />
                <Step
                  number={2}
                  title="Liquidity Pool"
                  description="AMC bootstraps liquidity using personality-weighted AMM curves. Higher chaos = higher volatility bands."
                />
                <Step
                  number={3}
                  title="Trading Opens"
                  description="Users trade positions. Price reflects collective sentiment on that personality dimension."
                />
                <Step
                  number={4}
                  title="Settlement"
                  description="Oracle resolves based on PCP data or external verification. Winners claim."
                />
              </div>

              <div className="border border-[#C9A86C]/20 bg-[#0A0A0C] p-6">
                <div className="flex items-center gap-2 mb-4 pb-3 border-b border-[#C9A86C]/10">
                  <div className="w-2 h-2 bg-[#C9A86C]" />
                  <span className="text-xs font-mono text-[#8B8578]">market-config.pcp</span>
                </div>
                <pre className="font-mono text-xs text-[#8B8578] overflow-x-auto leading-relaxed">
{`{
  "market": "chaos_index_weekly",
  "underlying": "pcp:chaos_score",
  "type": "prediction",
  "oracle": "pcp-oracle-v2",
  "settlement": {
    "condition": "chaos > 0.72",
    "resolution": 7d
  },
  "liquidity": {
    "initial": 10000,
    "curve": "personality_weighted"
  }
}`}
                </pre>
              </div>
            </div>
          </div>
        </section>

        {/* Supported Protocols */}
        <section className="py-16 md:py-20 px-6 md:px-8">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center gap-2 mb-10">
              <Globe className="w-4 h-4 text-[#C9A86C]" />
              <h2 className="text-xs font-mono text-[#C9A86C] uppercase tracking-wider">Integrated Protocols</h2>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              <ProtocolCard name="Ethereum" type="L1 Settlement" status="live" volume="$1.2M" />
              <ProtocolCard name="Solana" type="High-Speed" status="live" volume="$890K" />
              <ProtocolCard name="Arbitrum" type="L2 Scaling" status="beta" />
              <ProtocolCard name="Base" type="L2 Scaling" status="coming" />
              <ProtocolCard name="Pyth Network" type="Oracle" status="live" />
              <ProtocolCard name="Chainlink" type="Oracle" status="live" />
              <ProtocolCard name="UMA" type="Optimistic Oracle" status="beta" />
              <ProtocolCard name="Polymarket" type="Integration" status="coming" />
            </div>
          </div>
        </section>

        {/* Use Cases */}
        <section className="py-16 md:py-20 px-6 md:px-8 bg-[#0F0F12]/30 border-y border-[#C9A86C]/10">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center gap-2 mb-10">
              <Activity className="w-4 h-4 text-[#C9A86C]" />
              <h2 className="text-xs font-mono text-[#C9A86C] uppercase tracking-wider">Use Cases</h2>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              <div className="border-l-2 border-[#C9A86C]/30 pl-6">
                <h3 className="font-serif text-xl mb-3">For Traders</h3>
                <p className="text-sm text-[#8B8578] leading-relaxed mb-4">
                  Trade on personality shifts before theyre priced in. Anticipate founder
                  chaos. Hedge against CEO volatility.
                </p>
                <ul className="space-y-2 text-xs text-[#8B8578]">
                  <li className="flex items-center gap-2">
                    <ChevronRight className="w-3 h-3 text-[#C9A86C]" />
                    Volatility arbitrage
                  </li>
                  <li className="flex items-center gap-2">
                    <ChevronRight className="w-3 h-3 text-[#C9A86C]" />
                    Sentiment momentum
                  </li>
                  <li className="flex items-center gap-2">
                    <ChevronRight className="w-3 h-3 text-[#C9A86C]" />
                    Cross-market correlation
                  </li>
                </ul>
              </div>

              <div className="border-l-2 border-[#C9A86C]/30 pl-6">
                <h3 className="font-serif text-xl mb-3">For DAOs</h3>
                <p className="text-sm text-[#8B8578] leading-relaxed mb-4">
                  Governance based on reputation-weighted personality. Delegate voting
                  power to the most trusted voices.
                </p>
                <ul className="space-y-2 text-xs text-[#8B8578]">
                  <li className="flex items-center gap-2">
                    <ChevronRight className="w-3 h-3 text-[#C9A86C]" />
                    Reputation scoring
                  </li>
                  <li className="flex items-center gap-2">
                    <ChevronRight className="w-3 h-3 text-[#C9A86C]" />
                    Delegation markets
                  </li>
                  <li className="flex items-center gap-2">
                    <ChevronRight className="w-3 h-3 text-[#C9A86C]" />
                    Influence indices
                  </li>
                </ul>
              </div>

              <div className="border-l-2 border-[#C9A86C]/30 pl-6">
                <h3 className="font-serif text-xl mb-3">For Creators</h3>
                <p className="text-sm text-[#8B8578] leading-relaxed mb-4">
                  Monetize your personality. Let fans trade on your next move. Create
                  prediction markets around your content.
                </p>
                <ul className="space-y-2 text-xs text-[#8B8578]">
                  <li className="flex items-center gap-2">
                    <ChevronRight className="w-3 h-3 text-[#C9A86C]" />
                    Creator markets
                  </li>
                  <li className="flex items-center gap-2">
                    <ChevronRight className="w-3 h-3 text-[#C9A86C]" />
                    Fan engagement
                  </li>
                  <li className="flex items-center gap-2">
                    <ChevronRight className="w-3 h-3 text-[#C9A86C]" />
                    Revenue sharing
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section id="demo" className="py-16 md:py-24 px-6 md:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="font-serif text-3xl md:text-4xl mb-4">
              Ready to create your first market?
            </h2>
            <p className="text-[#8B8578] mb-8">
              AMC is in alpha. Join the testnet, create a market, help us build the
              future of personality-driven finance.
            </p>

            <div className="flex flex-wrap justify-center gap-4">
              <Link
                href="https://github.com/pcp-protocol/amc-protocol"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#C9A86C] text-[#0A0A0C] font-mono text-sm uppercase tracking-wider hover:bg-[#D4B87A] transition-colors"
              >
                <Settings className="w-4 h-4" />
                Get Started
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/fun-landing"
                className="inline-flex items-center gap-2 px-6 py-3 border border-[#C9A86C]/30 text-[#C9A86C] font-mono text-sm uppercase tracking-wider hover:border-[#C9A86C]/60 transition-colors"
              >
                View Gallery
              </Link>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-[#C9A86C]/10 py-8 px-6 md:px-8">
          <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-xs text-[#8B8578]">
              AMC Protocol · A PCP Ecosystem Project
            </p>
            <div className="flex items-center gap-6 text-xs text-[#8B8578]">
              <Link href="/" className="hover:text-[#C9A86C] transition-colors">PCP Protocol</Link>
              <Link href="/fun-landing" className="hover:text-[#C9A86C] transition-colors">Gallery</Link>
              <Link href="/elements" className="hover:text-[#C9A86C] transition-colors">Ecosystem</Link>
            </div>
          </div>
        </footer>
      </main>

      {/* Animations */}
      <style jsx global>{`
        @keyframes ticker {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-ticker {
          animation: ticker 30s linear infinite;
        }
      `}</style>
    </div>
  )
}
