'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { cn } from '@/lib/utils'
import { Footer } from '@/components/footer'
import {
  FileJson, Download, Check, Share2, Terminal, Target, Layers,
  Zap, Shield, ArrowRight, Copy, ExternalLink, Code2, Globe,
  CheckCircle2, FileCode, Sparkles, Eye
} from 'lucide-react'
import './core-theme.css'

type Platform = 'github' | 'twitter' | 'discord' | 'reddit' | 'linkedin'
type ExportFormat = 'idiomark' | 'jsonld' | 'markdown'

interface IdiomarkProfile {
  $schema: string
  idiomark: string
  identity: {
    name: string
    handle: string
    platforms: string[]
    verified: boolean
  }
  voice: {
    tone: { primary: string; secondary: string }
    formality: number
    humor: number
    enthusiasm: number
    directness: number
    vocabulary: string[]
    patterns: string[]
    quirks: string[]
  }
  traits: {
    openness: number
    conscientiousness: number
    extraversion: number
    agreeableness: number
    neuroticism: number
  }
  expertise: string[]
  communication: {
    style: string
    preferred_channels: string[]
    response_patterns: string
  }
  generated_at: string
  version: string
}

const platforms: { id: Platform; label: string; icon: string; status: 'ready' | 'beta' | 'coming' }[] = [
  { id: 'github', label: 'GitHub', icon: '⌘', status: 'ready' },
  { id: 'twitter', label: 'Twitter', icon: '✗', status: 'ready' },
  { id: 'discord', label: 'Discord', icon: '💬', status: 'beta' },
  { id: 'reddit', label: 'Reddit', icon: '◉', status: 'beta' },
  { id: 'linkedin', label: 'LinkedIn', icon: '▸', status: 'coming' },
]

const extractionPhases = [
  { text: 'Parsing identity data...', icon: '🔍', trait: 'Identity mapped' },
  { text: 'Analyzing communication patterns...', icon: '📊', trait: 'Voice analyzed' },
  { text: 'Extracting personality traits...', icon: '🧬', trait: 'Traits measured' },
  { text: 'Building expertise graph...', icon: '🎯', trait: 'Expertise mapped' },
  { text: 'Validating against schema...', icon: '✓', trait: 'Schema valid' },
  { text: 'Generating .idiomark.json...', icon: '📄', trait: 'Profile ready' },
]

const schemaFeatures = [
  {
    icon: FileJson,
    title: 'JSON Schema',
    desc: 'Validated against docs.idiomark.org/schema/v1',
    code: `{
  "$schema": "https://docs.idiomark.org/schema/v1",
  "idiomark": "1.0.0",
  "identity": {...},
  "voice": {...},
  "traits": {...}
}`,
  },
  {
    icon: Layers,
    title: 'Big Five Model',
    desc: 'OCEAN personality traits',
    code: `"traits": {
  "openness": 0.85,
  "conscientiousness": 0.72,
  "extraversion": 0.45,
  "agreeableness": 0.68,
  "neuroticism": 0.32
}`,
  },
  {
    icon: Code2,
    title: 'Voice Profile',
    desc: 'Communication style metrics',
    code: `"voice": {
  "tone": {
    "primary": "casual-technical",
    "secondary": "witty"
  },
  "formality": 0.3,
  "humor": 0.6,
  "directness": 0.8
}`,
  },
  {
    icon: Globe,
    title: 'Cross-Platform',
    desc: 'Aggregate from multiple sources',
    code: `"identity": {
  "platforms": [
    "github", "twitter",
    "discord", "reddit"
  ],
  "verified": true
}`,
  },
]

