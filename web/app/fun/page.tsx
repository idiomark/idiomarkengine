'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import Link from 'next/link'
import { FunNavigation } from '@/components/fun/fun-navigation'
import { FunLogoSVG } from '@/components/fun/fun-logo'
import { cn } from '@/lib/utils'
import {
  Sparkles, Download, Check, Share2, Terminal, MessageSquare, Target, Lightbulb,
  Zap, Users, Code2, FileText, ArrowRight, Copy, ExternalLink, Star,
  Trophy, Eye, MousePointer, Heart, GitBranch
} from 'lucide-react'
import './fun-theme.css'

type Platform = 'github' | 'twitter'
type ExportFormat = 'tavern' | 'pcp' | 'prompt' | 'markdown'

interface Personality {
  voice: { tone: { primary: string; secondary: string }; patterns: string[]; quirks: string[] }
  expertise: string[]
  communication: { style: string; frequency: string; topics: string[] }
}

interface FunResult {
  username: string
  platform: Platform
  personality: Personality
  fun: { spiciness: number; roast: string; facts: string[] }
  generated_at: string
}

const extractionPhases = [
  { text: 'Scanning public patterns...', emoji: '📡', trait: 'Patterns detected' },
  { text: 'Analyzing communication style...', emoji: '🔬', trait: 'Voice mapped' },
  { text: 'Extracting personality traits...', emoji: '🧬', trait: 'DNA sequenced' },
  { text: 'Calculating spiciness index...', emoji: '🌶️', trait: 'Heat level set' },
  { text: 'Generating insights...', emoji: '✨', trait: 'Insights ready' },
  { text: 'Manifesting profile...', emoji: '🔮', trait: 'Profile complete' },
]

const useCases = [
  {
    icon: MessageSquare,
    title: 'AI Roleplay',
    desc: 'Import to SillyTavern. Your AI twin knows how you think.',
    color: 'var(--neon-magenta)',
    code: `{
  "spec": "chara_card_v2",
  "data": {
    "name": "YourName",
    "personality": "Direct, technical, witty",
    "extensions": { "pcp": {...} }
  }
}`,
  },
  {
    icon: Code2,
    title: 'Cursor Assistant',
    desc: 'Drop the system prompt. Your IDE talks like you.',
    color: 'var(--neon-cyan)',
    code: `You are assisting a developer whose
communication style is direct and technical.
They prefer functional patterns and avoid
classes. Match their naming conventions.`,
  },
  {
    icon: Users,
    title: 'Team Dynamics',
    desc: 'Understand how teammates communicate.',
    color: 'var(--neon-lime)',
    code: `Team Analysis:
• Alice: Async-focused, detail-oriented
• Bob: Big picture, verbal processor
→ Pair on specs. Avoid standups together.`,
  },
  {
    icon: FileText,
    title: 'Content Writing',
    desc: 'AI writing assistant that matches your voice.',
    color: 'var(--gold)',
    code: `Writing Style Detected:
• Tone: Conversational but technical
• Structure: Lists over paragraphs
• Quirks: Uses em-dashes excessively

→ Generate blog posts in your voice`,
  },
]

const recentMints = [
  { username: 'torvalds', platform: 'github', spice: 89 },
  { username: 'gaearon', platform: 'github', spice: 67 },
  { username: 'sophiebits', platform: 'github', spice: 45 },
]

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
        opacity: 0.15,
      }}
    />
  )
}

