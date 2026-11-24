'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import {
  Gamepad2, Download, Check, Share2, Terminal, Trophy, Users,
  Target, Zap, Globe, Clock, Star, Swords, Shield, Eye,
  ArrowRight, Sparkles, Bot, Crosshair, MessageCircle
} from 'lucide-react'
import './idiomarkg-theme.css'

type GamingPlatform = 'steam' | 'xbox' | 'playstation' | 'epic' | 'riot' | 'discord'
type ExportFormat = 'idiomarkg' | 'tavern' | 'prompt' | 'markdown'

// Play style archetypes
type Archetype = 'builder' | 'fighter' | 'explorer' | 'social' | 'creator'

interface PlayStyle {
  archetype: Archetype[]
  competition: number
  cooperation: number
  exploration: number
  preferred_modes: string[]
  session: {
    avg_duration_minutes: number
    preferred_time: string
    frequency: string
  }
}

interface PlatformInfo {
  platform: GamingPlatform
  account_id: string
  display_name: string
  verified: boolean
}

interface SkillRanking {
  game: string
  rank: string
  tier?: string
  percentile?: number
}

interface IdiomarkGResult {
  username: string
  platform: GamingPlatform
  play_style: PlayStyle
  platforms: {
    linked: PlatformInfo[]
    primary: string
    aggregate: {
      total_playtime_hours: number
      total_games_owned: number
      total_achievements: number
    }
  }
  achievements: {
    notable: Array<{
      game: string
      name: string
      rarity: number
    }>
    stats: Array<{
      platform: string
      total: number
      unlocked: number
    }>
  }
  skill_profile: {
    rankings: SkillRanking[]
    performance: {
      total_matches: number
      win_rate: number
    }
  }
  generated_at: string
}

const gamingPlatforms: { id: GamingPlatform; label: string; icon: string }[] = [
  { id: 'steam', label: 'Steam', icon: '🎮' },
  { id: 'xbox', label: 'Xbox', icon: '⬡' },
  { id: 'playstation', label: 'PlayStation', icon: '◗' },
  { id: 'epic', label: 'Epic', icon: '🏰' },
  { id: 'riot', label: 'Riot', icon: '⚡' },
  { id: 'discord', label: 'Discord', icon: '💬' },
]

const extractionPhases = [
  { text: 'Connecting to gaming platform...', icon: '🔌', trait: 'Connected' },
  { text: 'Analyzing play patterns...', icon: '📊', trait: 'Patterns mapped' },
  { text: 'Calculating skill metrics...', icon: '🎯', trait: 'Skills measured' },
  { text: 'Extracting achievements...', icon: '🏆', trait: 'Achievements loaded' },
  { text: 'Mapping social graph...', icon: '🌐', trait: 'Social analyzed' },
  { text: 'Building IdiomarkG profile...', icon: '🔮', trait: 'Profile complete' },
]

const useCases = [
  {
    icon: Bot,
    title: 'AI Gaming Companions',
    desc: 'NPCs that adapt to your play style.',
    color: 'var(--neon-lime)',
    code: `AI Companion Config:
• Difficulty scaling: Adaptive
• Communication: Match player tone
• Cooperation level: 85%
→ NPCs that feel like teammates`,
  },
  {
    icon: Users,
    title: 'Smart Matchmaking',
    desc: 'Match based on play style, not just rank.',
    color: 'var(--neon-cyan)',
    code: `Match Analysis:
• Playstyle compatibility: 94%
• Peak time overlap: Yes
• Communication preference: Voice
→ Better games, fewer toxic lobbies`,
  },
  {
    icon: Crosshair,
    title: 'Game Difficulty',
    desc: 'Dynamic difficulty that matches you.',
    color: 'var(--neon-purple)',
    code: `Difficulty Profile:
• Challenge seeking: High
• Frustration tolerance: Medium
• Learning rate: Fast
→ Games that stay in the flow zone`,
  },
  {
    icon: MessageCircle,
    title: 'Social Discovery',
    desc: 'Find gamers who play like you.',
    color: 'var(--heritage-gold)',
    code: `Gamer Compatibility:
• Archetype match: Explorer × 3
• Session overlap: Evenings
• Platform: Cross-play enabled
→ Your gaming squad is waiting`,
  },
]

const exampleGamers = [
  { username: 'Shroud', platform: 'steam' as GamingPlatform },
  { username: 'Ninja', platform: 'epic' as GamingPlatform },
  { username: 'Pokimane', platform: 'riot' as GamingPlatform },
]

