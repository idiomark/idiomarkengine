'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { FunNavigation } from '@/components/fun/fun-navigation'
import { FunLogoSVG } from '@/components/fun/fun-logo'
import { cn } from '@/lib/utils'
import {
  Sparkles, Download, Check, Share2, Terminal, MessageSquare, Target, Lightbulb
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
  { text: 'Scanning public patterns...', emoji: '📡' },
  { text: 'Analyzing communication style...', emoji: '🔬' },
  { text: 'Extracting personality traits...', emoji: '🧬' },
  { text: 'Calculating spiciness index...', emoji: '🌶️' },
  { text: 'Generating insights...', emoji: '✨' },
  { text: 'Manifesting profile...', emoji: '🔮' },
]

export default function PCPFunPage() {
  const [phase, setPhase] = useState<'input' | 'extracting' | 'result'>('input')
  const [activeTab, setActiveTab] = useState<'profile' | 'export'>('profile')
  const [platform, setPlatform] = useState<Platform>('github')
  const [username, setUsername] = useState('')
  const [result, setResult] = useState<FunResult | null>(null)
  const [extractionIndex, setExtractionIndex] = useState(0)
  const [copied, setCopied] = useState<ExportFormat | null>(null)

  useEffect(() => {
    if (phase === 'extracting') {
      const interval = setInterval(() => {
        setExtractionIndex(prev => {
          if (prev >= extractionPhases.length - 1) {
            return prev
          }
          return prev + 1
        })
      }, 1000)
      return () => clearInterval(interval)
    }
  }, [phase])

  const handleExtract = async () => {
    if (!username.trim()) return
    setPhase('extracting')
    setExtractionIndex(0)

    try {
      const response = await fetch('http://localhost:3002/api/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platform, username }),
      })

      if (!response.ok) throw new Error('Extraction failed')

      const data = await response.json()
      setResult(data)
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
      alert('Copied!')
    }
  }

  const getSpiciness = (level: number) => {
    if (level < 25) return { label: 'Calm', bars: 1, color: '#00E5FF' }
    if (level < 50) return { label: 'Warm', bars: 2, color: '#00E5FF' }
    if (level < 75) return { label: 'Spicy', bars: 3, color: '#FFD700' }
    return { label: 'Volcanic', bars: 4, color: '#FF00FF' }
  }

  return (
    <div className="fun-page fun-scanlines">
      {/* The Void Background */}
      <div className="fun-void" />
      <div className="fun-grid" />

      <FunNavigation />

      <main className="relative z-10 max-w-2xl mx-auto px-4 pt-24 pb-16 min-h-screen">
        {/* === INPUT PHASE === */}
        {phase === 'input' && (
          <div className="flex flex-col items-center justify-center min-h-[70vh]">
            {/* Logo */}
            <div className="fun-animate-manifest mb-8">
              <FunLogoSVG size={80} />
            </div>

            {/* Title */}
            <h1 className="fun-title fun-title--gradient text-5xl md:text-6xl text-center mb-4 fun-animate-manifest fun-delay-1">
              Personality Blocks.<br />Infinite Creations.
            </h1>

            <p className="fun-subtitle text-center max-w-md mb-12 fun-animate-manifest fun-delay-2">
              Vibe code personalities from public data.<br />
              Build. Play. Export anywhere.
            </p>

            {/* Input Card */}
            <div className="w-full max-w-sm fun-card p-6 fun-animate-manifest fun-delay-3">
              {/* Platform Toggle */}
              <div className="flex gap-2 mb-4">
                {[
                  { id: 'github' as Platform, label: 'GitHub', icon: '⌘' },
                  { id: 'twitter' as Platform, label: 'Twitter', icon: '✗' },
                ].map(({ id, label, icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPlatform(id)}
                    className={cn(
                      "flex-1 py-2 font-mono text-xs uppercase tracking-wider transition-all",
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
              <div className="relative mb-4">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--neon-magenta)] font-mono">@</span>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleExtract()}
                  placeholder="username"
                  className="fun-input pl-10"
                />
              </div>

              {/* Extract Button */}
              <button
                type="button"
                onClick={handleExtract}
                disabled={!username.trim()}
                className="fun-button fun-button--primary w-full"
              >
                {username.trim() ? '⚡ Vibe Extract' : 'Enter a Handle'}
              </button>

              <p className="text-center text-[10px] text-[var(--text-ghost)] mt-4 font-mono">
                Public data only • Build with anyone • No storage
              </p>
            </div>
          </div>
        )}

        {/* === EXTRACTION PHASE === */}
        {phase === 'extracting' && (
          <div className="flex flex-col items-center justify-center min-h-[70vh]">
            {/* Pulsing Logo */}
            <div className="fun-animate-pulse mb-8">
              <FunLogoSVG size={100} />
            </div>

            {/* Phase Text */}
            <div className="text-center">
              <p className="text-4xl mb-4 fun-animate-float">
                {extractionPhases[extractionIndex].emoji}
              </p>
              <p className="font-mono text-sm text-[var(--text-spirit)]">
                {extractionPhases[extractionIndex].text}
              </p>
            </div>

            {/* Progress Bars */}
            <div className="fun-meter mt-8">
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
          </div>
        )}

        {/* === RESULT PHASE === */}
        {phase === 'result' && result && (
          <div className="py-8">
            {/* Profile Header */}
            <div className="flex items-center justify-between mb-8 fun-animate-manifest">
              <div>
                <p className="font-mono text-[10px] text-[var(--neon-magenta)] uppercase tracking-widest mb-1">
                  Extracted Profile
                </p>
                <h2 className="fun-title text-3xl">@{result.username}</h2>
              </div>
              <div className="text-right">
                {/* Spiciness Meter */}
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-mono text-[var(--text-ghost)]">Spiciness</span>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4].map((bar) => (
                      <div
                        key={bar}
                        className="w-2 h-4 transition-all"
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
                <p className="text-xs font-mono" style={{ color: getSpiciness(result.fun.spiciness).color }}>
                  {getSpiciness(result.fun.spiciness).label}
                </p>
              </div>
            </div>

            {/* Tabs */}
            <div className="fun-tabs mb-6 fun-animate-manifest fun-delay-1">
              <button
                type="button"
                onClick={() => setActiveTab('profile')}
                className={cn("fun-tab", activeTab === 'profile' && "fun-tab--active")}
              >
                Profile
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('export')}
                className={cn("fun-tab", activeTab === 'export' && "fun-tab--active")}
              >
                Export
              </button>
            </div>

            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <div className="space-y-4 fun-animate-manifest fun-delay-2">
                {/* Vibe */}
                <div className="border-l-2 border-[var(--neon-magenta)] bg-[var(--neon-magenta)]/5 p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <Lightbulb className="w-4 h-4 text-[var(--neon-magenta)]" />
                    <span className="font-mono text-xs uppercase tracking-wider text-[var(--neon-magenta)]">Vibe</span>
                  </div>
                  <p className="text-lg" style={{ fontFamily: 'var(--font-display)' }}>
                    &ldquo;{result.fun.roast}&rdquo;
                  </p>
                </div>

                {/* Patterns */}
                <div className="border-l-2 border-[var(--neon-cyan)] bg-[var(--neon-cyan)]/5 p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <Target className="w-4 h-4 text-[var(--neon-cyan)]" />
                    <span className="font-mono text-xs uppercase tracking-wider text-[var(--neon-cyan)]">Patterns</span>
                  </div>
                  <div className="space-y-2">
                    {result.fun.facts.map((fact, i) => (
                      <div key={i} className="flex gap-3 text-sm">
                        <span className="font-mono text-[var(--neon-cyan)] text-xs mt-0.5">
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <span className="text-[var(--text-spirit)]">{fact}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Expertise & Quirks */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="fun-card p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <Sparkles className="w-4 h-4 text-[var(--heritage-gold)]" />
                      <span className="font-mono text-xs uppercase tracking-wider text-[var(--heritage-gold)]">Expertise</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {result.personality.expertise.slice(0, 4).map((skill, i) => (
                        <span key={i} className="fun-tag fun-tag--gold text-[10px]">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="fun-card p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <Sparkles className="w-4 h-4 text-[var(--neon-magenta)]" />
                      <span className="font-mono text-xs uppercase tracking-wider text-[var(--neon-magenta)]">Quirks</span>
                    </div>
                    <div className="space-y-1">
                      {result.personality.voice.quirks.slice(0, 3).map((quirk, i) => (
                        <div key={i} className="text-xs text-[var(--text-spirit)]">
                          → {quirk}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Action */}
                <div className="text-center pt-4">
                  <button
                    type="button"
                    onClick={() => setActiveTab('export')}
                    className="fun-button fun-button--primary"
                  >
                    Export Profile
                  </button>
                </div>
              </div>
            )}

            {/* Export Tab */}
            {activeTab === 'export' && (
              <div className="space-y-4 fun-animate-manifest fun-delay-2">
                <div className="fun-card p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-mono text-xs uppercase tracking-wider">Export Formats</h3>
                    <button
                      type="button"
                      onClick={handleShare}
                      className="flex items-center gap-1 text-xs text-[var(--text-ghost)] hover:text-[var(--neon-magenta)] transition-colors"
                    >
                      <Share2 className="w-3 h-3" />
                      Share
                    </button>
                  </div>

                  <div className="space-y-2">
                    {[
                      { format: 'tavern' as ExportFormat, icon: MessageSquare, label: 'SillyTavern', desc: 'Character card with PCP data' },
                      { format: 'pcp' as ExportFormat, icon: Download, label: '.pcp.json', desc: 'Standard protocol format' },
                      { format: 'prompt' as ExportFormat, icon: Terminal, label: 'System Prompt', desc: 'For Cursor, VS Code, any LLM' },
                      { format: 'markdown' as ExportFormat, icon: Download, label: 'Markdown', desc: 'README-ready summary' },
                    ].map(({ format, icon: Icon, label, desc }) => (
                      <button
                        key={format}
                        type="button"
                        onClick={() => handleExport(format)}
                        className={cn(
                          "w-full flex items-center gap-4 p-3 border transition-all group",
                          copied === format
                            ? "border-[var(--neon-magenta)] bg-[var(--neon-magenta)]/10"
                            : "border-white/5 hover:border-[var(--neon-magenta)]/30"
                        )}
                      >
                        <div className={cn(
                          "p-2 border transition-colors",
                          copied === format
                            ? "bg-[var(--neon-magenta)] border-[var(--neon-magenta)]"
                            : "border-white/10 group-hover:border-[var(--neon-magenta)]/30"
                        )}>
                          {copied === format ? (
                            <Check className="w-4 h-4 text-[var(--void-black)]" />
                          ) : (
                            <Icon className="w-4 h-4 text-[var(--text-ghost)]" />
                          )}
                        </div>
                        <div className="text-left">
                          <div className="font-mono text-sm">{label}</div>
                          <div className="text-xs text-[var(--text-ghost)]">{desc}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Preview */}
                <div className="fun-card p-4">
                  <p className="font-mono text-[10px] text-[var(--text-ghost)] uppercase tracking-widest mb-3">Preview</p>
                  <pre className="text-xs text-[var(--text-spirit)] font-mono overflow-x-auto">
{`{
  "pcp": "1.0.0",
  "id": "pcp_${result.username.toLowerCase()}",
  "personality": {
    "voice": { "tone": "${result.personality.voice.tone.primary}" },
    "expertise": ${JSON.stringify(result.personality.expertise.slice(0, 3))}
  }
}`}
                  </pre>
                </div>

                {/* Actions */}
                <div className="text-center pt-4 flex justify-center gap-4">
                  <button
                    type="button"
                    onClick={() => handleExport('pcp')}
                    className="fun-button fun-button--primary"
                  >
                    Download .pcp.json
                  </button>
                  <button
                    type="button"
                    onClick={() => { setPhase('input'); setResult(null); setUsername(''); }}
                    className="fun-button"
                  >
                    Extract Another
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Footer Info */}
        <footer className="mt-16 pt-8 border-t border-white/5">
          <div className="grid md:grid-cols-2 gap-8 text-sm">
            <div>
              <h3 className="font-mono text-[10px] text-[var(--neon-magenta)] uppercase tracking-widest mb-3">
                What is PCP-Fun?
              </h3>
              <p className="text-[var(--text-ghost)] leading-relaxed">
                A vibe coding playground for building with personality blocks. Extract from anyone's public data,
                remix, and export to your favorite AI tools. No accounts, just vibes.
              </p>
            </div>
            <div>
              <h3 className="font-mono text-[10px] text-[var(--neon-magenta)] uppercase tracking-widest mb-3">
                What can I build?
              </h3>
              <p className="text-[var(--text-ghost)] leading-relaxed">
                Import into SillyTavern to play with AI twins, paste system prompts into Cursor,
                or share the markdown anywhere. Build with personality blocks. Infinite creations.
              </p>
            </div>
          </div>

          <div className="flex justify-center gap-6 mt-8">
            <Link
              href="/"
              className="font-mono text-xs text-[var(--text-ghost)] hover:text-[var(--heritage-gold)] transition-colors"
            >
              PCP Protocol →
            </Link>
            <Link
              href="http://localhost:3001"
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-xs text-[var(--text-ghost)] hover:text-[var(--heritage-gold)] transition-colors"
            >
              Docs ↗
            </Link>
          </div>
        </footer>
      </main>
    </div>
  )
}