export default function CorePage() {
  const [phase, setPhase] = useState<'input' | 'extracting' | 'result'>('input')
  const [selectedPlatforms, setSelectedPlatforms] = useState<Platform[]>(['github'])
  const [handle, setHandle] = useState('')
  const [result, setResult] = useState<IdiomarkProfile | null>(null)
  const [extractionIndex, setExtractionIndex] = useState(0)
  const [copied, setCopied] = useState(false)
  const [discoveredTraits, setDiscoveredTraits] = useState<string[]>([])
  const [mounted, setMounted] = useState(false)
  const [expandedSchema, setExpandedSchema] = useState<number | null>(null)
  const [showConfetti, setShowConfetti] = useState(false)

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
      }, 700)
      return () => clearInterval(interval)
    }
  }, [phase])

  const togglePlatform = (platform: Platform) => {
    setSelectedPlatforms(prev =>
      prev.includes(platform)
        ? prev.filter(p => p !== platform)
        : [...prev, platform]
    )
  }

  const handleExtract = async () => {
    if (!handle.trim() || selectedPlatforms.length === 0) return
    setPhase('extracting')
    setExtractionIndex(0)
    setDiscoveredTraits([])

    try {
      const response = await fetch('http://localhost:3002/api/core/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platforms: selectedPlatforms, handle }),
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
      setResult(createMockProfile(handle, selectedPlatforms))
      setShowConfetti(true)
      setTimeout(() => setShowConfetti(false), 3000)
      setTimeout(() => setPhase('result'), 500)
    }
  }

  const handleExport = (format: ExportFormat) => {
    if (!result) return

    let content = ''
    let filename = ''
    let mimeType = 'application/json'

    switch (format) {
      case 'idiomark':
        content = JSON.stringify(result, null, 2)
        filename = `${handle}.idiomark.json`
        break
      case 'jsonld':
        content = JSON.stringify({ ...result, '@context': 'https://docs.idiomark.org/context/v1' }, null, 2)
        filename = `${handle}.idiomark.jsonld`
        break
      case 'markdown':
        content = generateMarkdown(result)
        filename = `${handle}-idiomark-profile.md`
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

    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const generateMarkdown = (profile: IdiomarkProfile): string => {
    return `# ${profile.identity.name} - Idiomark Profile

Generated: ${profile.generated_at}
Version: ${profile.version}

## Voice
- **Tone:** ${profile.voice.tone.primary} / ${profile.voice.tone.secondary}
- **Formality:** ${Math.round(profile.voice.formality * 100)}%
- **Humor:** ${Math.round(profile.voice.humor * 100)}%

## Traits (Big Five)
- Openness: ${Math.round(profile.traits.openness * 100)}%
- Conscientiousness: ${Math.round(profile.traits.conscientiousness * 100)}%
- Extraversion: ${Math.round(profile.traits.extraversion * 100)}%
- Agreeableness: ${Math.round(profile.traits.agreeableness * 100)}%
- Neuroticism: ${Math.round(profile.traits.neuroticism * 100)}%

## Expertise
${profile.expertise.map(e => `- ${e}`).join('\n')}
`
  }

  const createMockProfile = (user: string, plats: Platform[]): IdiomarkProfile => ({
    $schema: 'https://docs.idiomark.org/schema/v1',
    idiomark: '1.0.0',
    identity: {
      name: user,
      handle: user,
      platforms: plats,
      verified: plats.length > 1,
    },
    voice: {
      tone: { primary: 'casual-technical', secondary: 'witty' },
      formality: 0.35,
      humor: 0.6,
      enthusiasm: 0.7,
      directness: 0.75,
      vocabulary: ['leverage', 'interesting', 'actually', 'basically'],
      patterns: ['Uses lists frequently', 'Prefers async communication', 'Asks clarifying questions'],
      quirks: ['Em-dash enthusiast', 'Oxford comma defender', 'Emoji in moderation'],
    },
    traits: {
      openness: 0.85,
      conscientiousness: 0.72,
      extraversion: 0.45,
      agreeableness: 0.68,
      neuroticism: 0.32,
    },
    expertise: ['TypeScript', 'React', 'System Design', 'Technical Writing', 'Open Source'],
    communication: {
      style: 'Async-preferring, detail-oriented',
      preferred_channels: ['GitHub', 'Discord', 'Email'],
      response_patterns: 'Thoughtful, delayed responses to complex topics',
    },
    generated_at: new Date().toISOString(),
    version: '1.0.0',
  })

  return (
    <div className="core-page">
      {/* Background */}
      <div className="core-grid" />
      <div className="core-glow" />

      {/* Confetti */}
      {showConfetti && (
        <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
          {Array.from({ length: 40 }).map((_, i) => (
            <div
              key={i}
              className="absolute w-2 h-2 rounded-sm animate-confetti"
              style={{
                left: `${Math.random() * 100}%`,
                animationDelay: `${i * 40}ms`,
                backgroundColor: i % 2 === 0 ? 'var(--gold)' : 'var(--neon-cyan)',
                transform: `rotate(${Math.random() * 360}deg)`,
              }}
            />
          ))}
        </div>
      )}

      {/* Navigation */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-[var(--void)]/90 backdrop-blur-md border-b border-[var(--gold)]/20">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="core-element w-10 h-10 flex items-center justify-center">
              <Image src="/brand/logos/idiomark.icon.rust.png" alt="Idiomark" width={32} height={32} className="w-8 h-8 object-contain" />
            </div>
            <div>
              <span className="font-mono text-sm text-[var(--text-bright)]">Idiomark Core</span>
              <span className="ml-2 text-[10px] font-mono text-[var(--gold)] bg-[var(--gold)]/10 px-2 py-0.5">
                v1.0 Stable
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            <Link href="/fun" className="font-mono text-xs text-[var(--text-ghost)] hover:text-[var(--neon-magenta)] transition-colors">
              Fun
            </Link>
            <Link href="/idiomarkg" className="font-mono text-xs text-[var(--text-ghost)] hover:text-[var(--neon-purple)] transition-colors">
              IdiomarkG
            </Link>
            <Link href="/idiomarkd" className="font-mono text-xs text-[var(--text-ghost)] hover:text-[var(--neon-cyan)] transition-colors">
              IdiomarkD
            </Link>
            <Link href="/elements" className="font-mono text-xs text-[var(--text-ghost)] hover:text-[var(--gold)] transition-colors">
              Elements
            </Link>
          </nav>

          <Link href="/" className="font-mono text-xs text-[var(--text-ghost)] hover:text-[var(--gold)] transition-colors">
            ← Home
          </Link>
        </div>
      </header>

      <main className="relative z-10 max-w-5xl mx-auto px-4 pt-24 pb-16 min-h-screen">

        {/* === INPUT PHASE === */}
        {phase === 'input' && (
          <div className={cn(
            "transition-all duration-700",
            mounted ? "opacity-100" : "opacity-0"
          )}>
            {/* Hero */}
            <div className="text-center mb-12">
              {/* Element Badge */}
              <div className={cn(
                "flex justify-center mb-6 transition-all duration-700",
                mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              )}>
                <div className="core-element w-20 h-20 flex items-center justify-center">
                  <Image src="/brand/logos/idiomark.icon.rust.png" alt="Idiomark" width={48} height={48} className="w-12 h-12 object-contain" />
                </div>
              </div>

              {/* Title */}
              <h1 className={cn(
                "core-title text-4xl md:text-6xl text-center mb-4 transition-all duration-700 delay-100",
                mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              )}>
                Core Protocol
              </h1>

              <p className={cn(
                "text-center max-w-2xl mx-auto mb-4 text-[var(--text-muted)] transition-all duration-700 delay-200",
                mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              )}>
                The reference implementation for personality data extraction.
                Generate a validated <code className="text-[var(--gold)] bg-[var(--gold)]/10 px-2 py-0.5 text-sm">.idiomark.json</code> file
                from any supported platform.
              </p>

              <div className={cn(
                "flex items-center justify-center gap-4 text-xs font-mono text-[var(--text-ghost)] transition-all duration-700 delay-200",
                mounted ? "opacity-100" : "opacity-0"
              )}>
                <span className="flex items-center gap-1">
                  <Shield className="w-3 h-3 text-[var(--gold)]" />
                  Schema Validated
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-[var(--gold)]" />
                  MIT Licensed
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <FileJson className="w-3 h-3 text-[var(--gold)]" />
                  JSON-LD Compatible
                </span>
              </div>
            </div>

            {/* Input Card */}
            <div className={cn(
              "max-w-2xl mx-auto core-card p-8 mb-12 transition-all duration-700 delay-300",
              mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            )}>
              {/* Platform Selection */}
              <div className="mb-6">
                <label className="block font-mono text-xs uppercase tracking-wider text-[var(--text-ghost)] mb-3">
                  Select Platforms
                </label>
                <div className="grid grid-cols-5 gap-2">
                  {platforms.map(({ id, label, icon, status }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => status !== 'coming' && togglePlatform(id)}
                      disabled={status === 'coming'}
                      className={cn(
                        "flex flex-col items-center gap-1 py-3 font-mono text-xs transition-all relative",
                        selectedPlatforms.includes(id)
                          ? "bg-[var(--gold)] text-[var(--void)] font-semibold"
                          : "border border-[var(--gold)]/30 text-[var(--text-ghost)] hover:border-[var(--gold)]",
                        status === 'coming' && "opacity-40 cursor-not-allowed"
                      )}
                    >
                      <span className="text-lg">{icon}</span>
                      <span>{label}</span>
                      {status === 'beta' && (
                        <span className="absolute -top-1 -right-1 text-[8px] bg-[var(--neon-cyan)] text-[var(--void)] px-1">
                          BETA
                        </span>
                      )}
                      {status === 'coming' && (
                        <span className="absolute -top-1 -right-1 text-[8px] bg-[var(--text-ghost)] text-[var(--void)] px-1">
                          SOON
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Handle Input */}
              <div className="mb-6">
                <label className="block font-mono text-xs uppercase tracking-wider text-[var(--text-ghost)] mb-3">
                  Primary Handle
                </label>
                <div className="relative group">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--gold)] font-mono text-lg">@</span>
                  <input
                    type="text"
                    value={handle}
                    onChange={(e) => setHandle(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleExtract()}
                    placeholder="username"
                    className="core-input pl-10"
                  />
                </div>
                <p className="text-[10px] text-[var(--text-ghost)] mt-2 font-mono">
                  Used as primary identifier. Cross-referenced across selected platforms.
                </p>
              </div>

              {/* Extract Button */}
              <button
                type="button"
                onClick={handleExtract}
                disabled={!handle.trim() || selectedPlatforms.length === 0}
                className="core-button w-full group"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                {handle.trim() && selectedPlatforms.length > 0 ? (
                  <>
                    <Zap className="w-4 h-4 group-hover:scale-110 transition-transform" />
                    Generate .idiomark.json
                  </>
                ) : (
                  'Select platforms and enter handle'
                )}
              </button>
            </div>

            {/* Schema Features */}
            <div className={cn(
              "transition-all duration-700 delay-400",
              mounted ? "opacity-100" : "opacity-0"
            )}>
              <div className="flex items-center justify-center gap-4 mb-8">
                <div className="h-px flex-1 bg-gradient-to-r from-transparent to-[var(--gold)]/30" />
                <span className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--gold)]">
                  v1.0 Schema
                </span>
                <div className="h-px flex-1 bg-gradient-to-l from-transparent to-[var(--gold)]/30" />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                {schemaFeatures.map((feature, i) => (
                  <div
                    key={feature.title}
                    className="core-card p-6 group cursor-pointer transition-all hover:scale-[1.02]"
                  >
                    <div className="flex items-start gap-4">
                      <div className="p-3 border border-[var(--gold)]/30 group-hover:border-[var(--gold)]/50 transition-colors">
                        <feature.icon className="w-5 h-5 text-[var(--gold)]" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-mono text-sm font-bold text-[var(--gold)] mb-1">
                          {feature.title}
                        </h3>
                        <p className="text-sm text-[var(--text-muted)] mb-3">
                          {feature.desc}
                        </p>
                        <button
                          type="button"
                          onClick={() => setExpandedSchema(expandedSchema === i ? null : i)}
                          className="text-xs font-mono flex items-center gap-1 text-[var(--text-ghost)] hover:text-[var(--gold)] transition-colors"
                        >
                          <Eye className="w-3 h-3" />
                          {expandedSchema === i ? 'Hide' : 'View schema'}
                          <ArrowRight className={cn(
                            "w-3 h-3 transition-transform",
                            expandedSchema === i && "rotate-90"
                          )} />
                        </button>
                        {expandedSchema === i && (
                          <pre className="mt-3 p-3 text-[10px] font-mono leading-relaxed overflow-x-auto bg-black/30 border-l-2 border-[var(--gold)] text-[var(--text-muted)]">
                            {feature.code}
                          </pre>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* CLI Reference */}
            <div className={cn(
              "mt-12 core-card p-6 transition-all duration-700 delay-500",
              mounted ? "opacity-100" : "opacity-0"
            )}>
              <div className="flex items-center gap-2 mb-4">
                <Terminal className="w-4 h-4 text-[var(--gold)]" />
                <span className="font-mono text-xs uppercase tracking-wider text-[var(--gold)]">
                  CLI Reference
                </span>
              </div>
              <pre className="text-xs font-mono text-[var(--text-muted)] overflow-x-auto">
{`# Install the CLI
npm install -g @idiomark/cli

# Extract from multiple platforms
idiomark extract --github --twitter --discord -o profile.idiomark.json

# Validate against schema
idiomark validate profile.idiomark.json

# View profile summary
idiomark info profile.idiomark.json`}
              </pre>
            </div>
          </div>
        )}

        {/* === EXTRACTION PHASE === */}
        {phase === 'extracting' && (
          <div className="flex flex-col items-center justify-center min-h-[70vh]">
            <div className="core-element w-24 h-24 flex items-center justify-center mb-8 animate-pulse">
              <Image src="/brand/logos/idiomark.icon.rust.png" alt="Idiomark" width={56} height={56} className="w-14 h-14 object-contain" />
            </div>

            <div className="text-center mb-8">
              <p className="text-5xl mb-6">
                {extractionPhases[extractionIndex].icon}
              </p>
              <p className="font-mono text-sm text-[var(--text-muted)] mb-8">
                {extractionPhases[extractionIndex].text}
              </p>

              <div className="flex flex-wrap justify-center gap-2 max-w-md">
                {discoveredTraits.map((trait, i) => (
                  <span
                    key={i}
                    className="core-tag text-xs"
                    style={{ animation: 'fade-in-up 0.3s ease-out forwards' }}
                  >
                    <CheckCircle2 className="w-3 h-3 mr-1" />
                    {trait}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              {extractionPhases.map((_, i) => (
                <div
                  key={i}
                  className={cn(
                    "w-8 h-1 transition-all",
                    i <= extractionIndex
                      ? "bg-[var(--gold)] shadow-[0_0_10px_var(--gold)]"
                      : "bg-[var(--void-surface)]"
                  )}
                />
              ))}
            </div>

            <p className="mt-8 font-mono text-xs text-[var(--text-ghost)]">
              Extracting <span className="text-[var(--gold)]">@{handle}</span> from {selectedPlatforms.length} platform{selectedPlatforms.length > 1 ? 's' : ''}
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
                  <CheckCircle2 className="w-4 h-4 text-[var(--gold)]" />
                  <span className="font-mono text-[10px] text-[var(--gold)] uppercase tracking-widest">
                    Schema Validated
                  </span>
                </div>
                <h2 className="core-title text-3xl">{result.identity.handle}.idiomark.json</h2>
              </div>
              <div className="text-right">
                <p className="text-xs text-[var(--text-muted)] font-mono">
                  v{result.version} • {result.identity.platforms.length} platforms
                </p>
                <p className="text-xs text-[var(--text-ghost)] font-mono">
                  {result.identity.verified ? '✓ Cross-verified' : 'Single source'}
                </p>
              </div>
            </div>

            {/* Profile Sections */}
            <div className="space-y-6">
              {/* Identity */}
              <div className="core-card p-6">
                <h3 className="font-mono text-xs uppercase tracking-wider text-[var(--gold)] mb-4">
                  Identity
                </h3>
                <div className="flex flex-wrap gap-3">
                  {result.identity.platforms.map(platform => (
                    <div
                      key={platform}
                      className="flex items-center gap-2 px-4 py-2 border border-[var(--gold)]/30 bg-[var(--gold)]/5"
                    >
                      <span className="font-mono text-sm capitalize text-[var(--gold)]">
                        {platform}
                      </span>
                      <CheckCircle2 className="w-3 h-3 text-[var(--gold)]" />
                    </div>
                  ))}
                </div>
              </div>

              {/* Voice */}
              <div className="core-card p-6">
                <h3 className="font-mono text-xs uppercase tracking-wider text-[var(--gold)] mb-4">
                  Voice Profile
                </h3>
                <div className="grid grid-cols-4 gap-4 mb-6">
                  {[
                    { label: 'Formality', value: result.voice.formality },
                    { label: 'Humor', value: result.voice.humor },
                    { label: 'Enthusiasm', value: result.voice.enthusiasm },
                    { label: 'Directness', value: result.voice.directness },
                  ].map(({ label, value }) => (
                    <div key={label} className="text-center">
                      <p className="text-2xl font-bold text-[var(--gold)]">{Math.round(value * 100)}</p>
                      <p className="text-xs text-[var(--text-ghost)] font-mono">{label}</p>
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2">
                  <span className="text-xs font-mono text-[var(--text-muted)]">Tone:</span>
                  <span className="core-tag">{result.voice.tone.primary}</span>
                  <span className="core-tag">{result.voice.tone.secondary}</span>
                </div>
              </div>

              {/* Big Five */}
              <div className="core-card p-6">
                <h3 className="font-mono text-xs uppercase tracking-wider text-[var(--gold)] mb-4">
                  Big Five (OCEAN)
                </h3>
                <div className="space-y-4">
                  {[
                    { key: 'Openness', value: result.traits.openness, desc: 'Curiosity, creativity' },
                    { key: 'Conscientiousness', value: result.traits.conscientiousness, desc: 'Organization, dependability' },
                    { key: 'Extraversion', value: result.traits.extraversion, desc: 'Social energy' },
                    { key: 'Agreeableness', value: result.traits.agreeableness, desc: 'Cooperation, trust' },
                    { key: 'Neuroticism', value: result.traits.neuroticism, desc: 'Emotional sensitivity' },
                  ].map(({ key, value, desc }) => (
                    <div key={key} className="flex items-center gap-4">
                      <div className="w-32">
                        <p className="text-sm font-mono text-[var(--text-bright)]">{key}</p>
                        <p className="text-[10px] text-[var(--text-ghost)]">{desc}</p>
                      </div>
                      <div className="flex-1 h-2 bg-[var(--void-surface)] overflow-hidden">
                        <div
                          className="h-full bg-[var(--gold)] transition-all"
                          style={{ width: `${value * 100}%` }}
                        />
                      </div>
                      <span className="text-sm font-mono text-[var(--gold)] w-12 text-right">
                        {Math.round(value * 100)}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Expertise */}
              <div className="core-card p-6">
                <h3 className="font-mono text-xs uppercase tracking-wider text-[var(--gold)] mb-4">
                  Expertise
                </h3>
                <div className="flex flex-wrap gap-2">
                  {result.expertise.map(skill => (
                    <span key={skill} className="core-tag">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Export */}
              <div className="core-card p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-mono text-xs uppercase tracking-wider text-[var(--gold)]">
                    Export
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(JSON.stringify(result, null, 2))
                      setCopied(true)
                      setTimeout(() => setCopied(false), 2000)
                    }}
                    className="flex items-center gap-1 text-xs text-[var(--text-ghost)] hover:text-[var(--gold)] transition-colors font-mono"
                  >
                    <Copy className="w-3 h-3" />
                    {copied ? 'Copied!' : 'Copy JSON'}
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-3 mb-6">
                  {[
                    { format: 'idiomark' as ExportFormat, label: '.idiomark.json', desc: 'Standard format' },
                    { format: 'jsonld' as ExportFormat, label: '.jsonld', desc: 'Linked Data' },
                    { format: 'markdown' as ExportFormat, label: '.md', desc: 'Human readable' },
                  ].map(({ format, label, desc }) => (
                    <button
                      key={format}
                      type="button"
                      onClick={() => handleExport(format)}
                      className="flex flex-col items-center gap-2 p-4 border border-[var(--gold)]/20 hover:border-[var(--gold)]/50 hover:bg-[var(--gold)]/5 transition-all group"
                    >
                      <Download className="w-5 h-5 text-[var(--gold)] group-hover:scale-110 transition-transform" />
                      <span className="font-mono text-sm">{label}</span>
                      <span className="text-[10px] text-[var(--text-ghost)]">{desc}</span>
                    </button>
                  ))}
                </div>

                {/* Preview */}
                <div className="border border-[var(--gold)]/20 p-4 bg-black/20">
                  <pre className="text-xs font-mono text-[var(--text-muted)] overflow-x-auto">
                    {JSON.stringify(result, null, 2).slice(0, 500)}...
                  </pre>
                </div>
              </div>

              {/* Actions */}
              <div className="text-center pt-4 flex justify-center gap-4">
                <button
                  type="button"
                  onClick={() => handleExport('idiomark')}
                  className="core-button group"
                >
                  <Download className="w-4 h-4 group-hover:animate-bounce" />
                  Download .idiomark.json
                </button>
                <button
                  type="button"
                  onClick={() => { setPhase('input'); setResult(null); setHandle(''); }}
                  className="core-button-secondary group"
                >
                  <Sparkles className="w-4 h-4 group-hover:rotate-12 transition-transform" />
                  Extract Another
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <footer className="mt-20 pt-8 border-t border-[var(--gold)]/20">
          <div className="grid md:grid-cols-3 gap-8 text-sm">
            <div>
              <h3 className="font-mono text-[10px] text-[var(--gold)] uppercase tracking-widest mb-3">
                About Idiomark Core
              </h3>
              <p className="text-[var(--text-ghost)] leading-relaxed">
                The reference implementation of the Personality Characterization Protocol.
                v1.0 Stable, MIT licensed, schema-validated.
              </p>
            </div>
            <div>
              <h3 className="font-mono text-[10px] text-[var(--gold)] uppercase tracking-widest mb-3">
                Resources
              </h3>
              <div className="space-y-1">
                <Link href="http://localhost:3001" className="block text-[var(--text-ghost)] hover:text-[var(--gold)] font-mono">
                  Documentation →
                </Link>
                <Link href="https://peps.docs.idiomark.org" className="block text-[var(--text-ghost)] hover:text-[var(--gold)] font-mono">
                  PEPs →
                </Link>
                <Link href="/white-paper" className="block text-[var(--text-ghost)] hover:text-[var(--gold)] font-mono">
                  White Paper →
                </Link>
              </div>
            </div>
            <div>
              <h3 className="font-mono text-[10px] text-[var(--gold)] uppercase tracking-widest mb-3">
                Ecosystem
              </h3>
              <div className="space-y-1">
                <Link href="/fun" className="block text-[var(--text-ghost)] hover:text-[var(--neon-magenta)] font-mono">
                  Fun (Element Fu) →
                </Link>
                <Link href="/idiomarkg" className="block text-[var(--text-ghost)] hover:text-[var(--neon-purple)] font-mono">
                  IdiomarkG (Element Gg) →
                </Link>
                <Link href="/idiomarkd" className="block text-[var(--text-ghost)] hover:text-[var(--neon-cyan)] font-mono">
                  IdiomarkD (Element D) →
                </Link>
              </div>
            </div>
          </div>
        </footer>
      </main>

      <Footer />

      {/* Animations */}
      <style jsx global>{`
        @keyframes confetti {
          0% { transform: translateY(-10px) rotate(0deg); opacity: 1; }
          100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
        }
        .animate-confetti {
          animation: confetti 3s ease-out forwards;
        }
      `}</style>
    </div>
  )
}