const archetypeColors: Record<Archetype, string> = {
  builder: '#00FF88',
  fighter: '#FF4444',
  explorer: '#00E5FF',
  social: '#FFD700',
  creator: '#FF00FF',
}

const archetypeIcons: Record<Archetype, string> = {
  builder: '🏗️',
  fighter: '⚔️',
  explorer: '🧭',
  social: '👥',
  creator: '🎨',
}

// Confetti particle component
function ConfettiPiece({ delay, color }: { delay: number; color: string }) {
  const style = {
    left: `${Math.random() * 100}%`,
    animationDelay: `${delay}ms`,
    backgroundColor: color,
    transform: `rotate(${Math.random() * 360}deg)`,
  }
  return (
    <div
      className="absolute w-2 h-2 rounded-sm animate-confetti pointer-events-none"
      style={style}
    />
  )
}

// Floating orb background element
function FloatingOrb({ color, size, x, y, delay }: { color: string; size: number; x: number; y: number; delay: number }) {
  return (
    <div
      className="absolute rounded-full blur-3xl animate-float-orb pointer-events-none"
      style={{
        width: size,
        height: size,
        left: `${x}%`,
        top: `${y}%`,
        backgroundColor: color,
        animationDelay: `${delay}s`,
        opacity: 0.12,
      }}
    />
  )
}

