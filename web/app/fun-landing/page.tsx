'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { cn } from '@/lib/utils'
import {
  Zap, ArrowRight, Star, Eye, Quote, ChevronLeft, ChevronRight,
  Download, MessageSquare, ExternalLink, Sparkles, Wand2
} from 'lucide-react'

// Import all personalities from the database
import { allPersonalities, getActiveCategories, getStats } from '@/lib/personalities'

// Categories that get classical frames (dignified figures)
const classicalCategories = [
  'Historical Icons',
  'Philosophers',
  'Scientists',
  'Composers',
  'Artists & Writers',
  'Greek Pantheon',
  'Norse Pantheon',
  'Egyptian Pantheon',
  'Hindu Deities',
  'Celtic Deities',
  'Mesopotamian Gods',
  'African Orishas',
  'Pre-Columbian Deities',
  'Slavic Deities',
  'Polynesian Deities',
]

// Categories that get comic/playful frames
const comicCategories = [
  'Classic Toons',
  'Golden Age Comics',
  'Cryptids & Creatures',
  'Fairy Tale Characters',
  'Japanese Yokai',
  'Emojis',
]

// Frame style based on category
function getFrameStyle(category: string): 'classical' | 'comic' | 'zodiac' {
  if (classicalCategories.includes(category)) return 'classical'
  if (comicCategories.includes(category)) return 'comic'
  return 'zodiac' // For zodiac signs, tarot, etc.
}

// Fisher-Yates shuffle for true randomness
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

// Create a shuffled mix for variety - different each page load
const shuffledProfiles = shuffleArray(allPersonalities)
// Random showcase for SillyTavern card - different each load, prefer classical figures
const tavernShowcasePool = allPersonalities.filter(p => getFrameStyle(p.category) === 'classical')
const TAVERN_SHOWCASE = tavernShowcasePool[Math.floor(Math.random() * tavernShowcasePool.length)]

