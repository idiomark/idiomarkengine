'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import {
  Loader2,
  ArrowLeft,
  Sparkles,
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
        <main className="max-w-4xl mx-auto px-6 py-24 flex items-center justify-center">
          <div className="text-center animate-entry">
            <Loader2 className="w-12 h-12 mx-auto mb-6 text-primary animate-spin" />
            <p className="font-mono-display text-sm text-muted-foreground">
              [ LOADING PLATFORMS ]
            </p>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Ambient archival glow */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/5 rounded-full blur-3xl"></div>
      </div>

      <Navigation />
      <main className="relative z-10 max-w-5xl mx-auto px-4 md:px-6 lg:px-8 pt-32 pb-24">

        {/* Header */}
        <div className="mb-12 animate-entry">
          <div className="flex flex-wrap items-center gap-4 mb-6">
            <div className="archive-badge">
              <span>EXTRACT</span>
              <span className="w-1.5 h-1.5 bg-background rounded-full animate-pulse"></span>
              <span>MODULE</span>
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
              <span className="font-mono-display text-[10px] uppercase tracking-widest text-primary">V1 INFRASTRUCTURE</span>
            </div>
          </div>
          <h1 className="font-display text-5xl md:text-6xl font-light mb-4 text-center">
            Extract Your<br />
            <span className="text-primary italic">Digital Self</span>
          </h1>
          <p className="font-display text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed text-center">
            Select platforms, provide handles, and generate your portable .idiomark file
          </p>
        </div>

        {/* Progress Steps - Archival Style */}
        <div className="flex items-center justify-center mb-16 gap-0 animate-entry animate-entry-2">
          {[
            { step: 'platforms', label: 'PLATFORMS', num: '01' },
            { step: 'handles', label: 'AUTH', num: '02' },
            { step: 'options', label: 'OPTIONS', num: '03' }
          ].map((item, index, arr) => (
            <div key={item.step} className="flex items-center">
              <div className={cn(
                "flex items-center gap-3 px-4 py-3 archive-border-thick transition-all",
                step === item.step
                  ? "bg-primary text-background emboss-raised"
                  : "bg-card/50 aged-paper"
              )}>
                <span className="font-mono-display text-lg font-light">
                  {item.num}
                </span>
                <span className="font-mono-display text-xs uppercase tracking-wider hidden sm:inline">
                  {item.label}
                </span>
                {['platforms', 'handles', 'options'].includes(step) && (
                  <Check className="w-4 h-4" />
                )}
              </div>
              {index < arr.length - 1 && (
                <div className={cn(
                  "w-16 h-px bg-primary/30 mx-2",
                  ['handles', 'options'].includes(step) && "bg-primary",
                  step === item.step && "bg-primary"
                )}></div>
              )}
            </div>
          ))}
        </div>

        {/* Step 1: Platform Selection */}
        {step === 'platforms' && (
          <div className="space-y-12 animate-entry animate-entry-3">
            <div className="text-center mb-8">
              <p className="font-mono-display text-sm text-muted-foreground">
                [ SELECT DATA SOURCES ]
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {platforms.map((platform) => {
                const isSelected = selectedPlatforms.has(platform.id)
                return (
                  <button
                    key={platform.id}
                    type="button"
                    onClick={() => togglePlatform(platform.id)}
                    className={cn(
                      "archive-border-thick p-6 text-left transition-all hover-lift aged-paper relative overflow-hidden",
                      isSelected
                        ? "bg-primary/20 border-primary text-foreground"
                        : "bg-card/50 hover:bg-card"
                    )}
                  >
                    {/* DNA Pattern Background */}
                    <div className="absolute inset-0 opacity-5 pointer-events-none">
                      <svg viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
                        <defs>
                          <pattern id={`dnaPattern${platform.id}`} x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
                            <circle cx="10" cy="10" r="2" fill="currentColor" className="text-primary"/>
                            <line x1="10" y1="0" x2="10" y2="20" stroke="currentColor" strokeWidth="0.5" className="text-primary"/>
                          </pattern>
                        </defs>
                        <rect width="100" height="100" fill={`url(#dnaPattern${platform.id})`}/>
                      </svg>
                    </div>

                    {/* Corner decorations */}
                    <div className="absolute top-0 left-0 w-4 h-4 border-t border-l border-primary/20 pointer-events-none"></div>
                    <div className="absolute top-0 right-0 w-4 h-4 border-t border-r border-primary/20 pointer-events-none"></div>
                    <div className="absolute bottom-0 left-0 w-4 h-4 border-b border-l border-primary/20 pointer-events-none"></div>
                    <div className="absolute bottom-0 right-0 w-4 h-4 border-b border-r border-primary/20 pointer-events-none"></div>

                    <div className="relative z-0">
                      <div className="flex items-center justify-center mb-4 transition-transform group-hover:scale-110">
                      {(() => {
                        const IconComponent = getPlatformIcon(platform.id, platform.category)
                        return <IconComponent className="w-8 h-8 text-primary" />
                      })()}
                    </div>
                      <h3 className="font-display text-base font-light mb-1">
                        {platform.name}
                      </h3>
                      <p className="font-mono-display text-xs text-muted-foreground uppercase tracking-wider">
                        {isSelected ? '✓ SELECTED' : platform.category}
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>

            <div className="flex justify-center pt-8 border-t border-primary/20">
              <Button
                onClick={handleNext}
                disabled={selectedPlatforms.size === 0}
                className="bg-primary text-background hover:bg-accent font-mono-display text-sm px-12 py-4 archive-border-thick emboss-raised hover-lift disabled:opacity-50 disabled:cursor-not-allowed"
              >
                CONTINUE →
              </Button>
            </div>
          </div>
        )}

        {/* Step 2: Authentication */}
        {step === 'handles' && (
          <div className="space-y-12 animate-entry">
            <div className="text-center mb-8">
              <p className="font-mono-display text-sm text-muted-foreground">
                [ AUTHENTICATE PLATFORMS ]
              </p>
              <p className="font-mono-display text-xs text-accent mt-2 max-w-2xl mx-auto">
                ⚠️ Most platforms require OAuth to access YOUR OWN data only.<br/>
                Entering someone else's username will NOT work.
              </p>
            </div>

            <div className="archive-border-thick bg-card/50 p-8 md:p-12 aged-paper emboss-raised relative overflow-hidden">
              {/* DNA Pattern Background */}
              <div className="absolute inset-0 opacity-5 pointer-events-none">
                <svg viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
                  <defs>
                    <pattern id="dnaPatternAuth" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
                      <circle cx="10" cy="10" r="2" fill="currentColor" className="text-primary"/>
                      <line x1="10" y1="0" x2="10" y2="20" stroke="currentColor" strokeWidth="0.5" className="text-primary"/>
                    </pattern>
                  </defs>
                  <rect width="100" height="100" fill="url(#dnaPatternAuth)"/>
                </svg>
              </div>

              {/* Corner decorations */}
              <div className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-primary/30 pointer-events-none"></div>
              <div className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-primary/30 pointer-events-none"></div>
              <div className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-primary/30 pointer-events-none"></div>
              <div className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-primary/30 pointer-events-none"></div>

              <div className="relative z-0 grid md:grid-cols-2 gap-8">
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
                    <div key={platformId} className="space-y-3">
                      <label htmlFor={inputId} className="flex items-center gap-3 font-mono-display text-sm uppercase tracking-wider">
                        <span className="w-10 h-10 archive-border flex items-center justify-center bg-card/50">
                          {(() => {
                            const IconComponent = getPlatformIcon(platform.id, platform.category)
                            return <IconComponent className="w-5 h-5 text-primary" />
                          })()}
                        </span>
                        {platform.name} {isLocalImport ? 'Data File' : isBotToken ? 'Bot Token' : isOAuth ? '(OAuth)' : 'Access'}
                      </label>

                      {isLocalImport ? (
                        <div className="space-y-2">
                          <input
                            id={inputId}
                            type="file"
                            onChange={(e) => updateHandle(platformId, (e.target.files?.[0]?.name || ''))}
                            className="w-full px-4 py-3 bg-background archive-border font-mono-display text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                          />
                          <p className="font-mono-display text-xs text-muted-foreground">
                            Upload exported {platform.name} data file
                          </p>
                        </div>
                      ) : isBotToken ? (
                        <div className="space-y-2">
                          <input
                            id={inputId}
                            type="password"
                            value={handles[platformId] || ''}
                            onChange={(e) => updateHandle(platformId, e.target.value)}
                            placeholder="Bot token"
                            className="w-full px-4 py-3 bg-background archive-border font-mono-display text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                          />
                          <p className="font-mono-display text-xs text-muted-foreground">
                            Bot must be invited to your servers first
                          </p>
                        </div>
                      ) : isScraping ? (
                        <div className="space-y-2">
                          <input
                            id={inputId}
                            type="text"
                            value={handles[platformId] || ''}
                            onChange={(e) => updateHandle(platformId, e.target.value)}
                            placeholder="username"
                            className="w-full px-4 py-3 bg-background archive-border font-mono-display text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                          />
                          <p className="font-mono-display text-xs text-accent">
                            Public data only via scraping. May violate ToS.
                          </p>
                        </div>
                      ) : (
                        // OAuth platforms
                        <div className="space-y-2">
                          <Button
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
                              "w-full px-4 py-3 archive-border font-mono-display text-sm transition-all relative overflow-hidden",
                              handles[platformId]
                                ? "bg-emerald-500/10 border-emerald-500 text-emerald-500 hover:bg-emerald-500/20"
                                : "bg-primary text-background hover:bg-accent"
                            )}
                          >
                            {handles[platformId] ? (
                              <>
                                <Check className="w-4 h-4 mr-2" />
                                CONNECTED
                              </>
                            ) : (
                              `Connect ${platform.name}`
                            )}
                          </Button>
                          <p className="font-mono-display text-xs text-muted-foreground">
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
            </div>

            <div className="flex justify-center gap-4 pt-8">
              <Button
                onClick={handleBack}
                className="bg-transparent archive-border-thick font-mono-display text-sm px-8 py-4 hover:bg-card/50 hover-lift text-primary"
              >
                ← BACK
              </Button>
              <Button
                onClick={handleNext}
                disabled={!isHandlesValid()}
                className="bg-primary text-background hover:bg-accent font-mono-display text-sm px-8 py-4 archive-border-thick emboss-raised hover-lift disabled:opacity-50 disabled:cursor-not-allowed"
              >
                CONTINUE →
              </Button>
            </div>
          </div>
        )}

        {/* Step 3: Options */}
        {step === 'options' && (
          <div className="space-y-12 animate-entry">
            <div className="text-center mb-8">
              <p className="font-mono-display text-sm text-muted-foreground">
                [ CONFIGURE EXTRACTION ]
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6 mb-8">
              {/* Sample Size */}
              <div className="archive-border-thick bg-card/50 p-6 aged-paper hover-lift">
                <div className="flex items-center gap-3 mb-6">
                  <Hash className="w-5 h-5 text-primary" />
                  <h3 className="font-display text-xl font-light">Sample Size</h3>
                </div>
                <p className="font-mono-display text-xs text-muted-foreground mb-4">
                  NUMBER OF POSTS TO ANALYZE
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {sampleSizeOptions.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setSampleSize(option.value)}
                      className={cn(
                        "archive-border p-4 transition-all text-left",
                        sampleSize === option.value
                          ? "bg-primary/20 border-primary text-foreground"
                          : "bg-card/50 hover:bg-card"
                      )}
                    >
                      <div className="font-display font-light">{option.label}</div>
                      <div className="font-mono-display text-xs text-muted-foreground">{option.description}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Date Range */}
              <div className="archive-border-thick bg-card/50 p-6 aged-paper hover-lift">
                <div className="flex items-center gap-3 mb-6">
                  <Calendar className="w-5 h-5 text-primary" />
                  <h3 className="font-display text-xl font-light">Time Period</h3>
                </div>
                <p className="font-mono-display text-xs text-muted-foreground mb-4">
                  HOW FAR BACK TO ANALYZE
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {dateRangeOptions.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setDateRange(option.value)}
                      className={cn(
                        "archive-border p-4 transition-all",
                        dateRange === option.value
                          ? "bg-primary/20 border-primary text-foreground"
                          : "bg-card/50 hover:bg-card"
                      )}
                    >
                      <div className="font-display font-light">{option.label}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Filename */}
            <div className="archive-border-thick bg-card/50 p-6 aged-paper">
              <h3 className="font-display text-lg font-light mb-4">Output Filename</h3>
              <input
                type="text"
                value={filename}
                onChange={(e) => setFilename(e.target.value)}
                placeholder="personality.idiomark"
                className="w-full px-4 py-3 bg-background archive-border font-mono-display text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>

            {/* Summary */}
            <div className="archive-border-thick bg-card/50 p-6 aged-paper">
              <h3 className="font-mono-display text-sm text-muted-foreground mb-4">
                [ EXTRACTION SUMMARY ]
              </h3>
              <div className="space-y-3 font-mono-display text-sm">
                <div className="flex justify-between border-b border-primary/20 pb-2">
                  <span className="text-muted-foreground">Platforms</span>
                  <span className="font-semibold">
                    {Array.from(selectedPlatforms).map(id => {
                      const platform = platforms.find(p => p.id === id)
                      return platform?.name || id
                    }).join(', ')}
                  </span>
                </div>
                <div className="flex justify-between border-b border-primary/20 pb-2">
                  <span className="text-muted-foreground">Sample Size</span>
                  <span className="font-semibold">{sampleSize} posts</span>
                </div>
                <div className="flex justify-between border-b border-primary/20 pb-2">
                  <span className="text-muted-foreground">Time Period</span>
                  <span className="font-semibold">Last {dateRange} days</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Output</span>
                  <span className="font-semibold">{filename}</span>
                </div>
              </div>
            </div>

            <div className="flex justify-center gap-4 pt-8 border-t border-primary/20">
              <Button
                onClick={handleBack}
                className="bg-transparent archive-border-thick font-mono-display text-sm px-8 py-4 hover:bg-card/50 hover-lift"
              >
                ← BACK
              </Button>
              <Button
                onClick={handleExtract}
                disabled={isProcessing}
                className="bg-primary text-background hover:bg-accent font-mono-display text-sm px-10 py-4 archive-border-thick emboss-raised hover-lift disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Sparkles className="w-4 h-4 mr-2" />
                EXTRACT.Idiomark
              </Button>
            </div>
          </div>
        )}

        {/* Processing */}
        {step === 'processing' && (
          <div className="animate-entry">
            <div className="archive-border-thick bg-card/50 p-12 md:p-16 text-center aged-paper emboss-raised">
              <div className="w-20 h-20 mx-auto mb-8 relative">
                <Loader2 className="w-20 h-20 text-primary animate-spin" />
              </div>
              <h2 className="font-display text-3xl font-light mb-4">
                Extracting Your <span className="text-primary italic">Digital Self</span>
              </h2>
              <p className="font-mono-display text-sm text-muted-foreground mb-8">
                THIS MAY TAKE A MOMENT...
              </p>

              {/* Progress Bar */}
              <div className="max-w-md mx-auto mb-8">
                <div className="h-4 archive-border bg-background overflow-hidden">
                  <div
                    className="h-full bg-primary transition-all duration-300"
                    style={{ width: mounted ? `${progress}%` : '0%' }}
                  />
                </div>
              </div>
              <p className="font-mono-display text-sm text-muted-foreground mb-12">
                {mounted ? `${progress}% COMPLETE` : '0% COMPLETE'}
              </p>

              {/* Status Steps */}
              <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto">
                <div className={cn(
                  "archive-border p-4 text-center transition-all aged-paper",
                  progress >= 30 ? "bg-primary/20 border-primary text-foreground" : "bg-card/50"
                )}>
                  <p className="font-mono-display text-xs mb-1">STEP 01</p>
                  <p className="font-display text-lg font-light">FETCHING</p>
                </div>
                <div className={cn(
                  "archive-border p-4 text-center transition-all aged-paper",
                  progress >= 60 ? "bg-primary/20 border-primary text-foreground" : "bg-card/50"
                )}>
                  <p className="font-mono-display text-xs mb-1">STEP 02</p>
                  <p className="font-display text-lg font-light">ANALYZING</p>
                </div>
                <div className={cn(
                  "archive-border p-4 text-center transition-all aged-paper",
                  progress >= 90 ? "bg-primary/20 border-primary text-foreground" : "bg-card/50"
                )}>
                  <p className="font-mono-display text-xs mb-1">STEP 03</p>
                  <p className="font-display text-lg font-light">GENERATING</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}
