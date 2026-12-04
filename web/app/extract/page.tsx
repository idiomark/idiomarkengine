'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  Loader2,
  Check,
  Hash,
  Calendar,
  Github,
  Twitter,
  Youtube,
  MessageSquare,
  Twitch,
  Instagram,
  Code2,
  Database,
  Image,
  Video,
  Music,
  FileCode,
  Gamepad2,
  Server,
  Mail,
  Bookmark,
  Hash as HashIcon,
  Send,
  Linkedin,
  Facebook,
  MessageCircle,
  Globe,
  Box,
  Slack,
  FileText,
  Activity,
  Heart,
  Briefcase,
  BookOpen,
  Film,
  Layout,
  Star,
  Coffee,
  FileJson,
  Cpu,
  Layers,
  ShieldCheck,
  Zap,
  Wallet,
  Utensils,
  Plane,
  Users,
  Gitlab,
  Share2
} from 'lucide-react'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { extractPersonality, getPlatforms, type PlatformConfig } from '@/lib/api'
import type { ExtractionInput } from '@/lib/api'
import { cn } from '@/lib/utils'

// Icon mapping for platforms - simplified symbols
const platformSymbols: Record<string, string> = {
  github: 'GH',
  gitlab: 'GL',
  bitbucket: 'BB',
  codeberg: 'CB',
  twitter: 'X',
  facebook: 'FB',
  linkedin: 'LI',
  discord: 'DC',
  reddit: 'RE',
  mastodon: 'MA',
  bluesky: 'BS',
  instagram: 'IG',
  pinterest: 'PI',
  flickr: 'FL',
  medium: 'ME',
  tumblr: 'TU',
  tiktok: 'TK',
  snapchat: 'SC',
  threads: 'TH',
  telegram: 'TG',
  slack: 'SL',
  whatsapp: 'WA',
  signal: 'SG',
  youtube: 'YT',
  twitch: 'TW',
  vimeo: 'VM',
  soundcloud: 'SC',
  spotify: 'SP',
  behance: 'BE',
  minecraft: 'MC',
  roblox: 'RB',
  vrchat: 'VR',
  steam: 'ST',
  xbox: 'XB',
  fortnite: 'FN',
  gmail: 'GM',
  outlook: 'OL',
  stackexchange: 'SE',
}

const sampleSizeOptions = [
  { value: 100, label: '100 posts', description: 'Quick preview' },
  { value: 500, label: '500 posts', description: 'Balanced' },
  { value: 1000, label: '1000 posts', description: 'Recommended' },
  { value: 2500, label: '2500 posts', description: 'Most accurate' }
]

const dateRangeOptions = [
  { value: 30, label: '30 days' },
  { value: 90, label: '90 days' },
  { value: 180, label: '6 months' },
  { value: 365, label: '1 year' }
]

type Step = 'platforms' | 'handles' | 'options' | 'processing'