export default function PCPFunPage() {
  const [phase, setPhase] = useState<'input' | 'extracting' | 'result'>('input')
  const [activeTab, setActiveTab] = useState<'profile' | 'export'>('profile')
  const [platform, setPlatform] = useState<Platform>('github')
  const [username, setUsername] = useState('')
  const [result, setResult] = useState<FunResult | null>(null)
  const [extractionIndex, setExtractionIndex] = useState(0)
  const [copied, setCopied] = useState<ExportFormat | null>(null)
  const [discoveredTraits, setDiscoveredTraits] = useState<string[]>([])
  const [mounted, setMounted] = useState(false)
  const [showUseCases, setShowUseCases] = useState(false)
  const [expandedUseCase, setExpandedUseCase] = useState<number | null>(null)
  const [showConfetti, setShowConfetti] = useState(false)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  const inputRef = useRef<HTMLInputElement>(null)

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
      const response = await fetch('http://localhost:3002/api/extract', {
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
      alert('Extraction failed. Check port 3002.')
      setPhase('input')
    }
  }

  const handleExport = async (format: ExportFormat) => {
    if (!result) return

    try {
      const response = await fetch(`http://localhost:3002/api/export/${format}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          personality: result.personality,
          fun: result.fun,
          username: result.username,
          platform: result.platform
        }),
      })

      const data = await response.json()

      let content = '', filename = '', mimeType = 'application/json'

      switch (format) {
        case 'tavern':
          content = JSON.stringify(data, null, 2)
          filename = `${result.username}-tavern-card.json`
          break
        case 'pcp':
          content = JSON.stringify(data, null, 2)
          filename = `${result.username}.pcp.json`
          break
        case 'prompt':
          content = data.prompt
          filename = `${result.username}-system-prompt.txt`
          mimeType = 'text/plain'
          break
        case 'markdown':
          content = data.markdown
          filename = data.filename || `${result.username}-pcp-profile.md`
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
      alert('Export failed.')
    }
  }

  const handleShare = async () => {
    if (!result) return
    const text = `🔮 ${result.username}'s personality: ${result.personality.voice.tone.primary}\n\nSpiciness: ${result.fun.spiciness}/100\n\n→ pcp.fun`
    if (navigator.share) {
      await navigator.share({ text })
    } else {
      await navigator.clipboard.writeText(text)
      setCopied('pcp' as ExportFormat)
      setTimeout(() => setCopied(null), 2000)
    }
  }

  const getSpiciness = (level: number) => {
    if (level < 25) return { label: 'Calm', bars: 1, color: '#00E5FF' }
    if (level < 50) return { label: 'Warm', bars: 2, color: '#00E5FF' }
    if (level < 75) return { label: 'Spicy', bars: 3, color: '#FFD700' }
    return { label: 'Volcanic', bars: 4, color: '#FF00FF' }
  }

  const confettiColors = ['var(--neon-magenta)', 'var(--neon-cyan)', 'var(--neon-lime)', 'var(--gold)']

  return (
    <div className="fun-page fun-scanlines">
      {/* Mouse glow */}
      <div
        className="fixed w-64 h-64 pointer-events-none z-0 transition-opacity duration-300"
        style={{
          left: mousePos.x - 128,
          top: mousePos.y - 128,
          background: 'radial-gradient(circle, rgba(255,0,255,0.08) 0%, transparent 70%)',
        }}
      />

      {/* Floating orbs */}
      <FloatingOrb color="var(--neon-magenta)" size={400} x={10} y={20} delay={0} />
      <FloatingOrb color="var(--neon-cyan)" size={300} x={80} y={60} delay={2} />
      <FloatingOrb color="var(--neon-lime)" size={250} x={60} y={10} delay={4} />

      {/* The Void Background */}
      <div className="fun-void" />
      <div className="fun-grid" />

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

      <FunNavigation />

      <main className="relative z-10 max-w-4xl mx-auto px-4 pt-24 pb-16 min-h-screen">

        {/* === INPUT PHASE === */}
        {phase === 'input' && (
          <div className={cn(
            "transition-all duration-700",
            mounted ? "opacity-100" : "opacity-0"
          )}>
            {/* Hero Section */}
            <div className="text-center mb-12">
              {/* Logo */}
              <div className="flex justify-center mb-6 fun-animate-manifest">
                <FunLogoSVG size={100} />
              </div>

              {/* Element Badge */}
              <div className="flex items-center justify-center gap-3 mb-6 fun-animate-manifest fun-delay-1">
                <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-[var(--neon-cyan)]">
                  Element Fu
                </span>
                <span className="text-[var(--neon-magenta)]">◆</span>
                <Link
                  href="/elements"
                  className="font-mono text-[10px] uppercase tracking-[0.3em] text-[var(--neon-cyan)] hover:text-[var(--neon-magenta)] transition-colors"
                >
                  View Ecosystem
                </Link>
              </div>

              {/* Title */}
              <h1 className="fun-title fun-title--gradient text-5xl md:text-7xl text-center mb-6 fun-animate-manifest fun-delay-1">
                Mint Personalities.
                <br />
                <span className="text-[var(--neon-cyan)]">Build Anything.</span>
              </h1>

              <p className="fun-subtitle text-center max-w-lg mx-auto mb-8 fun-animate-manifest fun-delay-2">
                Extract personality from public data. Export to AI tools.
                <br />
                <span className="text-[var(--neon-magenta)]">No accounts. Just vibes.</span>
              </p>

              {/* Main Input Card */}
              <div className="max-w-md mx-auto fun-card p-8 fun-animate-manifest fun-delay-3">
                {/* Platform Toggle */}
                <div className="flex gap-2 mb-6">
                  {[
                    { id: 'github' as Platform, label: 'GitHub', icon: '⌘' },
                    { id: 'twitter' as Platform, label: 'Twitter', icon: '✗' },
                  ].map(({ id, label, icon }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setPlatform(id)}
                      className={cn(
                        "flex-1 py-3 font-mono text-xs uppercase tracking-wider transition-all",
                        platform === id
                          ? "bg-[var(--neon-magenta)] text-[var(--void-black)]"
                          : "border border-[var(--neon-magenta)]/30 text-[var(--text-ghost)] hover:border-[var(--neon-magenta)]"
                      )}
                    >
                      {icon} {label}
                    </button>
                  ))}
                </div>

                {/* Username Input */}
                <div className="relative mb-6 group">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--neon-magenta)] font-mono text-lg">
                    @
                  </span>
                  <input
                    ref={inputRef}
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleExtract()}
                    placeholder="username"
                    className="fun-input pl-10 text-lg group-hover:border-[var(--neon-magenta)]/50 transition-colors"
                    aria-label="Enter username"
                  />
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
                    <MousePointer className="w-4 h-4 text-[var(--text-ghost)] opacity-0 group-focus-within:opacity-100 transition-opacity" />
                  </div>
                </div>

                {/* Extract Button */}
                <button
                  type="button"
                  onClick={handleExtract}
                  disabled={!username.trim()}
                  className="fun-btn fun-btn--primary w-full text-base py-4 group relative overflow-hidden"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                  {username.trim() ? (
                    <>
                      <Zap className="w-5 h-5 group-hover:scale-110 transition-transform" />
                      Extract Personality
                    </>
                  ) : (
                    'Enter a username'
                  )}
                </button>

                <p className="text-center text-[10px] text-[var(--text-ghost)] mt-4 font-mono flex items-center justify-center gap-3">
                  <span className="flex items-center gap-1">
                    <Eye className="w-3 h-3" /> Public data only
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <GitBranch className="w-3 h-3" /> Build with anyone
                  </span>
                </p>
              </div>
            </div>

            {/* Use Cases Section */}
            <div className="mt-8 fun-animate-manifest fun-delay-5">
              <div className="flex items-center justify-center gap-4 mb-8">
                <div className="h-px flex-1 bg-gradient-to-r from-transparent to-[var(--neon-magenta)]/30" />
                <button
                  type="button"
                  onClick={() => setShowUseCases(!showUseCases)}
                  className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--neon-cyan)] hover:text-[var(--neon-magenta)] transition-colors"
                >
                  <Sparkles className="w-4 h-4" />
                  What can I build?
                  <ArrowRight className={cn("w-4 h-4 transition-transform", showUseCases && "rotate-90")} />
                </button>
                <div className="h-px flex-1 bg-gradient-to-l from-transparent to-[var(--neon-magenta)]/30" />
              </div>

              {showUseCases && (
                <div className="grid md:grid-cols-2 gap-4 mb-12">
                  {useCases.map((useCase, i) => (
                    <div
                      key={useCase.title}
                      className="fun-card p-6 group cursor-pointer transition-all hover:scale-[1.02]"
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

            {/* Recently Minted */}
            <div className="mt-12 fun-animate-manifest fun-delay-6">
              <div className="flex items-center justify-center gap-4 mb-6">
                <div className="h-px flex-1 bg-gradient-to-r from-transparent to-[var(--neon-cyan)]/20" />
                <div className="flex items-center gap-2">
                  <Heart className="w-4 h-4 text-[var(--neon-pink)]" />
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-ghost)]">
                    Recently Minted
                  </span>
                </div>
                <div className="h-px flex-1 bg-gradient-to-l from-transparent to-[var(--neon-cyan)]/20" />
              </div>

              <div className="flex justify-center gap-3">
                {recentMints.map((mint) => (
                  <button
                    key={mint.username}
                    type="button"
                    onClick={() => {
                      setUsername(mint.username)
                      setPlatform(mint.platform as Platform)
                      inputRef.current?.focus()
                    }}
                    className="group px-4 py-2 border border-white/5 hover:border-[var(--neon-magenta)]/30 transition-all"
                  >
                    <span className="font-mono text-sm text-[var(--text-muted)] group-hover:text-[var(--neon-cyan)] transition-colors">
                      @{mint.username}
                    </span>
                    <div className="flex gap-0.5 mt-1 justify-center">
                      {[1, 2, 3, 4].map(bar => (
                        <div
                          key={bar}
                          className="w-1 h-2 transition-all"
                          style={{
                            backgroundColor: bar <= getSpiciness(mint.spice).bars
                              ? getSpiciness(mint.spice).color
                              : 'var(--void-surface)',
                          }}
                        />
                      ))}
                    </div>
                  </button>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* === EXTRACTION PHASE === */}
        {phase === 'extracting' && (
          <div className="flex flex-col items-center justify-center min-h-[70vh]">
            {/* Pulsing Logo */}
            <div className="fun-animate-pulse mb-12">
              <FunLogoSVG size={120} />
            </div>

            {/* Phase Text */}
            <div className="text-center mb-8">
              <p className="text-5xl mb-6 fun-animate-float">
                {extractionPhases[extractionIndex].emoji}
              </p>
              <p className="font-mono text-sm text-[var(--text-spirit)] mb-8">
                {extractionPhases[extractionIndex].text}
              </p>

              {/* Discovered Traits */}
              <div className="flex flex-wrap justify-center gap-2 max-w-md">
                {discoveredTraits.map((trait, i) => (
                  <span
                    key={i}
                    className="fun-tag fun-tag--cyan text-xs"
                    style={{ animation: 'reveal 0.3s ease-out forwards' }}
                  >
                    ✓ {trait}
                  </span>
                ))}
              </div>
            </div>

            {/* Progress Bars */}
            <div className="fun-meter">
              {extractionPhases.map((_, i) => (
                <div
                  key={i}
                  className={cn(
                    "fun-meter__bar",
                    i <= extractionIndex && "fun-meter__bar--active"
                  )}
                />
              ))}
            </div>

            {/* Username being analyzed */}
            <p className="mt-8 font-mono text-xs text-[var(--text-ghost)]">
              Analyzing <span className="text-[var(--neon-magenta)]">@{username}</span>
            </p>
          </div>
        )}

        {/* === RESULT PHASE === */}
        {phase === 'result' && result && (
          <div className="py-8">
            {/* Minted Artifact Header */}
            <div className="fun-card p-6 mb-8 fun-animate-manifest">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  {/* Profile Avatar */}
                  <div className="w-16 h-16 border-2 border-[var(--neon-magenta)] flex items-center justify-center bg-[var(--void-surface)] relative overflow-hidden group">
                    <span className="fun-title text-2xl text-[var(--neon-magenta)]">
                      {result.username.charAt(0).toUpperCase()}
                    </span>
                    <div className="absolute inset-0 bg-gradient-to-t from-[var(--neon-magenta)]/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Trophy className="w-4 h-4 text-[var(--gold)]" />
                      <p className="font-mono text-[10px] text-[var(--gold)] uppercase tracking-widest">
                        Minted Profile
                      </p>
                    </div>
                    <h2 className="fun-title text-3xl">@{result.username}</h2>
                    <p className="text-xs text-[var(--text-ghost)] font-mono mt-1">
                      {result.platform} • {new Date(result.generated_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  {/* Spiciness Meter */}
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-xs font-mono text-[var(--text-ghost)]">Spiciness</span>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4].map((bar) => (
                        <div
                          key={bar}
                          className="w-2 h-5 transition-all"
                          style={{
                            backgroundColor: bar <= getSpiciness(result.fun.spiciness).bars
                              ? getSpiciness(result.fun.spiciness).color
                              : 'var(--void-surface)',
                            boxShadow: bar <= getSpiciness(result.fun.spiciness).bars
                              ? `0 0 10px ${getSpiciness(result.fun.spiciness).color}`
                              : 'none'
                          }}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm font-mono" style={{ color: getSpiciness(result.fun.spiciness).color }}>
                    {result.fun.spiciness}% • {getSpiciness(result.fun.spiciness).label}
                  </p>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="fun-tabs mb-6 fun-animate-manifest fun-delay-1">
              <button
                type="button"
                onClick={() => setActiveTab('profile')}
                className={cn("fun-tab", activeTab === 'profile' && "fun-tab--active")}
              >
                <Sparkles className="w-4 h-4 inline mr-2" />
                Profile
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('export')}
                className={cn("fun-tab", activeTab === 'export' && "fun-tab--active")}
              >
                <Download className="w-4 h-4 inline mr-2" />
                Export
              </button>
            </div>

            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <div className="space-y-4 fun-animate-manifest fun-delay-2">
                {/* Vibe */}
                <div className="border-l-4 border-[var(--neon-magenta)] bg-[var(--neon-magenta)]/5 p-6 hover:bg-[var(--neon-magenta)]/10 transition-colors">
                  <div className="flex items-center gap-2 mb-4">
                    <Lightbulb className="w-5 h-5 text-[var(--neon-magenta)]" />
                    <span className="font-mono text-xs uppercase tracking-wider text-[var(--neon-magenta)]">Vibe</span>
                  </div>
                  <p className="text-xl leading-relaxed" style={{ fontFamily: 'var(--font-display)' }}>
                    &ldquo;{result.fun.roast}&rdquo;
                  </p>
                </div>

                {/* Patterns */}
                <div className="border-l-4 border-[var(--neon-cyan)] bg-[var(--neon-cyan)]/5 p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Target className="w-5 h-5 text-[var(--neon-cyan)]" />
                    <span className="font-mono text-xs uppercase tracking-wider text-[var(--neon-cyan)]">Patterns</span>
                  </div>
                  <div className="space-y-3">
                    {result.fun.facts.map((fact, i) => (
                      <div key={i} className="flex gap-4 group">
                        <span className="font-mono text-[var(--neon-cyan)] text-xs mt-0.5 flex-shrink-0 group-hover:scale-110 transition-transform">
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <span className="text-[var(--text-normal)]">{fact}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Expertise & Quirks */}
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="fun-card p-6 hover:border-[var(--gold)]/30 transition-colors">
                    <div className="flex items-center gap-2 mb-4">
                      <Star className="w-5 h-5 text-[var(--gold)]" />
                      <span className="font-mono text-xs uppercase tracking-wider text-[var(--gold)]">Expertise</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {result.personality.expertise.slice(0, 6).map((skill, i) => (
                        <span key={i} className="fun-tag fun-tag--gold hover:scale-105 transition-transform cursor-default">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="fun-card p-6 hover:border-[var(--neon-magenta)]/30 transition-colors">
                    <div className="flex items-center gap-2 mb-4">
                      <Sparkles className="w-5 h-5 text-[var(--neon-magenta)]" />
                      <span className="font-mono text-xs uppercase tracking-wider text-[var(--neon-magenta)]">Quirks</span>
                    </div>
                    <div className="space-y-2">
                      {result.personality.voice.quirks.slice(0, 4).map((quirk, i) => (
                        <div key={i} className="text-sm text-[var(--text-muted)] hover:text-[var(--text-normal)] transition-colors">
                          → {quirk}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Action */}
                <div className="text-center pt-6">
                  <button
                    type="button"
                    onClick={() => setActiveTab('export')}
                    className="fun-btn fun-btn--primary group"
                  >
                    <Download className="w-4 h-4 group-hover:animate-bounce" />
                    Export Profile
                  </button>
                </div>
              </div>
            )}

            {/* Export Tab */}
            {activeTab === 'export' && (
              <div className="space-y-6 fun-animate-manifest fun-delay-2">
                {/* Export Options */}
                <div className="fun-card p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="font-mono text-xs uppercase tracking-wider">Export Formats</h3>
                    <button
                      type="button"
                      onClick={handleShare}
                      className="flex items-center gap-2 text-xs text-[var(--text-ghost)] hover:text-[var(--neon-magenta)] transition-colors"
                    >
                      <Share2 className="w-4 h-4" />
                      Share
                    </button>
                  </div>

                  <div className="grid md:grid-cols-2 gap-3">
                    {[
                      {
                        format: 'tavern' as ExportFormat,
                        icon: MessageSquare,
                        label: 'SillyTavern',
                        desc: 'AI roleplay character card',
                      },
                      {
                        format: 'pcp' as ExportFormat,
                        icon: Download,
                        label: '.pcp.json',
                        desc: 'Standard protocol format',
                      },
                      {
                        format: 'prompt' as ExportFormat,
                        icon: Terminal,
                        label: 'System Prompt',
                        desc: 'For Cursor, VS Code, any LLM',
                      },
                      {
                        format: 'markdown' as ExportFormat,
                        icon: FileText,
                        label: 'Markdown',
                        desc: 'README-ready profile',
                      },
                    ].map(({ format, icon: Icon, label, desc }) => (
                      <button
                        key={format}
                        type="button"
                        onClick={() => handleExport(format)}
                        className={cn(
                          "p-4 border transition-all group text-left hover:scale-[1.02]",
                          copied === format
                            ? "border-[var(--neon-magenta)] bg-[var(--neon-magenta)]/10"
                            : "border-white/5 hover:border-[var(--neon-magenta)]/30"
                        )}
                      >
                        <div className="flex items-start gap-4">
                          <div className={cn(
                            "p-3 border transition-all",
                            copied === format
                              ? "bg-[var(--neon-magenta)] border-[var(--neon-magenta)]"
                              : "border-white/10 group-hover:border-[var(--neon-magenta)]/30 group-hover:scale-110"
                          )}>
                            {copied === format ? (
                              <Check className="w-5 h-5 text-[var(--void-black)]" />
                            ) : (
                              <Icon className="w-5 h-5 text-[var(--text-muted)]" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-mono text-sm mb-1">{label}</div>
                            <div className="text-xs text-[var(--text-ghost)]">{desc}</div>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Live Preview */}
                <div className="fun-card p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <ExternalLink className="w-4 h-4 text-[var(--neon-lime)]" />
                    <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--neon-lime)]">
                      Live Preview
                    </span>
                    <Copy className="w-3 h-3 text-[var(--text-ghost)] ml-auto cursor-pointer hover:text-[var(--neon-cyan)]" />
                  </div>
                  <pre className="text-xs text-[var(--text-muted)] font-mono overflow-x-auto whitespace-pre-wrap">
{`{
  "pcp": "1.0.0",
  "id": "pcp_${result.username.toLowerCase()}",
  "personality": {
    "voice": {
      "tone": "${result.personality.voice.tone.primary}",
      "patterns": ${JSON.stringify(result.personality.voice.patterns.slice(0, 2))}
    },
    "expertise": ${JSON.stringify(result.personality.expertise.slice(0, 3))}
  },
  "fun": {
    "spiciness": ${result.fun.spiciness}
  }
}`}
                  </pre>
                </div>

                {/* Actions */}
                <div className="flex justify-center gap-4 pt-4">
                  <button
                    type="button"
                    onClick={() => handleExport('pcp')}
                    className="fun-btn fun-btn--primary group"
                  >
                    <Download className="w-4 h-4 group-hover:animate-bounce" />
                    Download .pcp.json
                  </button>
                  <button
                    type="button"
                    onClick={() => { setPhase('input'); setResult(null); setUsername(''); }}
                    className="fun-btn group"
                  >
                    <Sparkles className="w-4 h-4 group-hover:rotate-12 transition-transform" />
                    Mint Another
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <footer className="mt-20 pt-8 border-t border-white/5">
          <div className="grid md:grid-cols-3 gap-8 text-sm mb-8">
            <div>
              <h3 className="font-mono text-[10px] text-[var(--neon-magenta)] uppercase tracking-widest mb-3">
                What is PCP-Fun?
              </h3>
              <p className="text-[var(--text-ghost)] leading-relaxed">
                A personality minting tool. Extract from public data, export to your favorite AI tools.
                No accounts, just vibes.
              </p>
            </div>
            <div>
              <h3 className="font-mono text-[10px] text-[var(--neon-cyan)] uppercase tracking-widest mb-3">
                Export Formats
              </h3>
              <ul className="text-[var(--text-ghost)] space-y-1">
                <li>• SillyTavern character cards</li>
                <li>• System prompts for Cursor/VS Code</li>
                <li>• .pcp.json protocol files</li>
                <li>• Markdown README profiles</li>
              </ul>
            </div>
            <div>
              <h3 className="font-mono text-[10px] text-[var(--neon-lime)] uppercase tracking-widest mb-3">
                Links
              </h3>
              <div className="space-y-1">
                <Link href="/" className="block text-[var(--text-ghost)] hover:text-[var(--gold)] transition-colors">
                  PCP Protocol →
                </Link>
                <Link href="/elements" className="block text-[var(--text-ghost)] hover:text-[var(--gold)] transition-colors">
                  View Ecosystem →
                </Link>
              </div>
            </div>
          </div>

          <div className="flex justify-center">
            <p className="font-mono text-[10px] text-[var(--text-ghost)]">
              Element Fu • PCP-Fun • Public data only
            </p>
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