export default function IdiomarkGPage() {
  const [phase, setPhase] = useState<'input' | 'extracting' | 'result'>('input')
  const [activeTab, setActiveTab] = useState<'profile' | 'skills' | 'export'>('profile')
  const [platform, setPlatform] = useState<GamingPlatform>('steam')
  const [username, setUsername] = useState('')
  const [result, setResult] = useState<IdiomarkGResult | null>(null)
  const [extractionIndex, setExtractionIndex] = useState(0)
  const [copied, setCopied] = useState<ExportFormat | null>(null)
  const [discoveredTraits, setDiscoveredTraits] = useState<string[]>([])
  const [mounted, setMounted] = useState(false)
  const [showUseCases, setShowUseCases] = useState(false)
  const [expandedUseCase, setExpandedUseCase] = useState<number | null>(null)
  const [showConfetti, setShowConfetti] = useState(false)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })

  // Track mouse for glow effect
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY })
    }
    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])

  useEffect(() => {
    const timer = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(timer)
  }, [])

  useEffect(() => {
    if (phase === 'extracting') {
      setDiscoveredTraits([])
      const interval = setInterval(() => {
        setExtractionIndex(prev => {
          if (prev >= extractionPhases.length - 1) return prev
          const newIndex = prev + 1
          setDiscoveredTraits(traits => [...traits, extractionPhases[newIndex].trait])
          return newIndex
        })
      }, 800)
      return () => clearInterval(interval)
    }
  }, [phase])

  const handleExtract = async () => {
    if (!username.trim()) return
    setPhase('extracting')
    setExtractionIndex(0)
    setDiscoveredTraits([])

    try {
      const response = await fetch('http://localhost:3002/api/idiomarkg/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platform, username }),
      })

      if (!response.ok) throw new Error('Extraction failed')

      const data = await response.json()
      setResult(data)
      setShowConfetti(true)
      setTimeout(() => setShowConfetti(false), 3000)
      setTimeout(() => setPhase('result'), 500)
    } catch (error) {
      console.error('Error:', error)
      // Mock data for demo
      setResult(createMockResult(username, platform))
      setShowConfetti(true)
      setTimeout(() => setShowConfetti(false), 3000)
      setTimeout(() => setPhase('result'), 500)
    }
  }

  const handleExport = async (format: ExportFormat) => {
    if (!result) return

    try {
      const response = await fetch(`http://localhost:3002/api/idiomarkg/export/${format}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(result),
      })

      const data = await response.json()

      let content = '', filename = '', mimeType = 'application/json'

      switch (format) {
        case 'tavern':
          content = JSON.stringify(data, null, 2)
          filename = `${result.username}-gamer-card.json`
          break
        case 'idiomarkg':
          content = JSON.stringify(data, null, 2)
          filename = `${result.username}.idiomarkg.json`
          break
        case 'prompt':
          content = data.prompt
          filename = `${result.username}-gaming-prompt.txt`
          mimeType = 'text/plain'
          break
        case 'markdown':
          content = data.markdown
          filename = `${result.username}-gaming-profile.md`
          mimeType = 'text/markdown'
          break
      }

      const blob = new Blob([content], { type: mimeType })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      a.click()
      URL.revokeObjectURL(url)

      setCopied(format)
      setTimeout(() => setCopied(null), 2000)
    } catch (error) {
      console.error('Export error:', error)
      alert('Export failed. API not available.')
    }
  }

  const handleShare = async () => {
    if (!result) return
    const archetypes = result.play_style.archetype.join(', ')
    const text = `🎮 ${result.username}'s Gaming DNA\n\nArchetype: ${archetypes}\nPlaytime: ${result.platforms.aggregate.total_playtime_hours}h\nWin Rate: ${Math.round(result.skill_profile.performance.win_rate * 100)}%\n\n→ docs.idiomark.org/idiomarkg`
    if (navigator.share) {
      await navigator.share({ text })
    } else {
      await navigator.clipboard.writeText(text)
      alert('Copied to clipboard!')
    }
  }

  // Helper function to create mock data for demo
  function createMockResult(user: string, plat: GamingPlatform): IdiomarkGResult {
    const archetypes: Archetype[] = ['fighter', 'explorer']
    return {
      username: user,
      platform: plat,
      play_style: {
        archetype: archetypes,
        competition: 0.75,
        cooperation: 0.6,
        exploration: 0.85,
        preferred_modes: ['competitive', 'cooperative'],
        session: {
          avg_duration_minutes: 120,
          preferred_time: 'evening',
          frequency: 'daily'
        }
      },
      platforms: {
        linked: [{ platform: plat, account_id: '12345', display_name: user, verified: true }],
        primary: plat,
        aggregate: {
          total_playtime_hours: 2847,
          total_games_owned: 156,
          total_achievements: 892
        }
      },
      achievements: {
        notable: [
          { game: 'Counter-Strike 2', name: 'Global Elite', rarity: 0.01 },
          { game: 'Apex Legends', name: 'Apex Predator', rarity: 0.005 },
          { game: 'Elden Ring', name: 'All Trophies', rarity: 0.02 }
        ],
        stats: [{ platform: plat, total: 892, unlocked: 892 }]
      },
      skill_profile: {
        rankings: [
          { game: 'CS2', rank: 'Global Elite', percentile: 99 },
          { game: 'Valorant', rank: 'Diamond 2', percentile: 85 }
        ],
        performance: {
          total_matches: 3420,
          win_rate: 0.58
        }
      },
      generated_at: new Date().toISOString()
    }
  }

  const confettiColors = ['var(--neon-lime)', 'var(--neon-cyan)', 'var(--neon-purple)', 'var(--heritage-gold)']

  return (
    <div className="idiomarkg-page">
      {/* Mouse glow */}
      <div
        className="fixed w-64 h-64 pointer-events-none z-0 transition-opacity duration-300"
        style={{
          left: mousePos.x - 128,
          top: mousePos.y - 128,
          background: 'radial-gradient(circle, rgba(0,255,136,0.06) 0%, transparent 70%)',
        }}
      />

      {/* Floating orbs */}
      <FloatingOrb color="var(--neon-lime)" size={400} x={5} y={15} delay={0} />
      <FloatingOrb color="var(--neon-cyan)" size={300} x={85} y={55} delay={2} />
      <FloatingOrb color="var(--neon-purple)" size={250} x={50} y={5} delay={4} />

      {/* Background */}
      <div className="idiomarkg-grid" />
      <div className="idiomarkg-glow" />

      {/* Confetti */}
      {showConfetti && (
        <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
          {Array.from({ length: 50 }).map((_, i) => (
            <ConfettiPiece
              key={i}
              delay={i * 30}
              color={confettiColors[i % confettiColors.length]}
            />
          ))}
        </div>
      )}

      {/* Navigation */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-[var(--void)]/90 backdrop-blur-md border-b border-[var(--neon-lime)]/20">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="idiomarkg-element w-10 h-10 flex items-center justify-center">
              <span className="font-bold text-[var(--neon-lime)]">Gg</span>
            </div>
            <span className="font-mono text-sm text-[var(--text-ghost)]">IdiomarkG</span>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            <Link href="/fun" className="font-mono text-xs text-[var(--text-ghost)] hover:text-[var(--neon-magenta)] transition-colors">
              Fun
            </Link>
            <Link href="/idiomarkd" className="font-mono text-xs text-[var(--text-ghost)] hover:text-[var(--neon-cyan)] transition-colors">
              IdiomarkD
            </Link>
            <Link href="/elements" className="font-mono text-xs text-[var(--text-ghost)] hover:text-[var(--heritage-gold)] transition-colors">
              Ecosystem
            </Link>
          </nav>

          <Link href="/" className="font-mono text-xs text-[var(--text-ghost)] hover:text-[var(--neon-lime)] transition-colors">
            ← Idiomark
          </Link>
        </div>
      </header>

      <main className="relative z-10 max-w-4xl mx-auto px-4 pt-24 pb-16 min-h-screen">

        {/* === INPUT PHASE === */}
        {phase === 'input' && (
          <div className={cn(
            "transition-all duration-700",
            mounted ? "opacity-100" : "opacity-0"
          )}>
            {/* Hero */}
            <div className="flex flex-col items-center justify-center min-h-[60vh]">
              {/* Element Badge */}
              <div className={cn(
                "flex items-center gap-2 mb-6 transition-all duration-700",
                mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              )}>
                <div className="idiomarkg-element w-16 h-16 flex items-center justify-center">
                  <span className="text-2xl font-bold text-[var(--neon-lime)]">Gg</span>
                </div>
              </div>

              {/* Title */}
              <h1 className={cn(
                "idiomarkg-title text-5xl md:text-7xl text-center mb-4 transition-all duration-700 delay-100",
                mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              )}>
                Gaming DNA
              </h1>

              <p className={cn(
                "text-center max-w-lg mb-8 text-[var(--text-muted)] transition-all duration-700 delay-200",
                mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              )}>
                Extract your gaming personality.
                <br />
                <span className="text-[var(--neon-lime)]">One profile across all platforms.</span>
              </p>

              {/* Input Card */}
              <div className={cn(
                "w-full max-w-md idiomarkg-card p-6 transition-all duration-700 delay-300",
                mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              )}>
                {/* Platform Grid */}
                <div className="grid grid-cols-3 gap-2 mb-4">
                  {gamingPlatforms.map(({ id, label, icon }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setPlatform(id)}
                      className={cn(
                        "flex items-center justify-center gap-2 py-3 font-mono text-xs transition-all",
                        platform === id
                          ? "bg-[var(--neon-lime)] text-[var(--void)] font-semibold"
                          : "border border-[var(--neon-lime)]/30 text-[var(--text-ghost)] hover:border-[var(--neon-lime)]"
                      )}
                    >
                      <span>{icon}</span>
                      <span className="hidden sm:inline">{label}</span>
                    </button>
                  ))}
                </div>

                {/* Username Input */}
                <div className="relative mb-4 group">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--neon-lime)] font-mono">@</span>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleExtract()}
                    placeholder="gamer_tag"
                    className="idiomarkg-input pl-10 group-hover:border-[var(--neon-lime)]/40 transition-colors"
                  />
                </div>

                {/* Extract Button */}
                <button
                  type="button"
                  onClick={handleExtract}
                  disabled={!username.trim()}
                  className="idiomarkg-button w-full group relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                  {username.trim() ? (
                    <>
                      <Gamepad2 className="w-4 h-4 group-hover:scale-110 transition-transform" />
                      Extract Gaming DNA
                    </>
                  ) : (
                    'Enter your gamertag'
                  )}
                </button>

                <p className="text-center text-[10px] text-[var(--text-ghost)] mt-4 font-mono">
                  Public data only • Cross-platform • No storage
                </p>
              </div>

              {/* Example Gamers */}
              <div className={cn(
                "mt-8 transition-all duration-700 delay-400",
                mounted ? "opacity-100" : "opacity-0"
              )}>
                <p className="text-center text-[10px] text-[var(--text-ghost)] uppercase tracking-widest mb-3 font-mono">
                  Try These
                </p>
                <div className="flex justify-center gap-3">
                  {exampleGamers.map((gamer) => (
                    <button
                      key={gamer.username}
                      type="button"
                      onClick={() => {
                        setUsername(gamer.username)
                        setPlatform(gamer.platform)
                      }}
                      className="px-4 py-2 border border-white/10 hover:border-[var(--neon-lime)]/30 transition-all text-xs font-mono text-[var(--text-ghost)] hover:text-[var(--neon-lime)]"
                    >
                      @{gamer.username}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Use Cases Section */}
            <div className="mt-8 transition-all duration-700 delay-500">
              <div className="flex items-center justify-center gap-4 mb-8">
                <div className="h-px flex-1 bg-gradient-to-r from-transparent to-[var(--neon-lime)]/30" />
                <button
                  type="button"
                  onClick={() => setShowUseCases(!showUseCases)}
                  className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--neon-cyan)] hover:text-[var(--neon-lime)] transition-colors"
                >
                  <Sparkles className="w-4 h-4" />
                  What can I build?
                  <ArrowRight className={cn("w-4 h-4 transition-transform", showUseCases && "rotate-90")} />
                </button>
                <div className="h-px flex-1 bg-gradient-to-l from-transparent to-[var(--neon-lime)]/30" />
              </div>

              {showUseCases && (
                <div className="grid md:grid-cols-2 gap-4 mb-12">
                  {useCases.map((useCase, i) => (
                    <div
                      key={useCase.title}
                      className="idiomarkg-card p-6 group cursor-pointer transition-all hover:scale-[1.02]"
                    >
                      <div className="flex items-start gap-4">
                        <div
                          className="p-3 border transition-all group-hover:scale-110"
                          style={{ borderColor: `${useCase.color}40` }}
                        >
                          <useCase.icon className="w-5 h-5" style={{ color: useCase.color }} />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-mono text-sm font-bold mb-1" style={{ color: useCase.color }}>
                            {useCase.title}
                          </h3>
                          <p className="text-sm text-[var(--text-muted)] mb-3">
                            {useCase.desc}
                          </p>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              setExpandedUseCase(expandedUseCase === i ? null : i)
                            }}
                            className="text-xs font-mono flex items-center gap-1 transition-colors"
                            style={{ color: useCase.color }}
                          >
                            <Eye className="w-3 h-3" />
                            {expandedUseCase === i ? 'Hide' : 'Preview'}
                            <ArrowRight className={cn(
                              "w-3 h-3 transition-transform",
                              expandedUseCase === i && "rotate-90"
                            )} />
                          </button>
                          {expandedUseCase === i && (
                            <pre
                              className="mt-3 p-3 text-[10px] font-mono leading-relaxed overflow-x-auto animate-fade-in"
                              style={{
                                backgroundColor: 'rgba(0,0,0,0.3)',
                                borderLeft: `2px solid ${useCase.color}`,
                                color: 'var(--text-muted)'
                              }}
                            >
                              {useCase.code}
                            </pre>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Feature Cards */}
            <div className={cn(
              "mt-16 grid md:grid-cols-3 gap-6 max-w-3xl mx-auto transition-all duration-700 delay-600",
              mounted ? "opacity-100" : "opacity-0"
            )}>
              {[
                { icon: Target, title: 'Play Style', desc: 'Builder, Fighter, Explorer, Social, or Creator?' },
                { icon: Trophy, title: 'Achievements', desc: 'Your rarest accomplishments across platforms' },
                { icon: Zap, title: 'Skill Profile', desc: 'Rankings, MMR, and performance metrics' },
              ].map(({ icon: Icon, title, desc }) => (
                <div key={title} className="text-center p-4 idiomarkg-card group hover:scale-105 transition-transform">
                  <Icon className="w-8 h-8 mx-auto mb-3 text-[var(--neon-lime)] group-hover:scale-110 transition-transform" />
                  <h3 className="font-mono text-sm font-semibold mb-2">{title}</h3>
                  <p className="text-xs text-[var(--text-ghost)]">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* === EXTRACTION PHASE === */}
        {phase === 'extracting' && (
          <div className="flex flex-col items-center justify-center min-h-[70vh]">
            {/* Pulsing Element */}
            <div className="idiomarkg-element w-24 h-24 flex items-center justify-center mb-8 animate-pulse">
              <span className="text-4xl font-bold text-[var(--neon-lime)]">Gg</span>
            </div>

            {/* Phase Text */}
            <div className="text-center mb-8">
              <p className="text-5xl mb-6">
                {extractionPhases[extractionIndex].icon}
              </p>
              <p className="font-mono text-sm text-[var(--text-spirit)] mb-8">
                {extractionPhases[extractionIndex].text}
              </p>

              {/* Discovered Traits */}
              <div className="flex flex-wrap justify-center gap-2 max-w-md">
                {discoveredTraits.map((trait, i) => (
                  <span
                    key={i}
                    className="idiomarkg-tag idiomarkg-tag--lime text-xs"
                    style={{ animation: 'fade-in-up 0.3s ease-out forwards' }}
                  >
                    ✓ {trait}
                  </span>
                ))}
              </div>
            </div>

            {/* Progress */}
            <div className="flex gap-2 mt-4">
              {extractionPhases.map((_, i) => (
                <div
                  key={i}
                  className={cn(
                    "w-8 h-1 transition-all",
                    i <= extractionIndex
                      ? "bg-[var(--neon-lime)] shadow-[0_0_10px_var(--neon-lime)]"
                      : "bg-[var(--void-surface)]"
                  )}
                />
              ))}
            </div>

            {/* Username being analyzed */}
            <p className="mt-8 font-mono text-xs text-[var(--text-ghost)]">
              Analyzing <span className="text-[var(--neon-lime)]">@{username}</span>
            </p>
          </div>
        )}

        {/* === RESULT PHASE === */}
        {phase === 'result' && result && (
          <div className="py-8">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Trophy className="w-4 h-4 text-[var(--heritage-gold)]" />
                  <p className="font-mono text-[10px] text-[var(--heritage-gold)] uppercase tracking-widest">
                    Gaming DNA Extracted
                  </p>
                </div>
                <h2 className="idiomarkg-title text-3xl">@{result.username}</h2>
              </div>
              <div className="text-right">
                <p className="text-sm text-[var(--text-muted)]">
                  {result.platforms.aggregate.total_playtime_hours.toLocaleString()}h played
                </p>
                <p className="text-xs text-[var(--text-ghost)]">
                  {result.platforms.aggregate.total_games_owned} games • {result.platforms.aggregate.total_achievements} achievements
                </p>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 mb-6 border-b border-white/10">
              {[
                { id: 'profile', label: 'Play Style' },
                { id: 'skills', label: 'Skills' },
                { id: 'export', label: 'Export' },
              ].map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id as typeof activeTab)}
                  className={cn(
                    "px-4 py-2 font-mono text-xs uppercase tracking-wider transition-all",
                    activeTab === id
                      ? "text-[var(--neon-lime)] border-b-2 border-[var(--neon-lime)]"
                      : "text-[var(--text-ghost)] hover:text-[var(--text-spirit)]"
                  )}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <div className="space-y-6">
                {/* Archetypes */}
                <div className="idiomarkg-card p-6">
                  <h3 className="font-mono text-xs uppercase tracking-wider text-[var(--neon-lime)] mb-4">
                    Primary Archetypes
                  </h3>
                  <div className="flex flex-wrap gap-3">
                    {result.play_style.archetype.map((arch) => (
                      <div
                        key={arch}
                        className="flex items-center gap-2 px-4 py-2 border transition-all hover:scale-105 cursor-default"
                        style={{
                          borderColor: archetypeColors[arch],
                          backgroundColor: `${archetypeColors[arch]}10`
                        }}
                      >
                        <span className="text-xl">{archetypeIcons[arch]}</span>
                        <span className="font-mono text-sm capitalize" style={{ color: archetypeColors[arch] }}>
                          {arch}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Metrics */}
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { label: 'Competition', value: result.play_style.competition, color: '#FF4444' },
                    { label: 'Cooperation', value: result.play_style.cooperation, color: '#00E5FF' },
                    { label: 'Exploration', value: result.play_style.exploration, color: '#00FF88' },
                  ].map(({ label, value, color }) => (
                    <div key={label} className="idiomarkg-card p-4 group hover:scale-105 transition-transform">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-ghost)] mb-2">
                        {label}
                      </p>
                      <div className="flex items-end gap-2">
                        <span className="text-2xl font-bold" style={{ color }}>
                          {Math.round(value * 100)}
                        </span>
                        <span className="text-xs text-[var(--text-ghost)] mb-1">%</span>
                      </div>
                      <div className="h-1 mt-2 bg-[var(--void-surface)]">
                        <div
                          className="h-full transition-all"
                          style={{ width: `${value * 100}%`, backgroundColor: color }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Session Info */}
                <div className="idiomarkg-card p-6">
                  <h3 className="font-mono text-xs uppercase tracking-wider text-[var(--neon-lime)] mb-4">
                    Gaming Habits
                  </h3>
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <Clock className="w-5 h-5 mx-auto mb-2 text-[var(--text-muted)]" />
                      <p className="text-lg font-bold">{result.play_style.session.avg_duration_minutes}</p>
                      <p className="text-xs text-[var(--text-ghost)]">min/session</p>
                    </div>
                    <div>
                      <Zap className="w-5 h-5 mx-auto mb-2 text-[var(--text-muted)]" />
                      <p className="text-lg font-bold capitalize">{result.play_style.session.frequency}</p>
                      <p className="text-xs text-[var(--text-ghost)]">frequency</p>
                    </div>
                    <div>
                      <Globe className="w-5 h-5 mx-auto mb-2 text-[var(--text-muted)]" />
                      <p className="text-lg font-bold capitalize">{result.play_style.session.preferred_time}</p>
                      <p className="text-xs text-[var(--text-ghost)]">peak time</p>
                    </div>
                  </div>
                </div>

                <div className="text-center pt-4">
                  <button
                    type="button"
                    onClick={() => setActiveTab('export')}
                    className="idiomarkg-button group"
                  >
                    <Download className="w-4 h-4 group-hover:animate-bounce" />
                    Export Gaming Profile
                  </button>
                </div>
              </div>
            )}

            {/* Skills Tab */}
            {activeTab === 'skills' && (
              <div className="space-y-6">
                {/* Rankings */}
                <div className="idiomarkg-card p-6">
                  <h3 className="font-mono text-xs uppercase tracking-wider text-[var(--neon-lime)] mb-4">
                    <Trophy className="w-4 h-4 inline mr-2" />
                    Competitive Rankings
                  </h3>
                  <div className="space-y-3">
                    {result.skill_profile.rankings.map((ranking, i) => (
                      <div key={i} className="flex items-center justify-between p-3 bg-[var(--void-surface)] group hover:bg-[var(--neon-lime)]/5 transition-colors">
                        <span className="font-mono text-sm">{ranking.game}</span>
                        <div className="flex items-center gap-4">
                          <span className="font-semibold text-[var(--neon-lime)]">{ranking.rank}</span>
                          {ranking.percentile && (
                            <span className="text-xs text-[var(--text-ghost)]">
                              Top {100 - ranking.percentile}%
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Performance Stats */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="idiomarkg-card p-6 text-center group hover:scale-105 transition-transform">
                    <Swords className="w-8 h-8 mx-auto mb-3 text-[var(--neon-lime)]" />
                    <p className="text-3xl font-bold">{result.skill_profile.performance.total_matches.toLocaleString()}</p>
                    <p className="text-xs text-[var(--text-ghost)] mt-1">Total Matches</p>
                  </div>
                  <div className="idiomarkg-card p-6 text-center group hover:scale-105 transition-transform">
                    <Shield className="w-8 h-8 mx-auto mb-3" style={{ color: result.skill_profile.performance.win_rate >= 0.5 ? '#00FF88' : '#FF4444' }} />
                    <p className="text-3xl font-bold">{Math.round(result.skill_profile.performance.win_rate * 100)}%</p>
                    <p className="text-xs text-[var(--text-ghost)] mt-1">Win Rate</p>
                  </div>
                </div>

                {/* Notable Achievements */}
                <div className="idiomarkg-card p-6">
                  <h3 className="font-mono text-xs uppercase tracking-wider text-[var(--neon-lime)] mb-4">
                    <Star className="w-4 h-4 inline mr-2" />
                    Notable Achievements
                  </h3>
                  <div className="space-y-2">
                    {result.achievements.notable.map((ach, i) => (
                      <div key={i} className="flex items-center justify-between p-3 border-l-2 border-[var(--neon-lime)] bg-[var(--void-surface)] group hover:bg-[var(--neon-lime)]/5 transition-colors">
                        <div>
                          <p className="font-mono text-sm">{ach.name}</p>
                          <p className="text-xs text-[var(--text-ghost)]">{ach.game}</p>
                        </div>
                        <span className="text-xs px-2 py-1 bg-[var(--neon-lime)]/10 text-[var(--neon-lime)]">
                          {ach.rarity < 0.01 ? 'Ultra Rare' : ach.rarity < 0.05 ? 'Rare' : 'Uncommon'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Export Tab */}
            {activeTab === 'export' && (
              <div className="space-y-6">
                <div className="idiomarkg-card p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-mono text-xs uppercase tracking-wider">Export Formats</h3>
                    <button
                      type="button"
                      onClick={handleShare}
                      className="flex items-center gap-1 text-xs text-[var(--text-ghost)] hover:text-[var(--neon-lime)] transition-colors"
                    >
                      <Share2 className="w-3 h-3" />
                      Share
                    </button>
                  </div>

                  <div className="grid md:grid-cols-2 gap-3">
                    {[
                      { format: 'idiomarkg' as ExportFormat, icon: Gamepad2, label: '.idiomarkg.json', desc: 'Standard gaming profile' },
                      { format: 'tavern' as ExportFormat, icon: Users, label: 'Gamer Card', desc: 'AI gaming companions' },
                      { format: 'prompt' as ExportFormat, icon: Terminal, label: 'System Prompt', desc: 'Game-aware AI' },
                      { format: 'markdown' as ExportFormat, icon: Download, label: 'Markdown', desc: 'Gaming resume' },
                    ].map(({ format, icon: Icon, label, desc }) => (
                      <button
                        key={format}
                        type="button"
                        onClick={() => handleExport(format)}
                        className={cn(
                          "flex items-center gap-4 p-3 border transition-all group text-left hover:scale-[1.02]",
                          copied === format
                            ? "border-[var(--neon-lime)] bg-[var(--neon-lime)]/10"
                            : "border-white/5 hover:border-[var(--neon-lime)]/30"
                        )}
                      >
                        <div className={cn(
                          "p-2 border transition-all",
                          copied === format
                            ? "bg-[var(--neon-lime)] border-[var(--neon-lime)]"
                            : "border-white/10 group-hover:border-[var(--neon-lime)]/30 group-hover:scale-110"
                        )}>
                          {copied === format ? (
                            <Check className="w-4 h-4 text-[var(--void)]" />
                          ) : (
                            <Icon className="w-4 h-4 text-[var(--text-ghost)]" />
                          )}
                        </div>
                        <div>
                          <div className="font-mono text-sm">{label}</div>
                          <div className="text-xs text-[var(--text-ghost)]">{desc}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Preview */}
                <div className="idiomarkg-card p-4">
                  <p className="font-mono text-[10px] text-[var(--text-ghost)] uppercase tracking-widest mb-3">Preview</p>
                  <pre className="text-xs text-[var(--text-spirit)] font-mono overflow-x-auto">
{`{
  "idiomark": "1.0.0",
  "extensions": {
    "idiomarkg": {
      "version": "1.0.0",
      "gaming": {
        "play_style": {
          "archetype": ${JSON.stringify(result.play_style.archetype)},
          "competition": ${result.play_style.competition}
        },
        "platforms": {
          "primary": "${result.platforms.primary}",
          "total_playtime_hours": ${result.platforms.aggregate.total_playtime_hours}
        }
      }
    }
  }
}`}
                  </pre>
                </div>

                {/* Actions */}
                <div className="text-center pt-4 flex justify-center gap-4">
                  <button
                    type="button"
                    onClick={() => handleExport('idiomarkg')}
                    className="idiomarkg-button group"
                  >
                    <Download className="w-4 h-4 group-hover:animate-bounce" />
                    Download .idiomarkg.json
                  </button>
                  <button
                    type="button"
                    onClick={() => { setPhase('input'); setResult(null); setUsername(''); }}
                    className="idiomarkg-button-secondary group"
                  >
                    <Sparkles className="w-4 h-4 group-hover:rotate-12 transition-transform" />
                    Extract Another
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <footer className="mt-20 pt-8 border-t border-white/5">
          <div className="grid md:grid-cols-2 gap-8 text-sm">
            <div>
              <h3 className="font-mono text-[10px] text-[var(--neon-lime)] uppercase tracking-widest mb-3">
                What is IdiomarkG?
              </h3>
              <p className="text-[var(--text-ghost)] leading-relaxed">
                IdiomarkG (Idiomark for Gaming) creates portable gaming identity infrastructure.
                Extract from Steam, Xbox, PlayStation, Epic, Riot, and more. One profile, any game.
              </p>
            </div>
            <div>
              <h3 className="font-mono text-[10px] text-[var(--neon-lime)] uppercase tracking-widest mb-3">
                Use Cases
              </h3>
              <p className="text-[var(--text-ghost)] leading-relaxed">
                NPC personalization, matchmaking enhancement, social discovery, and cross-platform identity.
                Build gaming-aware AI that adapts to your play style.
              </p>
            </div>
          </div>

          <div className="flex justify-center gap-6 mt-8">
            <Link href="/" className="font-mono text-xs text-[var(--text-ghost)] hover:text-[var(--heritage-gold)] transition-colors">
              Idiomark →
            </Link>
            <Link href="/fun" className="font-mono text-xs text-[var(--text-ghost)] hover:text-[var(--neon-magenta)] transition-colors">
              Idiomark-Fun →
            </Link>
            <Link href="/elements" className="font-mono text-xs text-[var(--text-ghost)] hover:text-[var(--heritage-gold)] transition-colors">
              Ecosystem →
            </Link>
          </div>
        </footer>
      </main>

      {/* Animations */}
      <style jsx global>{`
        @keyframes confetti {
          0% {
            transform: translateY(-10px) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(100vh) rotate(720deg);
            opacity: 0;
          }
        }

        @keyframes float-orb {
          0%, 100% {
            transform: translate(0, 0) scale(1);
          }
          25% {
            transform: translate(10px, -20px) scale(1.1);
          }
          50% {
            transform: translate(-10px, 10px) scale(0.95);
          }
          75% {
            transform: translate(15px, 15px) scale(1.05);
          }
        }

        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-confetti {
          animation: confetti 3s ease-out forwards;
        }

        .animate-float-orb {
          animation: float-orb 20s ease-in-out infinite;
        }

        .animate-fade-in {
          animation: fade-in 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  )
}