export default function ExtractPage() {
  const router = useRouter()
  const [mounted, setMounted] = useState(false)
  const [step, setStep] = useState<Step>('platforms')
  const [platforms, setPlatforms] = useState<PlatformConfig[]>([])
  const [selectedPlatforms, setSelectedPlatforms] = useState<Set<string>>(new Set())
  const [handles, setHandles] = useState<Record<string, string>>({})
  const [sampleSize, setSampleSize] = useState(1000)
  const [dateRange, setDateRange] = useState(90)
  const [filename, setFilename] = useState('personality.idiomark')
  const [isProcessing, setIsProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [isLoading, setIsLoading] = useState(true)

  // Load platforms from registry
  useEffect(() => {
    getPlatforms()
      .then(data => {
        console.log('Platforms loaded:', data.platforms?.length || 0, 'platforms')
        setPlatforms(data.platforms || [])
        setIsLoading(false)
      })
      .catch(err => {
        console.error('Failed to load platforms:', err)
        setIsLoading(false)
      })
  }, [])

  // Prevent hydration mismatch
  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 0)
    return () => clearTimeout(timer)
  }, [])

  const togglePlatform = (platformId: string) => {
    const newSelected = new Set(selectedPlatforms)
    if (newSelected.has(platformId)) {
      newSelected.delete(platformId)
      setHandles(prev => {
        const newHandles = { ...prev }
        delete newHandles[platformId]
        return newHandles
      })
    } else {
      newSelected.add(platformId)
    }
    setSelectedPlatforms(newSelected)
  }

  const updateHandle = (platformId: string, value: string) => {
    setHandles(prev => ({ ...prev, [platformId]: value }))
  }

  const handleNext = () => {
    if (step === 'platforms') {
      setStep('handles')
    } else if (step === 'handles') {
      setStep('options')
    }
  }

  const handleBack = () => {
    if (step === 'handles') {
      setStep('platforms')
    } else if (step === 'options') {
      setStep('handles')
    }
  }

  const handleExtract = async () => {
    setIsProcessing(true)
    setStep('processing')

    // Simulate progress
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 90) {
          clearInterval(progressInterval)
          return 90
        }
        return prev + 10
      })
    }, 500)

    try {
      const data: ExtractionInput = {
        platforms: Array.from(selectedPlatforms) as any,
        sampleSize,
        filename,
        dateRange: {
          from: new Date(Date.now() - dateRange * 24 * 60 * 60 * 1000),
          to: new Date()
        }
      }

      const response = await extractPersonality(data)

      clearInterval(progressInterval)
      setProgress(100)

      setTimeout(() => {
        router.push(`/results/${response.jobId}`)
      }, 500)
    } catch (error) {
      clearInterval(progressInterval)
      console.error('Extraction failed:', error)
      alert('Failed to start extraction. Please try again.')
      setStep('options')
      setIsProcessing(false)
      setProgress(0)
    }
  }

  const isHandlesValid = () => {
    for (const platformId of selectedPlatforms) {
      const platform = platforms.find(p => p.id === platformId)
      const authType = platform?.authentication?.type || 'oauth2'
      const isOAuth = ['oauth2', 'api_key'].includes(authType)
      const value = handles[platformId]

      // OAuth platforms are valid if they've initiated OAuth
      if (isOAuth && value === 'oauth_pending') continue

      // Other platforms need actual values
      if (!value || value.trim() === '') {
        return false
      }
    }
    return true
  }

  const getPlatformSymbol = (platformId: string) => {
    return platformSymbols[platformId] || '??'
  }

  // Icon mapping for platforms - returns Lucide icon component with category fallback
  const getPlatformIcon = (platformId: string, category?: string) => {
    const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
      github: Github,
      gitlab: Gitlab,
      bitbucket: Code2,
      codeberg: Code2,
      twitter: Twitter,
      facebook: Facebook,
      linkedin: Linkedin,
      discord: MessageSquare,
      reddit: MessageCircle,
      mastodon: MessageSquare,
      bluesky: MessageCircle,
      instagram: Instagram,
      pinterest: Image,
      flickr: Image,
      medium: FileText,
      substack: FileText,
      tumblr: Image,
      tiktok: Video,
      snapchat: Video,
      threads: MessageCircle,
      telegram: Send,
      slack: Slack,
      whatsapp: MessageCircle,
      signal: Send,
      youtube: Youtube,
      twitch: Twitch,
      vimeo: Video,
      soundcloud: Music,
      spotify: Music,
      behance: Image,
      minecraft: Gamepad2,
      roblox: Gamepad2,
      vrchat: Gamepad2,
      steam: Gamepad2,
      xbox: Gamepad2,
      fortnite: Gamepad2,
      epicgames: Gamepad2,
      gmail: Mail,
      outlook: Mail,
      notion: Layout,
      trello: Layout,
      asana: Layout,
      strava: Activity,
      oura: Heart,
      whoop: Activity,
      fitbit: Activity,
      goodreads: BookOpen,
      letterboxd: Film,
      yelp: Star,
      tripadvisor: Star,
      hackernews: MessageCircle,
      devto: FileText,
      stackexchange: Database,
    }

    const Icon = iconMap[platformId.toLowerCase()]
    if (Icon) return Icon

    // Category-based fallback
    const categoryMap: Record<string, React.ComponentType<{ className?: string }>> = {
      social: Share2,
      chat: MessageSquare,
      gaming: Gamepad2,
      development: Code2,
      content: FileText,
      email: Mail,
      professional: Briefcase,
      productivity: Layout,
      forum: MessageCircle,
      health: Heart,
      fitness: Activity,
      finance: Wallet,
      travel: Plane,
      food: Utensils,
      education: BookOpen,
      infrastructure: Cpu,
      security: ShieldCheck,
      utility: Zap,
    }

    return categoryMap[category?.toLowerCase() || ''] || HashIcon
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <main className="max-w-[1152px] mx-auto px-6 pt-32 pb-24 flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="w-8 h-8 mx-auto mb-6 text-sepia animate-spin" />
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
              Loading platforms
            </p>
          </div>
        </main>
      </div>
    )
  }

  const stepMeta = [
    { step: 'platforms', label: 'Platforms', num: '01' },
    { step: 'handles', label: 'Auth', num: '02' },
    { step: 'options', label: 'Options', num: '03' }
  ]

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="mx-auto max-w-[1152px] px-6 pt-32 pb-24">

        {/* Header */}
        <div className="mb-10">
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground before:content-['—_'] before:text-sepia-deep dark:before:text-sepia">
            Extract
          </p>
          <h1 className="mt-3 font-display font-medium text-4xl md:text-5xl leading-[1.05] tracking-tight">
            Extract once. Sound like you<span className="text-sepia">.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-[15px] leading-[1.62] text-foreground/80">
            Select platforms, provide handles, and generate your portable .idiomark file.
          </p>
        </div>

        {/* Progress steps — hairline index, not boxes */}
        <div className="flex items-center gap-0 mb-14 border-y border-border">
          {stepMeta.map((item, index) => (
            <div key={item.step} className="flex items-center">
              <div className={cn(
                "flex items-center gap-2.5 py-3.5 pr-6 transition-colors",
                index > 0 && "pl-6"
              )}>
                <span className={cn(
                  "font-mono text-[10px] tracking-[0.1em]",
                  step === item.step ? "text-sepia-deep dark:text-sepia" : "text-muted-foreground"
                )}>
                  {item.num}
                </span>
                <span className={cn(
                  "font-mono text-[10.5px] font-medium uppercase tracking-[0.15em]",
                  step === item.step ? "text-foreground" : "text-muted-foreground"
                )}>
                  {item.label}
                </span>
                {(['platforms', 'handles', 'options'].includes(step) && index < stepMeta.findIndex(m => m.step === step)) && (
                  <Check className="w-3.5 h-3.5 text-sepia-deep dark:text-sepia" />
                )}
                {step === item.step && (
                  <span className="ml-1 w-1 h-1 rounded-full bg-sepia" aria-hidden />
                )}
              </div>
              {index < stepMeta.length - 1 && (
                <span className="w-px h-4 bg-border" aria-hidden />
              )}
            </div>
          ))}
        </div>

        {/* Step 1: Platform Selection */}
        {step === 'platforms' && (
          <div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-px bg-border border border-border">
              {platforms.map((platform) => {
                const isSelected = selectedPlatforms.has(platform.id)
                return (
                  <button
                    key={platform.id}
                    type="button"
                    onClick={() => togglePlatform(platform.id)}
                    className={cn(
                      "p-5 text-left transition-colors bg-background",
                      isSelected
                        ? "bg-sepia-tint"
                        : "hover:bg-card"
                    )}
                  >
                    <div className="flex items-center justify-center mb-4">
                      {(() => {
                        const IconComponent = getPlatformIcon(platform.id, platform.category)
                        return <IconComponent className={cn("w-6 h-6", isSelected ? "text-sepia-deep dark:text-sepia" : "text-muted-foreground")} />
                      })()}
                    </div>
                    <h3 className="font-display text-[15px] font-medium">
                      {platform.name}
                    </h3>
                    <p className={cn(
                      "mt-1 font-mono text-[9px] uppercase tracking-[0.12em]",
                      isSelected ? "text-sepia-deep dark:text-sepia" : "text-muted-foreground"
                    )}>
                      {isSelected ? '✓ Selected' : platform.category}
                    </p>
                  </button>
                )
              })}
            </div>

            <div className="flex justify-end items-center gap-7 mt-8 pt-8 border-t border-border">
              <span className="font-mono text-[11px] text-muted-foreground">
                {selectedPlatforms.size} selected
              </span>
              <button
                onClick={handleNext}
                disabled={selectedPlatforms.size === 0}
                className="font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-foreground border-b border-sepia pb-[5px] hover:text-sepia-deep transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Continue →
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Authentication */}
        {step === 'handles' && (
          <div>
            <div className="mb-10">
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground before:content-['—_'] before:text-sepia-deep dark:before:text-sepia">
                Authenticate
              </p>
              <p className="mt-3 text-[14px] leading-[1.6] text-warning max-w-2xl">
                Most platforms require OAuth to access YOUR OWN data only.
                Entering someone else&apos;s username will NOT work.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-x-12 gap-y-8 border-t border-border pt-10">
              {Array.from(selectedPlatforms).map((platformId) => {
                const platform = platforms.find(p => p.id === platformId)!
                const symbol = getPlatformSymbol(platformId)
                const authType = platform.authentication?.type || 'oauth2'

                // Determine input type based on authentication
                const isLocalImport = ['local-export', 'log_file'].includes(authType)
                const isBotToken = ['bot_token'].includes(authType)
                const isOAuth = ['oauth2', 'api_key'].includes(authType)
                const isScraping = ['session_cookie', 'cookie'].includes(authType)

                // Generate unique IDs
                const inputId = `input-${platformId}`

                return (
                  <div key={platformId} className="border-t border-border pt-6">
                    <label htmlFor={inputId} className="flex items-center gap-3 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-foreground">
                      <span className="w-8 h-8 border border-border flex items-center justify-center">
                        {(() => {
                          const IconComponent = getPlatformIcon(platform.id, platform.category)
                          return <IconComponent className="w-4 h-4 text-muted-foreground" />
                        })()}
                      </span>
                      {platform.name} {isLocalImport ? 'Data File' : isBotToken ? 'Bot Token' : isOAuth ? '(OAuth)' : 'Access'}
                    </label>

                    {isLocalImport ? (
                      <div className="mt-4 space-y-2">
                        <input
                          id={inputId}
                          type="file"
                          onChange={(e) => updateHandle(platformId, (e.target.files?.[0]?.name || ''))}
                          className="w-full px-4 py-3 bg-transparent border border-border font-mono text-sm focus:outline-none focus:border-sepia file:mr-3 file:border-0 file:border-r file:border-border file:bg-transparent file:font-mono file:text-[11px] file:uppercase file:tracking-[0.14em]"
                        />
                        <p className="font-mono text-[10px] text-muted-foreground">
                          Upload exported {platform.name} data file
                        </p>
                      </div>
                    ) : isBotToken ? (
                      <div className="mt-4 space-y-2">
                        <input
                          id={inputId}
                          type="password"
                          value={handles[platformId] || ''}
                          onChange={(e) => updateHandle(platformId, e.target.value)}
                          placeholder="Bot token"
                          className="w-full px-4 py-3 bg-transparent border border-border font-mono text-sm focus:outline-none focus:border-sepia"
                        />
                        <p className="font-mono text-[10px] text-muted-foreground">
                          Bot must be invited to your servers first
                        </p>
                      </div>
                    ) : isScraping ? (
                      <div className="mt-4 space-y-2">
                        <input
                          id={inputId}
                          type="text"
                          value={handles[platformId] || ''}
                          onChange={(e) => updateHandle(platformId, e.target.value)}
                          placeholder="username"
                          className="w-full px-4 py-3 bg-transparent border border-border font-mono text-sm focus:outline-none focus:border-sepia"
                        />
                        <p className="font-mono text-[10px] text-warning">
                          Public data only via scraping. May violate ToS.
                        </p>
                      </div>
                    ) : (
                      // OAuth platforms
                      <div className="mt-4 space-y-2">
                        <button
                          id={inputId}
                          type="button"
                          onClick={() => {
                            // Simulate OAuth flow - toggle state
                            if (handles[platformId]) {
                              updateHandle(platformId, '')
                            } else {
                              updateHandle(platformId, 'oauth_pending')
                            }
                          }}
                          className={cn(
                            "w-full px-4 py-3 font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] border transition-colors",
                            handles[platformId]
                              ? "border-success text-success"
                              : "border-sepia text-foreground hover:bg-sepia-tint"
                          )}
                        >
                          {handles[platformId] ? (
                            '✓ Connected'
                          ) : (
                            `Connect ${platform.name}`
                          )}
                        </button>
                        <p className="font-mono text-[10px] text-muted-foreground">
                          {handles[platformId]
                            ? "Access authorized successfully"
                            : "Opens OAuth to access YOUR account data"}
                        </p>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            <div className="flex justify-between items-center mt-10 pt-8 border-t border-border">
              <button
                onClick={handleBack}
                className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground hover:text-sepia-deep transition-colors"
              >
                ← Back
              </button>
              <button
                onClick={handleNext}
                disabled={!isHandlesValid()}
                className="font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-foreground border-b border-sepia pb-[5px] hover:text-sepia-deep transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Continue →
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Options */}
        {step === 'options' && (
          <div>
            <div className="grid md:grid-cols-2 gap-x-12 gap-y-10 border-t border-border pt-10">
              {/* Sample Size */}
              <div>
                <div className="flex items-baseline gap-2.5">
                  <span className="font-mono text-[10px] text-sepia-deep dark:text-sepia">01</span>
                  <h3 className="font-display text-xl font-medium">Sample size</h3>
                </div>
                <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground mb-5">
                  Number of posts to analyze
                </p>
                <div className="divide-y divide-border border-y border-border">
                  {sampleSizeOptions.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setSampleSize(option.value)}
                      className={cn(
                        "w-full flex items-baseline justify-between py-3 transition-colors text-left",
                        sampleSize === option.value ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <span className="font-display text-[15px]">{option.label}</span>
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em]">
                        {sampleSize === option.value && (
                          <span className="text-sepia-deep dark:text-sepia">● </span>
                        )}
                        {option.description}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Date Range */}
              <div>
                <div className="flex items-baseline gap-2.5">
                  <span className="font-mono text-[10px] text-sepia-deep dark:text-sepia">02</span>
                  <h3 className="font-display text-xl font-medium">Time period</h3>
                </div>
                <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground mb-5">
                  How far back to analyze
                </p>
                <div className="divide-y divide-border border-y border-border">
                  {dateRangeOptions.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setDateRange(option.value)}
                      className={cn(
                        "w-full flex items-baseline justify-between py-3 transition-colors text-left",
                        dateRange === option.value ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      <span className="font-display text-[15px]">{option.label}</span>
                      {dateRange === option.value && (
                        <span className="text-sepia-deep dark:text-sepia text-[10px]">●</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Filename */}
            <div className="mt-10 border-t border-border pt-8">
              <h3 className="font-display text-lg font-medium mb-4">Output filename</h3>
              <input
                type="text"
                value={filename}
                onChange={(e) => setFilename(e.target.value)}
                placeholder="personality.idiomark"
                className="w-full max-w-md px-4 py-3 bg-transparent border border-border font-mono text-sm focus:outline-none focus:border-sepia"
              />
            </div>

            {/* Summary */}
            <div className="mt-10 border-t border-border pt-8">
              <h3 className="font-mono text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground before:content-['—_'] before:text-sepia-deep dark:before:text-sepia mb-5">
                Extraction summary
              </h3>
              <div className="max-w-xl font-mono text-[12.5px]">
                <div className="flex justify-between border-b border-border py-2.5">
                  <span className="text-muted-foreground">Platforms</span>
                  <span className="text-foreground text-right">
                    {Array.from(selectedPlatforms).map(id => {
                      const platform = platforms.find(p => p.id === id)
                      return platform?.name || id
                    }).join(', ')}
                  </span>
                </div>
                <div className="flex justify-between border-b border-border py-2.5">
                  <span className="text-muted-foreground">Sample size</span>
                  <span className="text-foreground">{sampleSize} posts</span>
                </div>
                <div className="flex justify-between border-b border-border py-2.5">
                  <span className="text-muted-foreground">Time period</span>
                  <span className="text-foreground">Last {dateRange} days</span>
                </div>
                <div className="flex justify-between py-2.5">
                  <span className="text-muted-foreground">Output</span>
                  <span className="text-foreground">{filename}</span>
                </div>
              </div>
            </div>

            <div className="flex justify-between items-center mt-10 pt-8 border-t border-border">
              <button
                onClick={handleBack}
                className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground hover:text-sepia-deep transition-colors"
              >
                ← Back
              </button>
              <button
                onClick={handleExtract}
                disabled={isProcessing}
                className="font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-foreground border-b border-sepia pb-[5px] hover:text-sepia-deep transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Extract → .idiomark
              </button>
            </div>
          </div>
        )}

        {/* Processing */}
        {step === 'processing' && (
          <div className="border-t border-border pt-16 text-center">
            <Loader2 className="w-8 h-8 mx-auto mb-8 text-sepia animate-spin" />
            <h2 className="font-display font-medium text-3xl tracking-tight">
              Extracting<span className="text-sepia">.</span>
            </h2>
            <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground">
              This may take a moment
            </p>

            {/* Progress Bar */}
            <div className="max-w-md mx-auto mt-10 mb-4">
              <div className="h-[3px] bg-border overflow-hidden">
                <div
                  className="h-full bg-sepia transition-all duration-300"
                  style={{ width: mounted ? `${progress}%` : '0%' }}
                />
              </div>
            </div>
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
              {mounted ? `${progress}% complete` : '0% complete'}
            </p>

            {/* Status Steps */}
            <div className="grid grid-cols-3 gap-px bg-border border border-border max-w-lg mx-auto mt-12">
              {[
                { at: 30, num: '01', label: 'Fetching' },
                { at: 60, num: '02', label: 'Analyzing' },
                { at: 90, num: '03', label: 'Generating' },
              ].map((s) => (
                <div
                  key={s.num}
                  className={cn(
                    "p-5 text-center transition-colors",
                    progress >= s.at ? "bg-sepia-tint" : "bg-background"
                  )}
                >
                  <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">{s.num}</p>
                  <p className={cn(
                    "mt-1 font-display text-[15px] font-medium",
                    progress >= s.at ? "text-foreground" : "text-muted-foreground"
                  )}>
                    {s.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}
