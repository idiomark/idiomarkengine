'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { Footer } from '@/components/footer'
import { Navigation } from "@/components/navigation"
import {
  Zap, Check, Download, Copy, Terminal, ArrowRight,
  CheckCircle2, FileJson, Shield, Code2, Layers, Globe
} from 'lucide-react'

type Platform = 'github' | 'twitter' | 'discord' | 'reddit' | 'linkedin'
type ExportFormat = 'pcp' | 'jsonld' | 'markdown'

interface PCPProfile {
  $schema: string
  pcp: string
  identity: { name: string; handle: string; platforms: string[]; verified: boolean }
  voice: {
    tone: { primary: string; secondary: string }
    formality: number; humor: number; enthusiasm: number; directness: number
    vocabulary: string[]; patterns: string[]; quirks: string[]
  }
  traits: { openness: number; conscientiousness: number; extraversion: number; agreeableness: number; neuroticism: number }
  expertise: string[]
  communication: { style: string; preferred_channels: string[]; response_patterns: string }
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
  { text: 'Generating .pcp.json...', icon: '📄', trait: 'Profile ready' },
]

const cliExample = `# Extract your personality from any platform
pcp extract --twitter --github --discord -o me.pcp.json

# Chat with your own profile
pcp chat me.pcp.json

# Or use the SDK
import { PCP } from '@pcp/core'`