export default function FunLandingPage() {
  const [mounted, setMounted] = useState(false)
  const [activeProfile, setActiveProfile] = useState(() => Math.floor(Math.random() * shuffledProfiles.length))
  const [carouselOffset, setCarouselOffset] = useState(0)
  const [hoveredProfile, setHoveredProfile] = useState<number | null>(null)
  const carouselRef = useRef<HTMLDivElement>(null)

  const stats = getStats(allPersonalities)
  const categories = getActiveCategories(allPersonalities)
  const current = shuffledProfiles[activeProfile]
  const frameStyle = getFrameStyle(current?.category || '')

  // Group profiles by frame style for sections - use shuffledProfiles (stable, shuffled once)
  const classicalProfiles = shuffledProfiles.filter(p => getFrameStyle(p.category) === 'classical')
  const comicProfiles = shuffledProfiles.filter(p => getFrameStyle(p.category) === 'comic')
  const zodiacProfiles = shuffledProfiles.filter(p => getFrameStyle(p.category) === 'zodiac')

  // Helper to find index in shuffled array
  const findShuffledIndex = (profileId: string) => shuffledProfiles.findIndex(p => p.id === profileId)

  useEffect(() => {
    const timer = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(timer)
  }, [])

  const scrollCarousel = (direction: 'left' | 'right') => {
    if (carouselRef.current) {
      const scrollAmount = 400
      const newOffset = direction === 'left'
        ? carouselOffset + scrollAmount
        : carouselOffset - scrollAmount
      carouselRef.current.scrollTo({ left: -newOffset, behavior: 'smooth' })
      setCarouselOffset(newOffset)
    }
  }

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-[#E8E4DC] font-serif relative overflow-hidden">
      {/* Grain texture */}
      <div className="fixed inset-0 pointer-events-none z-50 opacity-[0.015]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Archive grid */}
      <div className="fixed inset-0 archive-grid opacity-[0.08] pointer-events-none" />

      {/* Subtle gold accent lines */}
      <div className="fixed top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#C9A86C]/30 to-transparent" />
      <div className="fixed bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#C9A86C]/20 to-transparent" />

      {/* Header */}
      <header className="relative z-20 flex items-center justify-between px-8 py-4 border-b border-[#C9A86C]/10">
        <div className="flex items-center gap-6">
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
              <span className="font-serif text-lg tracking-wide text-[#E8E4DC]">Personality Cabinet</span>
              <span className="hidden md:inline ml-3 text-[10px] text-[#8B8578] tracking-[0.2em] uppercase">Est. 2026</span>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-6">
          <div className="hidden md:flex items-center gap-5 text-xs text-[#8B8578] tracking-wide">
            <span className="flex items-center gap-2">
              <Star className="w-3 h-3 text-[#C9A86C]" />
              {allPersonalities.length} specimens
            </span>
            <span className="flex items-center gap-2">
              <Eye className="w-3 h-3 text-[#C9A86C]" />
              {categories.length} collections
            </span>
          </div>
          <Link
            href="/fun"
            className="group flex items-center gap-2 px-4 py-2 border border-[#C9A86C]/30 text-[#C9A86C] text-xs font-mono uppercase tracking-wider hover:border-[#C9A86C] hover:bg-[#C9A86C]/5 transition-all"
          >
            <Wand2 className="w-3.5 h-3.5" />
            Fun Tool
          </Link>
        </div>
      </header>

      <main className="relative z-10">
        {/* Hero Section */}
        <section className="relative py-24 md:py-32 px-8">
          <div className="max-w-6xl mx-auto">
            {/* Curator's introduction */}
            <div className={cn(
              "mb-16 transition-all duration-1000 delay-100",
              mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            )}>
              <p className="text-xs text-[#8B8578] tracking-[0.3em] uppercase mb-6">A Legacy Collection</p>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif font-light leading-[1.1] mb-6 max-w-3xl">
                Conversations Across
                <br />
                <span className="text-[#C9A86C] font-normal">Time Itself</span>
              </h1>
              <p className="text-lg text-[#8B8578] max-w-xl leading-relaxed font-light">
                A million years from now, a child might want to understand Beethoven&apos;s
                train of thought. These profiles are bridges—essence preserved for
                conversations yet to come.
              </p>
            </div>

            {/* Featured specimen with frame */}
            <div className={cn(
              "grid lg:grid-cols-2 gap-12 items-center transition-all duration-1000 delay-300",
              mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            )}>
              {/* Portrait with frame */}
              <div className="relative">
                {/* Frame based on style */}
                {frameStyle === 'classical' && (
                  <ClassicalFrame profile={current} mounted={mounted} />
                )}
                {frameStyle === 'comic' && (
                  <ComicFrame profile={current} mounted={mounted} />
                )}
                {frameStyle === 'zodiac' && (
                  <ZodiacFrame profile={current} mounted={mounted} />
                )}
              </div>

              {/* Specimen details */}
              <div className="space-y-6">
                <div>
                  <div className="text-[10px] text-[#8B8578] tracking-[0.2em] uppercase mb-2 font-mono">
                    SPECIMEN #{String(activeProfile + 1).padStart(3, '0')} · {current?.category}
                  </div>
                  <h2 className="text-3xl md:text-4xl font-serif mb-1 tracking-tight" style={{ color: current?.color }}>
                    {current?.name}
                  </h2>
                  <p className="text-sm text-[#8B8578]">{current?.era} · {current?.title}</p>
                </div>

                {/* Quote */}
                {current?.quote && (
                  <div className="relative pl-5 border-l border-[#C9A86C]/40">
                    <Quote className="absolute -left-2 top-0 w-3.5 h-3.5 text-[#C9A86C]" />
                    <p className="text-base italic text-[#D4D0C8] leading-relaxed">
                      {current.quote}
                    </p>
                  </div>
                )}

                {/* Voice patterns */}
                <div>
                  <div className="text-[10px] text-[#8B8578] tracking-[0.15em] uppercase mb-2.5 font-mono">Voice Patterns</div>
                  <div className="flex flex-wrap gap-1.5">
                    {current?.profile.voice.patterns.map((pattern, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 text-[11px] border border-[#C9A86C]/25 text-[#C9A86C] tracking-wide hover:border-[#C9A86C]/50 hover:bg-[#C9A86C]/5 transition-all"
                      >
                        {pattern}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Expertise */}
                <div>
                  <div className="text-[10px] text-[#8B8578] tracking-[0.15em] uppercase mb-2.5 font-mono">Domains of Knowledge</div>
                  <div className="flex flex-wrap gap-1.5">
                    {current?.profile.expertise.map((exp, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 text-[11px] tracking-wide"
                        style={{
                          borderLeft: `2px solid ${current.color}`,
                          backgroundColor: `${current.color}08`,
                          color: current.color
                        }}
                      >
                        {exp}
                      </span>
                    ))}
                  </div>
                </div>

                {/* CTA */}
                <div className="flex gap-3 pt-2">
                  <Link
                    href={`/fun?character=${current?.id}`}
                    className="group flex items-center gap-2 px-5 py-2.5 bg-[#C9A86C] text-[#0A0A0C] text-xs font-mono uppercase tracking-wider hover:bg-[#D4B87A] transition-all"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    Channel {current?.shortName}
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                  <button
                    onClick={() => setActiveProfile((activeProfile + 1) % shuffledProfiles.length)}
                    className="px-4 py-2.5 border border-[#C9A86C]/25 text-[#C9A86C] text-xs font-mono uppercase tracking-wider hover:border-[#C9A86C] hover:bg-[#C9A86C]/5 transition-all"
                  >
                    Next Specimen
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Carousel Section - Classical Gallery */}
        <section className="relative py-20 border-t border-[#C9A86C]/10">
          <div className="max-w-7xl mx-auto px-8 mb-8">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-[#8B8578] tracking-[0.3em] uppercase mb-2">The Classical Gallery</p>
                <h3 className="text-2xl font-serif">Dignified Minds Through History</h3>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => scrollCarousel('left')}
                  className="p-3 border border-[#C9A86C]/30 text-[#C9A86C] hover:border-[#C9A86C]/60 transition-colors"
                  aria-label="Scroll left"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={() => scrollCarousel('right')}
                  className="p-3 border border-[#C9A86C]/30 text-[#C9A86C] hover:border-[#C9A86C]/60 transition-colors"
                  aria-label="Scroll right"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Horizontal carousel */}
          <div
            ref={carouselRef}
            className="flex gap-6 overflow-x-auto px-8 pb-4 scrollbar-hide"
            style={{ scrollSnapType: 'x mandatory' }}
          >
            {classicalProfiles.slice(0, 20).map((profile, index) => (
              <div
                key={profile.id}
                className="flex-shrink-0 group"
                style={{ scrollSnapAlign: 'start' }}
                onMouseEnter={() => setHoveredProfile(index)}
                onMouseLeave={() => setHoveredProfile(null)}
              >
                <MiniClassicalFrame
                  profile={profile}
                  isActive={hoveredProfile === index}
                  onClick={() => setActiveProfile(findShuffledIndex(profile.id))}
                />
              </div>
            ))}
          </div>
        </section>

        {/* Comic Gallery Section */}
        <section className="relative py-20 border-t border-[#C9A86C]/10 bg-[#0C0C10]">
          <div className="max-w-7xl mx-auto px-8 mb-8">
            <div>
              <p className="text-xs text-[#8B8578] tracking-[0.3em] uppercase mb-2">The Pop Archive</p>
              <h3 className="text-2xl font-serif">Characters That Shaped Culture</h3>
            </div>
          </div>

          {/* Grid layout for comic characters */}
          <div className="max-w-7xl mx-auto px-8 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {comicProfiles.slice(0, 12).map((profile) => (
              <MiniComicFrame
                key={profile.id}
                profile={profile}
                onClick={() => setActiveProfile(findShuffledIndex(profile.id))}
              />
            ))}
          </div>
        </section>

        {/* SillyTavern Integration Section */}
        <section className="relative py-24 border-t border-[#C9A86C]/10">
          <div className="max-w-6xl mx-auto px-8">
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              {/* Explanation */}
              <div>
                <p className="text-xs text-[#8B8578] tracking-[0.3em] uppercase mb-4">Portability</p>
                <h3 className="text-3xl font-serif mb-6">
                  Take Your Profiles
                  <br />
                  <span className="text-[#C9A86C]">Everywhere</span>
                </h3>
                <p className="text-[#8B8578] leading-relaxed mb-8">
                  Every personality exports to industry-standard formats. Import into
                  SillyTavern, use as system prompts, or preserve in the PCP protocol.
                  Your conversations, your tools, your choice.
                </p>

                <div className="space-y-4">
                  {[
                    { name: 'SillyTavern', desc: 'AI roleplay character cards', format: 'chara_card_v2' },
                    { name: '.pcp.json', desc: 'Protocol-native format', format: 'PCP v1.0' },
                    { name: 'System Prompts', desc: 'Cursor, VS Code, any LLM', format: 'Plain text' },
                  ].map((item) => (
                    <div
                      key={item.name}
                      className="flex items-center justify-between p-4 border border-[#C9A86C]/10 hover:border-[#C9A86C]/30 transition-colors"
                    >
                      <div>
                        <div className="text-sm text-[#E8E4DC]">{item.name}</div>
                        <div className="text-xs text-[#8B8578]">{item.desc}</div>
                      </div>
                      <div className="text-[10px] font-mono text-[#C9A86C]/60 uppercase tracking-wider">
                        {item.format}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* SillyTavern Card Preview */}
              <div className="relative">
                <TavernCardPreview profile={TAVERN_SHOWCASE} />
              </div>
            </div>
          </div>
        </section>

        {/* Zodiac Gallery */}
        <section className="relative py-20 border-t border-[#C9A86C]/10">
          <div className="max-w-7xl mx-auto px-8 mb-8">
            <p className="text-xs text-[#8B8578] tracking-[0.3em] uppercase mb-2">Celestial Archetypes</p>
            <h3 className="text-2xl font-serif">The Zodiac Collection</h3>
          </div>

          <div className="max-w-7xl mx-auto px-8 grid grid-cols-3 md:grid-cols-6 lg:grid-cols-12 gap-3">
            {zodiacProfiles.filter(p => p.category.includes('Zodiac')).slice(0, 24).map((profile) => (
              <div
                key={profile.id}
                onClick={() => setActiveProfile(findShuffledIndex(profile.id))}
                className="group cursor-pointer text-center"
              >
                <div
                  className="aspect-square border border-[#C9A86C]/20 flex items-center justify-center mb-2 group-hover:border-[#C9A86C]/50 transition-all group-hover:scale-105"
                  style={{
                    background: `radial-gradient(circle at 50% 50%, ${profile.color}10 0%, transparent 70%)`
                  }}
                >
                  <span className="text-2xl font-serif" style={{ color: profile.color }}>
                    {profile.shortName.charAt(0)}
                  </span>
                </div>
                <div className="text-[10px] text-[#8B8578] group-hover:text-[#C9A86C] transition-colors">
                  {profile.shortName}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-[#C9A86C]/10 py-8">
          <div className="max-w-6xl mx-auto px-8">
            <div className="flex items-center justify-center gap-8 text-xs text-[#8B8578]">
              <Link href="/" className="hover:text-[#C9A86C] transition-colors">Protocol</Link>
              <Link href="/fun" className="flex items-center gap-1.5 text-[#C9A86C] hover:text-[#D4B87A] transition-colors">
                <Wand2 className="w-3 h-3" />
                Fun Tool
              </Link>
              <Link href="/elements" className="hover:text-[#C9A86C] transition-colors">Ecosystem</Link>
            </div>
          </div>
        </footer>
      </main>

      <style jsx global>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  )
}

// Classical ornate frame component
function ClassicalFrame({ profile, mounted }: { profile: any; mounted: boolean }) {
  return (
    <div className={cn(
      "relative transition-all duration-1000",
      mounted ? "opacity-100 scale-100" : "opacity-0 scale-95"
    )}>
      {/* Outer ornate frame */}
      <div className="absolute -inset-6 md:-inset-8 pointer-events-none">
        {/* Corner ornaments */}
        <div className="absolute top-0 left-0 w-16 h-16">
          <svg viewBox="0 0 64 64" className="w-full h-full text-[#C9A86C]">
            <path d="M0 64 L0 20 Q0 0 20 0 L64 0" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.6"/>
            <circle cx="12" cy="12" r="4" fill="currentColor" opacity="0.4"/>
            <path d="M0 30 Q8 30 8 22 Q8 14 16 14" fill="none" stroke="currentColor" strokeWidth="0.5" opacity="0.4"/>
          </svg>
        </div>
        <div className="absolute top-0 right-0 w-16 h-16 rotate-90">
          <svg viewBox="0 0 64 64" className="w-full h-full text-[#C9A86C]">
            <path d="M0 64 L0 20 Q0 0 20 0 L64 0" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.6"/>
            <circle cx="12" cy="12" r="4" fill="currentColor" opacity="0.4"/>
          </svg>
        </div>
        <div className="absolute bottom-0 left-0 w-16 h-16 -rotate-90">
          <svg viewBox="0 0 64 64" className="w-full h-full text-[#C9A86C]">
            <path d="M0 64 L0 20 Q0 0 20 0 L64 0" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.6"/>
            <circle cx="12" cy="12" r="4" fill="currentColor" opacity="0.4"/>
          </svg>
        </div>
        <div className="absolute bottom-0 right-0 w-16 h-16 rotate-180">
          <svg viewBox="0 0 64 64" className="w-full h-full text-[#C9A86C]">
            <path d="M0 64 L0 20 Q0 0 20 0 L64 0" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.6"/>
            <circle cx="12" cy="12" r="4" fill="currentColor" opacity="0.4"/>
          </svg>
        </div>

        {/* Inner border */}
        <div className="absolute inset-4 border border-[#C9A86C]/20" />
        <div className="absolute inset-6 border border-[#C9A86C]/10" />
      </div>

      {/* Main portrait */}
      <div className="relative aspect-[3/4] w-full max-w-sm mx-auto overflow-hidden">
        {/* Gold inner frame */}
        <div className="absolute inset-0 border-4 border-[#C9A86C]/40 z-10" />
        <div className="absolute inset-2 border border-[#C9A86C]/20 z-10" />

        {/* Image */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={profile?.image}
          alt={profile?.name}
          className="w-full h-full object-cover"
          style={{
            filter: 'sepia(15%) contrast(1.05) brightness(0.95)'
          }}
        />

        {/* Vignette overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0C]/60 via-transparent to-[#0A0A0C]/30 z-20" />

        {/* Name plate */}
        <div className="absolute bottom-0 left-0 right-0 p-6 z-30">
          <div className="bg-[#0A0A0C]/90 border border-[#C9A86C]/30 p-4">
            <div className="text-[10px] text-[#8B8578] tracking-[0.2em] uppercase mb-1">{profile?.era}</div>
            <div className="text-xl font-serif" style={{ color: profile?.color }}>{profile?.shortName}</div>
            <div className="text-xs text-[#C9A86C]/60">{profile?.title}</div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Comic book frame component
function ComicFrame({ profile, mounted }: { profile: any; mounted: boolean }) {
  return (
    <div className={cn(
      "relative transition-all duration-1000",
      mounted ? "opacity-100 scale-100" : "opacity-0 scale-95"
    )}>
      {/* Halftone dot background */}
      <div
        className="absolute -inset-4 opacity-30"
        style={{
          backgroundImage: `radial-gradient(circle, ${profile?.color}40 1px, transparent 1px)`,
          backgroundSize: '8px 8px'
        }}
      />

      {/* Comic panel border */}
      <div className="relative aspect-[3/4] w-full max-w-sm mx-auto">
        {/* Bold black frame */}
        <div className="absolute inset-0 border-4 border-[#1A1A1E] z-10" />
        <div className="absolute inset-1 border-2 border-white/20 z-10" />

        {/* Speech bubble accent */}
        <div className="absolute -top-4 -right-4 z-20">
          <div className="relative">
            <div className="w-16 h-12 bg-white rounded-full flex items-center justify-center">
              <span className="text-xs font-bold text-black uppercase" style={{ color: profile?.color }}>
                {profile?.era}
              </span>
            </div>
            <div className="absolute -bottom-2 left-4 w-3 h-3 bg-white rotate-45" />
          </div>
        </div>

        {/* Image */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={profile?.image}
          alt={profile?.name}
          className="w-full h-full object-cover"
          style={{
            filter: 'contrast(1.1) saturate(1.1)'
          }}
        />

        {/* Comic-style name plate */}
        <div className="absolute bottom-0 left-0 right-0 z-30">
          <div
            className="p-4"
            style={{
              background: `linear-gradient(to top, ${profile?.color}DD 0%, ${profile?.color}00 100%)`
            }}
          >
            <div className="text-2xl font-bold text-white uppercase tracking-wide drop-shadow-lg">
              {profile?.shortName}
            </div>
            <div className="text-xs text-white/80 uppercase tracking-wider">
              {profile?.title}
            </div>
          </div>
        </div>

        {/* POW/BANG accent corners */}
        <div className="absolute top-2 left-2 w-8 h-8 border-l-4 border-t-4 z-20" style={{ borderColor: profile?.color }} />
        <div className="absolute bottom-2 right-2 w-8 h-8 border-r-4 border-b-4 z-20" style={{ borderColor: profile?.color }} />
      </div>
    </div>
  )
}

// Zodiac frame component
function ZodiacFrame({ profile, mounted }: { profile: any; mounted: boolean }) {
  return (
    <div className={cn(
      "relative transition-all duration-1000",
      mounted ? "opacity-100 scale-100" : "opacity-0 scale-95"
    )}>
      {/* Celestial glow */}
      <div
        className="absolute -inset-8 rounded-full blur-2xl opacity-30"
        style={{ backgroundColor: profile?.color }}
      />

      {/* Circular frame */}
      <div className="relative aspect-square w-full max-w-xs mx-auto">
        {/* Outer ring */}
        <div
          className="absolute inset-0 rounded-full border-2 opacity-40"
          style={{ borderColor: profile?.color }}
        />
        <div
          className="absolute inset-3 rounded-full border opacity-20"
          style={{ borderColor: profile?.color }}
        />

        {/* Inner image container */}
        <div className="absolute inset-6 rounded-full overflow-hidden border-2 border-[#C9A86C]/30">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={profile?.image}
            alt={profile?.name}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Zodiac symbol overlay */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <span
            className="text-6xl font-serif opacity-20"
            style={{ color: profile?.color }}
          >
            {profile?.shortName.charAt(0)}
          </span>
        </div>

        {/* Name below */}
        <div className="absolute -bottom-16 left-0 right-0 text-center">
          <div className="text-xl font-serif" style={{ color: profile?.color }}>
            {profile?.shortName}
          </div>
          <div className="text-xs text-[#8B8578]">{profile?.era}</div>
        </div>
      </div>
    </div>
  )
}

// Mini classical frame for carousel
function MiniClassicalFrame({
  profile,
  isActive,
  onClick
}: {
  profile: any
  isActive: boolean
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "relative group text-left transition-all duration-300",
        isActive && "scale-105"
      )}
    >
      {/* Mini frame */}
      <div className="relative w-32 h-40 overflow-hidden">
        {/* Frame borders */}
        <div className="absolute inset-0 border-2 border-[#C9A86C]/30 z-10 transition-colors group-hover:border-[#C9A86C]/60" />
        <div className="absolute inset-1 border border-[#C9A86C]/10 z-10" />

        {/* Corner accents */}
        <div className="absolute top-0 left-0 w-3 h-3 border-t border-l border-[#C9A86C]/50 z-20" />
        <div className="absolute top-0 right-0 w-3 h-3 border-t border-r border-[#C9A86C]/50 z-20" />
        <div className="absolute bottom-0 left-0 w-3 h-3 border-b border-l border-[#C9A86C]/50 z-20" />
        <div className="absolute bottom-0 right-0 w-3 h-3 border-b border-r border-[#C9A86C]/50 z-20" />

        {/* Image */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={profile.image}
          alt={profile.name}
          className="w-full h-full object-cover transition-transform group-hover:scale-110"
          style={{ filter: 'sepia(10%)' }}
        />

        {/* Overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0C]/80 to-transparent z-20" />
      </div>

      {/* Info below */}
      <div className="mt-2 px-1">
        <div className="text-xs font-serif truncate" style={{ color: profile.color }}>
          {profile.shortName}
        </div>
        <div className="text-[10px] text-[#8B8578] truncate">{profile.era}</div>
      </div>
    </button>
  )
}

// Mini comic frame
function MiniComicFrame({ profile, onClick }: { profile: any; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="group relative text-left"
    >
      {/* Comic panel */}
      <div className="relative aspect-square overflow-hidden">
        <div className="absolute inset-0 border-3 border-[#1A1A1E] z-10" />
        <div
          className="absolute inset-1 border z-10 transition-colors"
          style={{ borderColor: `${profile.color}60` }}
        />

        {/* Image */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={profile.image}
          alt={profile.name}
          className="w-full h-full object-cover transition-all group-hover:scale-110 group-hover:saturate-125"
          style={{ filter: 'contrast(1.1)' }}
        />

        {/* Name overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-2 z-20 bg-gradient-to-t from-black/80 to-transparent">
          <div className="text-[10px] font-bold text-white uppercase truncate">
            {profile.shortName}
          </div>
        </div>
      </div>
    </button>
  )
}

// SillyTavern card preview
function TavernCardPreview({ profile }: { profile: any }) {
  if (!profile) return null

  return (
    <div className="relative">
      {/* Glow effect */}
      <div
        className="absolute -inset-4 rounded-lg blur-xl opacity-20"
        style={{ backgroundColor: profile.color }}
      />

      {/* Card container */}
      <div className="relative bg-[#1A1A1E] rounded-lg border border-[#C9A86C]/20 overflow-hidden shadow-2xl">
        {/* Card header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#C9A86C]/10">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-[#C9A86C]" />
            <span className="text-xs font-mono text-[#C9A86C]">SillyTavern Card</span>
          </div>
          <span className="text-[10px] font-mono text-[#8B8578]">chara_card_v2</span>
        </div>

        {/* Card content */}
        <div className="p-4">
          <div className="flex gap-4">
            {/* Avatar */}
            <div className="flex-shrink-0">
              <div
                className="w-20 h-20 rounded-full overflow-hidden border-2"
                style={{ borderColor: profile.color }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={profile.image}
                  alt={profile.name}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <h4 className="font-serif text-lg mb-1" style={{ color: profile.color }}>
                {profile.name}
              </h4>
              <p className="text-xs text-[#8B8578] mb-2 line-clamp-2">
                {profile.tagline}
              </p>
              <div className="flex flex-wrap gap-1">
                {profile.profile.expertise.slice(0, 3).map((exp: string, i: number) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 text-[10px] rounded"
                    style={{
                      backgroundColor: `${profile.color}20`,
                      color: profile.color
                    }}
                  >
                    {exp}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Personality preview */}
          <div className="mt-4 p-3 bg-[#0A0A0C] rounded border border-[#C9A86C]/10">
            <div className="text-[10px] text-[#8B8578] uppercase tracking-wider mb-2">Personality</div>
            <p className="text-xs text-[#D4D0C8] leading-relaxed">
              {profile.profile.voice.tone}. {profile.profile.voice.patterns.join(', ')}.
            </p>
          </div>

          {/* JSON preview */}
          <div className="mt-4 p-3 bg-[#0A0A0C] rounded border border-[#C9A86C]/10 font-mono text-[10px] text-[#8B8578] overflow-x-auto">
            <pre className="whitespace-pre-wrap">{`{
  "spec": "chara_card_v2",
  "data": {
    "name": "${profile.shortName}",
    "description": "${profile.tagline}",
    "personality": "${profile.profile.voice.tone}",
    "extensions": {
      "pcp": { "version": "1.0.0" }
    }
  }
}`}</pre>
          </div>
        </div>

        {/* Card footer */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-[#C9A86C]/10 bg-[#0A0A0C]/50">
          <div className="flex items-center gap-3">
            <span className="text-[10px] text-[#8B8578]">
              <Star className="w-3 h-3 inline mr-1 text-[#C9A86C]" />
              {profile.fun.spiciness}% Spiciness
            </span>
            <span className="text-[10px] text-[#8B8578]">
              <Eye className="w-3 h-3 inline mr-1 text-[#C9A86C]" />
              {profile.category}
            </span>
          </div>
          <button className="flex items-center gap-1 px-3 py-1.5 bg-[#C9A86C] text-[#0A0A0C] text-[10px] font-mono uppercase hover:bg-[#D4B87A] transition-colors">
            <Download className="w-3 h-3" />
            Export
          </button>
        </div>
      </div>
    </div>
  )
}
