'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Footer } from '@/components/footer'
import { cn } from '@/lib/utils'
import {
  Github, Twitter, Sparkles, Flame, Download, Check,
  AlertTriangle, Share2, RefreshCw, ChevronRight, Terminal,
  MessageSquare, Target, Lightbulb, FileText, Zap, ExternalLink, ArrowLeft
} from 'lucide-react'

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

const loadingMessages = [
  { text: 'Stalking your commits...', emoji: '👀' },
  { text: 'Counting your emojis...', emoji: '🔢' },
  { text: 'Measuring your toxicity...', emoji: '☢️' },
  { text: 'Analyzing your 3 AM pushes...', emoji: '🌙' },
  { text: 'Cooking the roast...', emoji: '👨‍🍳' },
  { text: 'Almost ready...', emoji: '⚡' },
]

export default function PCPFunPage() {
  const [step, setStep] = useState<'input' | 'processing' | 'result'>('input')
  const [platform, setPlatform] = useState<Platform>('github')
  const [username, setUsername] = useState('')
  const [result, setResult] = useState<FunResult | null>(null)
  const [copied, setCopied] = useState<ExportFormat | null>(null)
  const [loadingIndex, setLoadingIndex] = useState(0)

  useEffect(() => {
    if (step === 'processing') {
      const interval = setInterval(() => {
        setLoadingIndex(prev => (prev + 1) % loadingMessages.length)
      }, 1200)
      return () => clearInterval(interval)
    }
  }, [step])

  const handleGenerate = async () => {
    if (!username.trim()) return
    setStep('processing')
    setLoadingIndex(0)

    try {
      const response = await fetch('http://localhost:3002/api/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platform, username }),
      })

      if (!response.ok) throw new Error('Failed to extract personality')

      const data = await response.json()
      setResult(data)
      setTimeout(() => setStep('result'), 500)
    } catch (error) {
      console.error('Error:', error)
      alert('RIP. API might be down. Check port 3002.')
      setStep('input')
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
      alert('Export failed. API playing dead?')
    }
  }

  const handleShare = async () => {
    if (!result) return
    const text = `🔥 ${result.username}'s coding vibe: ${result.personality.voice.tone.primary}\n\n"${result.fun.roast}"\n\n🌶️ ${result.fun.spiciness}/100 spicy\n\n→ pcp.fun`
    if (navigator.share) {
      await navigator.share({ text })
    } else {
      await navigator.clipboard.writeText(text)
      alert('Copied! Paste it somewhere juicy.')
    }
  }

  const getSpiciness = (level: number) => {
    if (level < 30) return { label: 'MILD', emoji: '🧊', color: 'text-cyan-400' }
    if (level < 50) return { label: 'MEDIUM', emoji: '🌡️', color: 'text-yellow-400' }
    if (level < 70) return { label: 'HOT', emoji: '🔥', color: 'text-orange-500' }
    return { label: 'INFERNO', emoji: '🌋', color: 'text-red-500' }
  }

  return (
    <div className="min-h-screen bg-black text-white overflow-x-hidden">
      {/* Funky background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-900/20 via-black to-pink-900/20" />
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl" />
        {/* Gold accent glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-amber-500/5 rounded-full blur-[100px]" />
      </div>

      {/* Header */}
      <header className="relative z-10 border-b border-white/10">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-amber-400/60 hover:text-amber-400 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <span className="text-xs font-mono uppercase tracking-widest">Back to Archive</span>
          </Link>
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-400" />
            <span className="font-bold text-lg bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              PCP-Fun
            </span>
            <span className="text-[10px] font-mono bg-gradient-to-r from-amber-500/20 to-amber-600/20 text-amber-400 border border-amber-500/30 px-1.5 py-0.5 rounded">BETA</span>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-3xl mx-auto px-4 py-16">

        {/* Hero */}
        {step === 'input' && (
          <div className="text-center mb-12 animate-in fade-in duration-500">
            <div className="text-6xl mb-4">
              <span className="inline-block bg-gradient-to-b from-amber-400 to-orange-500 bg-clip-text text-transparent">🔥</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black mb-4">
              <span className="bg-gradient-to-r from-pink-500 via-purple-500 to-purple-400 bg-clip-text text-transparent">Get Roasted</span>
              <span className="text-amber-400">.</span>
            </h1>
            <p className="text-white/50 text-lg mb-2">
              Extract your coding personality from public data.
            </p>
            <p className="text-white/30 text-sm">
              Then export it to SillyTavern, Cursor, or anywhere.
            </p>
          </div>
        )}

        {/* Input */}
        {step === 'input' && (
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 animate-in slide-in-from-bottom-4 duration-500">
            {/* Platform Toggle */}
            <div className="flex gap-2 mb-6">
              {[
                { id: 'github' as Platform, label: 'GitHub', icon: Github },
                { id: 'twitter' as Platform, label: 'Twitter', icon: Twitter },
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setPlatform(id)}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-medium transition-all",
                    platform === id
                      ? "bg-gradient-to-r from-pink-500 to-purple-500 text-white"
                      : "bg-white/5 text-white/50 hover:text-white hover:bg-white/10"
                  )}
                >
                  <Icon className="w-5 h-5" />
                  {label}
                </button>
              ))}
            </div>

            {/* Username Input */}
            <div className="relative mb-6">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 font-mono">@</span>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
                placeholder={platform === 'github' ? 'torvalds' : 'elonmusk'}
                className="w-full bg-white/5 border border-white/10 rounded-xl py-4 pl-10 pr-4 text-white placeholder-white/20 focus:outline-none focus:border-pink-500/50 font-mono"
              />
            </div>

            {/* Submit */}
            <button
              onClick={handleGenerate}
              disabled={!username.trim()}
              className={cn(
                "w-full py-4 rounded-xl font-bold text-lg transition-all relative overflow-hidden",
                username.trim()
                  ? "bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-400 hover:to-purple-400 text-white"
                  : "bg-white/5 text-white/20 cursor-not-allowed"
              )}
            >
              {username.trim() && (
                <div className="absolute inset-0 bg-gradient-to-r from-amber-400/0 via-amber-400/10 to-amber-400/0" />
              )}
              {!username.trim() ? 'Enter a username first 👀' : '🔥 Roast Me'}
            </button>

            {/* Disclaimer */}
            <p className="text-center text-white/30 text-xs mt-4">
              Public data only. We don't store anything. Not your lawyer but you're responsible for what you do with this.
            </p>
          </div>
        )}

        {/* Loading */}
        {step === 'processing' && (
          <div className="text-center py-20 animate-in fade-in">
            <div className="text-6xl mb-4 animate-bounce">{loadingMessages[loadingIndex].emoji}</div>
            <p className="text-white/60 text-lg">{loadingMessages[loadingIndex].text}</p>
            <div className="mt-4 flex justify-center gap-1">
              {[0,1,2,3,4,5].map(i => (
                <div
                  key={i}
                  className={cn(
                    "w-2 h-2 rounded-full transition-all",
                    i <= loadingIndex ? "bg-gradient-to-r from-amber-400 to-pink-500" : "bg-white/10"
                  )}
                />
              ))}
            </div>
          </div>
        )}

        {/* Results */}
        {step === 'result' && result && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">

            {/* Quick Stats Bar */}
            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="bg-white/5 rounded-xl p-4">
                <div className="text-2xl mb-1">{result.personality.voice.tone.primary === 'Analytical' ? '🧠' : result.personality.voice.tone.primary === 'Direct' ? '🎯' : result.personality.voice.tone.primary === 'Technical' ? '⚙️' : result.personality.voice.tone.primary === 'Concise' ? '✂️' : '⚡'}</div>
                <div className="text-white/40 text-xs uppercase">Vibe</div>
                <div className="font-bold">{result.personality.voice.tone.primary}</div>
              </div>
              <div className="bg-white/5 rounded-xl p-4">
                <div className="text-2xl">{getSpiciness(result.fun.spiciness).emoji}</div>
                <div className="text-white/40 text-xs uppercase">Spicy</div>
                <div className={cn("font-bold", getSpiciness(result.fun.spiciness).color)}>{result.fun.spiciness}%</div>
              </div>
              <div className="bg-white/5 rounded-xl p-4">
                <div className="text-2xl">💬</div>
                <div className="text-white/40 text-xs uppercase">Style</div>
                <div className="font-bold text-sm">{result.personality.communication.style.split(' ')[0]}</div>
              </div>
            </div>

            {/* The Roast */}
            <div className="bg-gradient-to-br from-amber-500/10 via-pink-500/10 to-purple-500/10 border border-amber-500/30 rounded-2xl p-6">
              <div className="flex items-center gap-2 text-amber-400 mb-3">
                <Flame className="w-5 h-5" />
                <span className="text-xs font-mono uppercase tracking-widest">The Roast</span>
              </div>
              <p className="text-xl leading-relaxed font-medium">
                "{result.fun.roast}"
              </p>
            </div>

            {/* Fun Facts */}
            <div className="bg-white/5 rounded-2xl p-6">
              <div className="flex items-center gap-2 text-purple-400 mb-4">
                <Lightbulb className="w-5 h-5" />
                <span className="text-xs font-mono uppercase tracking-widest">Extracted Patterns</span>
              </div>
              <div className="space-y-3">
                {result.fun.facts.map((fact, i) => (
                  <div key={i} className="flex items-start gap-3 text-white/70">
                    <span className="text-amber-400 font-mono text-sm">{String(i + 1).padStart(2, '0')}</span>
                    <span>{fact}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Two columns */}
            <div className="grid md:grid-cols-2 gap-4">
              {/* Expertise */}
              <div className="bg-white/5 rounded-2xl p-6">
                <div className="flex items-center gap-2 text-cyan-400 mb-4">
                  <Target className="w-5 h-5" />
                  <span className="text-xs font-mono uppercase tracking-widest">Expertise</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {result.personality.expertise.map((skill, i) => (
                    <span key={i} className="bg-white/10 px-3 py-1.5 rounded-full text-sm font-medium">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Quirks */}
              <div className="bg-white/5 rounded-2xl p-6">
                <div className="flex items-center gap-2 text-yellow-400 mb-4">
                  <Sparkles className="w-5 h-5" />
                  <span className="text-xs font-mono uppercase tracking-widest">Quirks</span>
                </div>
                <div className="space-y-2">
                  {result.personality.voice.quirks.map((quirk, i) => (
                    <div key={i} className="flex items-center gap-2 text-white/60 text-sm">
                      <ChevronRight className="w-4 h-4 text-yellow-500" />
                      {quirk}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Export */}
            <div className="bg-white/5 rounded-2xl p-6 border border-amber-500/10">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2 text-amber-400">
                  <Download className="w-5 h-5" />
                  <span className="text-xs font-mono uppercase tracking-widest">Export Artifact</span>
                </div>
                <button
                  onClick={handleShare}
                  className="flex items-center gap-2 text-amber-400/60 hover:text-amber-400 transition-colors text-sm"
                >
                  <Share2 className="w-4 h-4" />
                  Share
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {[
                  { format: 'tavern' as ExportFormat, label: 'SillyTavern', desc: 'Character card', icon: MessageSquare },
                  { format: 'pcp' as ExportFormat, label: '.pcp File', desc: 'Protocol format', icon: FileText },
                  { format: 'prompt' as ExportFormat, label: 'System Prompt', desc: 'For any LLM', icon: Terminal },
                  { format: 'markdown' as ExportFormat, label: 'Markdown', desc: 'README-ready', icon: Download },
                ].map(({ format, label, desc, icon: Icon }) => (
                  <button
                    key={format}
                    onClick={() => handleExport(format)}
                    className={cn(
                      "flex items-center gap-3 p-4 rounded-xl text-left transition-all",
                      copied === format
                        ? "bg-pink-500/20 border border-pink-500/50"
                        : "bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/10"
                    )}
                  >
                    <div className={cn(
                      "p-2 rounded-lg",
                      copied === format ? "bg-pink-500 text-white" : "bg-white/10"
                    )}>
                      {copied === format ? <Check className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                    </div>
                    <div>
                      <div className="font-medium text-sm">{label}</div>
                      <div className="text-white/40 text-xs">{desc}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Roast Again */}
            <div className="text-center pt-4">
              <button
                onClick={() => { setStep('input'); setUsername(''); setResult(null); }}
                className="inline-flex items-center gap-2 text-white/40 hover:text-white transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                <span className="text-sm">Roast someone else</span>
              </button>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}