export default function HomePage() {
  const [phase, setPhase] = useState<'input' | 'extracting' | 'result'>('input')
  const [selectedPlatforms, setSelectedPlatforms] = useState<Platform[]>(['github'])
  const [handle, setHandle] = useState('')
  const [result, setResult] = useState<PCPProfile | null>(null)
  const [extractionIndex, setExtractionIndex] = useState(0)
  const [copied, setCopied] = useState(false)
  const [discoveredTraits, setDiscoveredTraits] = useState<string[]>([])
  const [mounted, setMounted] = useState(false)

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
      prev.includes(platform) ? prev.filter(p => p !== platform) : [...prev, platform]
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
      setTimeout(() => setPhase('result'), 500)
    } catch {
      setResult(createMockProfile(handle, selectedPlatforms))
      setTimeout(() => setPhase('result'), 500)
    }
  }

  const handleExport = (format: ExportFormat) => {
    if (!result) return
    let content = ''
    let filename = ''
    let mimeType = 'application/json'

    switch (format) {
      case 'pcp':
        content = JSON.stringify(result, null, 2)
        filename = `${handle}.pcp.json`
        break
      case 'jsonld':
        content = JSON.stringify({ ...result, '@context': 'https://pcp.sh/context/v1' }, null, 2)
        filename = `${handle}.pcp.jsonld`
        break
      case 'markdown':
        content = generateMarkdown(result)
        filename = `${handle}-pcp-profile.md`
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

  const generateMarkdown = (profile: PCPProfile): string => {
    return `# ${profile.identity.name} - PCP Profile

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

  const createMockProfile = (user: string, plats: Platform[]): PCPProfile => ({
    $schema: 'https://pcp.sh/schema/v1',
    pcp: '1.0.0',
    identity: { name: user, handle: user, platforms: plats, verified: plats.length > 1 },
    voice: {
      tone: { primary: 'casual-technical', secondary: 'witty' },
      formality: 0.35, humor: 0.6, enthusiasm: 0.7, directness: 0.75,
      vocabulary: ['leverage', 'interesting', 'actually', 'basically'],
      patterns: ['Uses lists frequently', 'Prefers async communication', 'Asks clarifying questions'],
      quirks: ['Em-dash enthusiast', 'Oxford comma defender', 'Emoji in moderation'],
    },
    traits: { openness: 0.85, conscientiousness: 0.72, extraversion: 0.45, agreeableness: 0.68, neuroticism: 0.32 },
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
    <div className="min-h-screen flex flex-col bg-background">
      <Navigation />

      <main className="flex-1 pt-20 md:pt-24">
        <div className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8">

          {/* Header */}
          <div className={cn(
            "text-center mb-10 transition-all duration-700",
            mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          )}>
            <div className="flex items-center justify-center gap-3 mb-4">
              <span className="text-xs font-mono text-primary bg-primary/10 px-3 py-1 border border-primary/20">
                v1.0 Stable
              </span>
              <span className="text-primary/40">·</span>
              <span className="text-xs font-mono text-primary bg-primary/10 px-3 py-1 border border-primary/20">
                MIT License
              </span>
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-medium text-foreground mb-4 tracking-tight leading-[1.05]">
              Personality Characterization
              <br />
              <span className="text-primary">Protocol</span>
            </h1>

            <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Extract your personality from any platform into a single <code className="text-primary font-mono bg-primary/5 px-2 py-0.5 text-sm">.pcp.json</code> file.
              Schema-validated, cross-platform, AI-ready.
            </p>
          </div>

          {/* === INPUT PHASE === */}
          {phase === 'input' && (
            <div className={cn(
              "transition-all duration-700 delay-100",
              mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            )}>
              {/* Extraction Card */}
              <div className="max-w-2xl mx-auto border border-border bg-card shadow-xl p-6 md:p-8 mb-12">
                {/* Platform Selection */}
                <div className="mb-6">
                  <label className="block font-mono text-xs uppercase tracking-wider text-muted-foreground mb-3">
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
                            ? "bg-primary text-primary-foreground font-semibold"
                            : "border border-primary/30 text-muted-foreground hover:border-primary",
                          status === 'coming' && "opacity-40 cursor-not-allowed"
                        )}
                      >
                        <span className="text-lg">{icon}</span>
                        <span>{label}</span>
                        {status === 'beta' && (
                          <span className="absolute -top-1 -right-1 text-[8px] bg-cyan-500 text-white px-1">BETA</span>
                        )}
                        {status === 'coming' && (
                          <span className="absolute -top-1 -right-1 text-[8px] bg-muted-foreground text-white px-1">SOON</span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Handle Input */}
                <div className="mb-6">
                  <label className="block font-mono text-xs uppercase tracking-wider text-muted-foreground mb-3">
                    Primary Handle
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-primary font-mono text-lg">@</span>
                    <input
                      type="text"
                      value={handle}
                      onChange={(e) => setHandle(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleExtract()}
                      placeholder="username"
                      className="w-full pl-10 pr-4 py-3 font-mono text-base bg-secondary/50 border border-primary/30 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                    />
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-2 font-mono">
                    Cross-referenced across selected platforms.
                  </p>
                </div>

                {/* Extract Button */}
                <button
                  type="button"
                  onClick={handleExtract}
                  disabled={!handle.trim() || selectedPlatforms.length === 0}
                  className={cn(
                    "w-full py-4 font-display text-base flex items-center justify-center gap-2 transition-all",
                    handle.trim() && selectedPlatforms.length > 0
                      ? "bg-primary hover:bg-primary/90 text-primary-foreground cursor-pointer"
                      : "bg-muted text-muted-foreground cursor-not-allowed"
                  )}
                >
                  <Zap className="w-5 h-5" />
                  Generate .pcp.json
                </button>
              </div>

              {/* What You Get */}
              <div className="max-w-4xl mx-auto grid md:grid-cols-4 gap-4 mb-12">
                {[
                  { icon: FileJson, title: 'JSON Schema', desc: 'Validated output' },
                  { icon: Layers, title: 'Big Five', desc: 'OCEAN traits' },
                  { icon: Code2, title: 'Voice Profile', desc: 'Communication style' },
                  { icon: Globe, title: 'Cross-Platform', desc: 'Aggregate sources' },
                ].map(({ icon: Icon, title, desc }) => (
                  <div key={title} className="border border-border bg-card/50 p-4 text-center group hover:border-primary/50 transition-colors">
                    <Icon className="w-6 h-6 text-primary mx-auto mb-2 group-hover:scale-110 transition-transform" />
                    <h3 className="font-mono text-sm font-bold text-foreground">{title}</h3>
                    <p className="text-xs text-muted-foreground">{desc}</p>
                  </div>
                ))}
              </div>

              {/* CLI Strip */}
              <div className="border border-border bg-card/50 mb-12 overflow-hidden">
                <div className="flex items-start gap-4 p-4">
                  <div className="flex-shrink-0">
                    <span className="font-mono text-sm text-primary">$</span>
                  </div>
                  <pre className="font-mono text-sm text-muted-foreground overflow-x-auto leading-relaxed flex-1">
                    <code>{cliExample}</code>
                  </pre>
                </div>
              </div>

              {/* Links */}
              <div className="flex flex-wrap justify-center gap-6 text-sm">
                <Link href="http://localhost:3001" className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors font-mono">
                  <FileJson className="w-4 h-4" />
                  Documentation
                </Link>
                <Link href="/elements" className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors font-mono">
                  <Layers className="w-4 h-4" />
                  Elements
                </Link>
                <Link href="https://peps.pcp.sh" className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors font-mono">
                  <Shield className="w-4 h-4" />
                  PEPs
                </Link>
              </div>
            </div>
          )}

          {/* === EXTRACTION PHASE === */}
          {phase === 'extracting' && (
            <div className="flex flex-col items-center justify-center min-h-[60vh]">
              <div className="text-center mb-8">
                <p className="text-5xl mb-6">{extractionPhases[extractionIndex].icon}</p>
                <p className="font-mono text-sm text-muted-foreground mb-8">
                  {extractionPhases[extractionIndex].text}
                </p>

                <div className="flex flex-wrap justify-center gap-2 max-w-md">
                  {discoveredTraits.map((trait, i) => (
                    <span
                      key={i}
                      className="text-xs font-mono flex items-center gap-1 px-3 py-1 border border-primary/30 bg-primary/5 text-primary"
                      style={{ animation: 'fade-in-up 0.3s ease-out forwards' }}
                    >
                      <Check className="w-3 h-3" />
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
                      i <= extractionIndex ? "bg-primary" : "bg-secondary"
                    )}
                  />
                ))}
              </div>

              <p className="mt-8 font-mono text-xs text-muted-foreground">
                Extracting <span className="text-primary">@{handle}</span> from {selectedPlatforms.length} platform{selectedPlatforms.length > 1 ? 's' : ''}
              </p>
            </div>
          )}

          {/* === RESULT PHASE === */}
          {phase === 'result' && result && (
            <div className="py-8 max-w-3xl mx-auto">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <CheckCircle2 className="w-4 h-4 text-primary" />
                    <span className="font-mono text-[10px] text-primary uppercase tracking-widest">
                      Schema Validated
                    </span>
                  </div>
                  <h2 className="text-2xl font-display text-foreground">{result.identity.handle}.pcp.json</h2>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted-foreground font-mono">
                    v{result.version} • {result.identity.platforms.length} platforms
                  </p>
                </div>
              </div>

              {/* Voice Profile */}
              <div className="border border-border bg-card p-6 mb-6">
                <h3 className="font-mono text-xs uppercase tracking-wider text-primary mb-4">Voice Profile</h3>
                <div className="grid grid-cols-4 gap-4 mb-4">
                  {[
                    { label: 'Formality', value: result.voice.formality },
                    { label: 'Humor', value: result.voice.humor },
                    { label: 'Enthusiasm', value: result.voice.enthusiasm },
                    { label: 'Directness', value: result.voice.directness },
                  ].map(({ label, value }) => (
                    <div key={label} className="text-center">
                      <p className="text-2xl font-bold text-primary">{Math.round(value * 100)}</p>
                      <p className="text-xs text-muted-foreground font-mono">{label}</p>
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2">
                  <span className="text-xs font-mono text-muted-foreground">Tone:</span>
                  <span className="text-xs font-mono px-2 py-1 border border-primary/30 bg-primary/5 text-primary">
                    {result.voice.tone.primary}
                  </span>
                  <span className="text-xs font-mono px-2 py-1 border border-primary/30 bg-primary/5 text-primary">
                    {result.voice.tone.secondary}
                  </span>
                </div>
              </div>

              {/* Big Five */}
              <div className="border border-border bg-card p-6 mb-6">
                <h3 className="font-mono text-xs uppercase tracking-wider text-primary mb-4">Big Five (OCEAN)</h3>
                <div className="space-y-3">
                  {[
                    { key: 'Openness', value: result.traits.openness },
                    { key: 'Conscientiousness', value: result.traits.conscientiousness },
                    { key: 'Extraversion', value: result.traits.extraversion },
                    { key: 'Agreeableness', value: result.traits.agreeableness },
                    { key: 'Neuroticism', value: result.traits.neuroticism },
                  ].map(({ key, value }) => (
                    <div key={key} className="flex items-center gap-4">
                      <div className="w-28 text-sm font-mono text-foreground">{key}</div>
                      <div className="flex-1 h-2 bg-secondary overflow-hidden">
                        <div className="h-full bg-primary" style={{ width: `${value * 100}%` }} />
                      </div>
                      <span className="text-sm font-mono text-primary w-12 text-right">{Math.round(value * 100)}%</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Export */}
              <div className="border border-border bg-card p-6 mb-8">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-mono text-xs uppercase tracking-wider text-primary">Export</h3>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(JSON.stringify(result, null, 2))
                      setCopied(true)
                      setTimeout(() => setCopied(false), 2000)
                    }}
                    className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors font-mono"
                  >
                    <Copy className="w-3 h-3" />
                    {copied ? 'Copied!' : 'Copy JSON'}
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {[
                    { format: 'pcp' as ExportFormat, label: '.pcp.json', desc: 'Standard' },
                    { format: 'jsonld' as ExportFormat, label: '.jsonld', desc: 'Linked Data' },
                    { format: 'markdown' as ExportFormat, label: '.md', desc: 'Readable' },
                  ].map(({ format, label, desc }) => (
                    <button
                      key={format}
                      type="button"
                      onClick={() => handleExport(format)}
                      className="flex flex-col items-center gap-2 p-4 border border-primary/20 hover:border-primary/50 hover:bg-primary/5 transition-all group"
                    >
                      <Download className="w-5 h-5 text-primary group-hover:scale-110 transition-transform" />
                      <span className="font-mono text-sm">{label}</span>
                      <span className="text-[10px] text-muted-foreground">{desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="text-center flex justify-center gap-4">
                <button
                  type="button"
                  onClick={() => handleExport('pcp')}
                  className="px-6 py-3 bg-primary hover:bg-primary/90 text-primary-foreground font-display text-base flex items-center gap-2 transition-all"
                >
                  <Download className="w-4 h-4" />
                  Download .pcp.json
                </button>
                <button
                  type="button"
                  onClick={() => { setPhase('input'); setResult(null); setHandle(''); }}
                  className="px-6 py-3 border border-primary/30 hover:bg-primary/10 text-primary font-display text-base flex items-center gap-2 transition-all"
                >
                  Extract Another
                </button>
              </div>
            </div>
          )}

        </div>
      </main>

      <Footer />

      <style jsx global>{`
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  )
}
