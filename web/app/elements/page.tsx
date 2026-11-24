'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Footer } from '@/components/footer'
import { Navigation } from '@/components/navigation'
import { ElementIcon, type ElementSymbol, ELEMENT_CONFIGS } from '@/components/element-icon'

// Descriptions for tooltips
const ELEMENT_DESCRIPTIONS: Record<ElementSymbol, string> = {
  P: 'Core Protocol',
  Fu: 'Playground → /fun',
  H: 'Verification',
  Fn: 'Treasury',
  Lx: 'Labs',
  D: 'Developer',
  Ep: 'PEPs',
  M: 'Machine Learning',
  Gg: 'Gaming → /idiomarkg',
  V: 'Voting',
  Ff: 'Forms & Sign-up',
  L: 'Life',
  S: 'Store',
}

// Element links
const ELEMENT_LINKS: Partial<Record<ElementSymbol, string>> = {
  P: '/core',
  Fu: '/fun',
  Lx: '/labs',
  D: '/idiomarkd',
  Gg: '/idiomarkg',
  Ep: 'https://peps.docs.idiomark.org',
}

// Wrapper component with tooltip and scale effect
function ElementWithTooltip({ symbol, size }: { symbol: ElementSymbol; size?: 'xxl' | 'xl' | 'lg' }) {
  const [hovered, setHovered] = useState(false)
  const config = ELEMENT_CONFIGS[symbol]
  const isReady = config.ready !== false
  const href = ELEMENT_LINKS[symbol]

  const content = (
    <div
      className="relative transition-transform duration-300 ease-out"
      style={{ transform: hovered && isReady ? 'scale(1.15)' : 'scale(1)', zIndex: hovered ? 20 : 1 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <ElementIcon symbol={symbol} size={size || 'lg'} showName animated />

      {/* Hover tooltip */}
      <div
        className={`
          absolute -bottom-10 left-1/2 -translate-x-1/2
          px-3 py-1.5 text-xs font-mono whitespace-nowrap
          transition-all duration-300 z-10
          ${hovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 pointer-events-none'}
        `}
        style={{
          backgroundColor: config.bg,
          border: `1px solid ${config.color}40`,
          color: config.color,
        }}
      >
        {ELEMENT_DESCRIPTIONS[symbol]}
      </div>
    </div>
  )

  // Wrap in Link if href exists
  if (href && isReady) {
    return (
      <Link href={href} className="block">
        {content}
      </Link>
    )
  }

  return content
}

export default function ProtocolTablePage() {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const timer = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(timer)
  }, [])

  return (
    <div className="min-h-screen bg-[#08080A] text-[#E8E4DC] overflow-x-hidden">
      {/* Navigation */}
      <Navigation />

      {/* Background grid */}
      <div
        className="fixed inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(#C9A86C 1px, transparent 1px),
            linear-gradient(90deg, #C9A86C 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px',
        }}
      />

      {/* Gradient blobs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute top-1/4 left-1/4 w-[600px] h-[600px] rounded-full blur-[150px] opacity-[0.04]"
          style={{ background: 'radial-gradient(circle, #C9A86C 0%, transparent 70%)' }}
        />
        <div
          className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] rounded-full blur-[150px] opacity-[0.03]"
          style={{ background: 'radial-gradient(circle, #00D4FF 0%, transparent 70%)' }}
        />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-6xl mx-auto px-6 py-16">
        {/* Header */}
        <header className="text-center mb-20">
          <div
            className={`
              inline-flex items-center gap-2 px-4 py-2 mb-8
              border border-[#C9A86C]/30 bg-[#C9A86C]/5
              transition-all duration-700
              ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}
            `}
          >
            <span className="w-2 h-2 bg-[#C9A86C] rounded-full animate-pulse" />
            <span className="font-mono text-xs uppercase tracking-[0.3em] text-[#C9A86C]">
              Periodic Elements of Protocol
            </span>
          </div>

          <h1
            className={`
              text-5xl md:text-7xl font-bold mb-6
              transition-all duration-700 delay-100
              ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}
            `}
            style={{
              fontFamily: "'Crimson Pro', Georgia, serif",
              background: 'linear-gradient(135deg, #C9A86C 0%, #E8E4DC 50%, #C9A86C 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            Protocol Table
          </h1>

          <p
            className={`
              text-lg text-[#8A8A8A] max-w-xl mx-auto font-mono
              transition-all duration-700 delay-200
              ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}
            `}
          >
            The standardized elements that compose the Idiomark ecosystem.
            Each element serves a distinct purpose in the architecture.
          </p>
        </header>

        {/* Periodic Table Grid - 9 Elements Layout */}
        <div
          className={`
            relative transition-all duration-700 delay-300
            ${mounted ? 'opacity-100' : 'opacity-0'}
          `}
        >
          {/* Diamond Pattern Grid - P in center, 12 elements */}
          <div className="flex flex-col items-center gap-6 md:gap-8">
            {/* Top Row - 4 elements */}
            <div className="flex items-center justify-center gap-6 md:gap-10">
              <ElementWithTooltip symbol="Fu" size="xl" />
              <ElementWithTooltip symbol="H" size="lg" />
              <ElementWithTooltip symbol="Fn" size="lg" />
              <ElementWithTooltip symbol="S" size="lg" />
            </div>

            {/* Middle Row - P center + 2 flanking */}
            <div className="flex items-center justify-center gap-5 md:gap-8">
              <ElementWithTooltip symbol="Gg" size="lg" />
              <ElementWithTooltip symbol="P" size="xxl" />
              <ElementWithTooltip symbol="D" size="lg" />
            </div>

            {/* Lower Row - 4 elements */}
            <div className="flex items-center justify-center gap-6 md:gap-10">
              <ElementWithTooltip symbol="Lx" size="lg" />
              <ElementWithTooltip symbol="M" size="lg" />
              <ElementWithTooltip symbol="V" size="lg" />
              <ElementWithTooltip symbol="Ff" size="lg" />
            </div>

            {/* Bottom Row - 1 element centered */}
            <div className="flex items-center justify-center">
              <ElementWithTooltip symbol="L" size="lg" />
            </div>
          </div>

          {/* Legend */}
          <div
            className={`
              mt-16 p-6 border border-[#3A3A3A] bg-[#0A0C0F]/80
              transition-all duration-700 delay-500
              ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}
            `}
          >
            <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-[#6A6560] mb-4">
              Element Categories
            </h3>
            <div className="grid grid-cols-4 md:grid-cols-6 gap-4">
              {[
                { symbol: 'P' as ElementSymbol, name: 'Core', desc: 'Foundation' },
                { symbol: 'Fu' as ElementSymbol, name: 'Playground', desc: 'Hook' },
                { symbol: 'H' as ElementSymbol, name: 'Identity', desc: 'Verification' },
                { symbol: 'Fn' as ElementSymbol, name: 'Finance', desc: 'Treasury' },
                { symbol: 'D' as ElementSymbol, name: 'Developer', desc: 'Tools' },
                { symbol: 'Lx' as ElementSymbol, name: 'Labs', desc: 'R&D' },
                { symbol: 'M' as ElementSymbol, name: 'Intelligence', desc: 'ML/AI' },
                { symbol: 'Gg' as ElementSymbol, name: 'IdiomarkG', desc: 'Gaming' },
                { symbol: 'V' as ElementSymbol, name: 'Voting', desc: 'Governance' },
                { symbol: 'Ff' as ElementSymbol, name: 'Forms', desc: 'Sign-up' },
                { symbol: 'S' as ElementSymbol, name: 'Store', desc: 'Commerce' },
                { symbol: 'L' as ElementSymbol, name: 'Life', desc: 'Living' },
              ].map((cat) => {
                const config = ELEMENT_CONFIGS[cat.symbol]
                const isReady = config.ready !== false
                return (
                  <div key={cat.symbol} className="flex items-center gap-2" style={{ opacity: isReady ? 1 : 0.4 }}>
                    <ElementIcon symbol={cat.symbol} size="xs" showName={false} showNumber={false} />
                    <div>
                      <div className="text-sm font-mono" style={{ color: config.color }}>{cat.name}</div>
                      <div className="text-xs text-[#6A6560]">{cat.desc}</div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Stats */}
          <div
            className={`
              mt-8 grid grid-cols-3 gap-4 text-center
              transition-all duration-700 delay-700
              ${mounted ? 'opacity-100' : 'opacity-0'}
            `}
          >
            {[
              { value: '12', label: 'Elements' },
              { value: '12', label: 'Categories' },
              { value: '∞', label: 'Possibilities' },
            ].map((stat) => (
              <div key={stat.label} className="p-4 border border-[#2A2A2A]">
                <div className="text-3xl font-bold text-[#C9A86C]" style={{ fontFamily: "'Crimson Pro', serif" }}>
                  {stat.value}
                </div>
                <div className="text-xs font-mono text-[#6A6560] uppercase tracking-wider mt-1">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Back link */}
        <div className="mt-16 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-mono text-[#6A6560] hover:text-[#C9A86C] transition-colors"
          >
            <span className="text-lg">←</span>
            <span>Back to Protocol</span>
          </Link>
        </div>
      </div>

      {/* Decorative corner marks */}
      <div className="fixed top-4 left-4 w-8 h-8 border-t-2 border-l-2 border-[#C9A86C]/20 pointer-events-none" />
      <div className="fixed top-4 right-4 w-8 h-8 border-t-2 border-r-2 border-[#C9A86C]/20 pointer-events-none" />
      <div className="fixed bottom-4 left-4 w-8 h-8 border-b-2 border-l-2 border-[#C9A86C]/20 pointer-events-none" />
      <div className="fixed bottom-4 right-4 w-8 h-8 border-b-2 border-r-2 border-[#C9A86C]/20 pointer-events-none" />

      {/* Footer */}
      <Footer />
    </div>
  )
}
