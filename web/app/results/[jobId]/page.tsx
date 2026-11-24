"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  CheckCircle2,
  Download,
  Copy,
  Share2,
  Sparkles,
  TrendingUp,
  MessageCircle,
  BarChart3,
  Brain,
  Loader2
} from "lucide-react"
import { VoiceRadarChart } from "@/components/idiomark/voice-radar-chart"
import { ValuesWordCloud } from "@/components/idiomark/values-word-cloud"
import { DomainBarChart } from "@/components/idiomark/domain-bar-chart"
import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"

// Types matching the Idiomark schema
interface Voice {
  tone: {
    primary: string
    secondary?: string
    confidence: number
  }
  formality: number
  humor: number
  sarcasm: number
  enthusiasm: number
  directness: number
}

interface Patterns {
  sentence_length: {
    mean: number
    stddev: number
  }
  paragraph_length?: {
    mean: number
    stddev: number
  }
  emoji_usage: {
    frequency: 'none' | 'low' | 'medium' | 'high'
    top_emojis: string[]
    position?: 'start' | 'end' | 'mixed'
  }
  punctuation: {
    exclamation_frequency: number
    question_frequency: number
    ellipsis_usage: 'none' | 'low' | 'medium' | 'high'
  }
  capitalization?: {
    all_caps_frequency: number
    random_caps: boolean
  }
}

interface Domain {
  name: string
  confidence: number
  evidence?: string[]
}

interface Value {
  name: string
  sentiment: 'positive' | 'negative' | 'neutral'
  confidence: number
}

interface Knowledge {
  frequent_terms: string[]
  mentions: {
    people?: string[]
    projects?: string[]
    organizations?: string[]
  }
  topics: {
    primary: string[]
    secondary?: string[]
  }
}

interface Personality {
  voice: Voice
  patterns: Patterns
  domains: Domain[]
  values: Value[]
  knowledge: Knowledge
}

interface IdiomarkFile {
  idiomark: string
  id: string
  created: string
  updated: string
  metadata: {
    entity: {
      name?: string
      type: string
      sources: string[]
    }
    extraction: {
      date: string
      sample_size: number
      timeframe: {
        from: string
        to: string
      }
    }
    validator?: string
  }
  personality: Personality
  signature?: string
}

interface JobResponse {
  status: 'processing' | 'completed' | 'failed'
  result?: IdiomarkFile
  error?: string
  platforms?: string[]
  sampleSize?: number
  filename?: string
  createdAt?: string
}

export default function ResultsPage() {
  const params = useParams()
  const router = useRouter()
  const jobId = params.jobId as string

  const [jobStatus, setJobStatus] = useState<'processing' | 'completed' | 'failed'>('processing')
  const [idiomarkFile, setIdiomarkFile] = useState<IdiomarkFile | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  // Poll job status
  useEffect(() => {
    const pollJob = async () => {
      try {
        const response = await fetch(`/api/jobs/${jobId}`)
        if (!response.ok) {
          throw new Error('Failed to fetch job status')
        }
        const data: JobResponse = await response.json()
        setJobStatus(data.status)

        if (data.status === 'completed' && data.result) {
          setIdiomarkFile(data.result)
        } else if (data.status === 'failed') {
          setError(data.error || 'Job failed')
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error')
      }
    }

    // Initial poll
    pollJob()

    // Continue polling if not completed/failed
    if (jobStatus !== 'completed' && jobStatus !== 'failed') {
      const interval = setInterval(pollJob, 2000)
      return () => clearInterval(interval)
    }
  }, [jobId, jobStatus])

  const handleDownload = () => {
    if (!idiomarkFile) return
    const blob = new Blob([JSON.stringify(idiomarkFile, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${idiomarkFile.id}.idiomark`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleCopy = async () => {
    if (!idiomarkFile) return
    await navigator.clipboard.writeText(JSON.stringify(idiomarkFile, null, 2))
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleShare = async () => {
    if (typeof window !== 'undefined') {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'bg-emerald-500'
    if (confidence >= 0.6) return 'bg-yellow-500'
    return 'bg-red-500'
  }

  const getConfidenceTextColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-emerald-400'
    if (confidence >= 0.6) return 'text-yellow-400'
    return 'text-red-400'
  }

  // Loading state
  if (jobStatus === 'processing') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center relative overflow-hidden">
        {/* Ambient archival glow */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/5 rounded-full blur-3xl pointer-events-none"></div>

        <div className="archive-border-thick bg-card/50 p-12 md:p-16 text-center aged-paper emboss-raised max-w-lg w-full mx-4">
          <div className="w-20 h-20 mx-auto mb-8 relative">
            <Loader2 className="w-20 h-20 text-primary animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="w-2 h-2 bg-primary rounded-full animate-pulse"></span>
            </div>
          </div>
          <h2 className="font-display text-3xl font-light mb-4">
            Analyzing <span className="text-primary italic">Personality</span>
          </h2>
          <p className="font-mono-display text-sm text-muted-foreground mb-8 uppercase tracking-wider">
            [ PROCESSING DATA STREAMS ]
          </p>

          <div className="space-y-4 text-left border-t border-primary/20 pt-6">
            <div className="flex items-center justify-between text-xs font-mono-display">
              <span className="text-muted-foreground">FETCHING DATA</span>
              <span className="text-primary">COMPLETE</span>
            </div>
            <div className="flex items-center justify-between text-xs font-mono-display">
              <span className="text-muted-foreground">PATTERN RECOGNITION</span>
              <span className="text-primary animate-pulse">IN PROGRESS...</span>
            </div>
            <div className="flex items-center justify-between text-xs font-mono-display opacity-50">
              <span className="text-muted-foreground">GENERATING PROFILE</span>
              <span className="text-muted-foreground">PENDING</span>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Error state
  if (error || jobStatus === 'failed') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center relative overflow-hidden">
        <div className="archive-border-thick bg-card/50 p-12 text-center aged-paper max-w-lg w-full mx-4 border-destructive/50">
          <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-destructive/20">
            <span className="font-display text-4xl text-destructive">!</span>
          </div>
          <h2 className="font-display text-2xl text-foreground mb-2">Generation Failed</h2>
          <p className="font-mono-display text-sm text-destructive mb-8">{error || 'An unknown error occurred during extraction'}</p>
          <Button
            onClick={() => router.push('/')}
            className="bg-primary text-background hover:bg-accent font-mono-display text-sm px-8 py-3 archive-border"
          >
            TRY AGAIN
          </Button>
        </div>
      </div>
    )
  }

  // No data state
  if (!idiomarkFile) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="archive-border-thick bg-card/50 p-12 text-center aged-paper">
          <h2 className="font-display text-2xl text-foreground mb-2">No Data Found</h2>
          <p className="font-mono-display text-sm text-muted-foreground mb-6">Unable to retrieve personality profile</p>
          <Button
            onClick={() => router.push('/')}
            className="bg-primary text-background hover:bg-accent font-mono-display text-sm px-8 py-3 archive-border"
          >
            RETURN HOME
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Ambient archival glow */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[100px] opacity-20"></div>
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-accent/5 rounded-full blur-[100px] opacity-20"></div>
      </div>

      <Navigation />

      <main className="relative z-10 max-w-6xl mx-auto px-6 pt-32 pb-24">
        {/* Success Header */}
        <div className="mb-12 animate-entry">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 border-b border-primary/20 pb-8">
            <div className="flex items-center gap-6">
              <div className="w-16 h-16 bg-primary/10 archive-border flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8 text-primary" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                   <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full bg-primary/10 border border-primary/20">
                     <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></span>
                     <span className="font-mono-display text-[9px] uppercase tracking-widest text-primary">V1 INFRASTRUCTURE</span>
                   </div>
                   <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 font-mono-display text-[9px] tracking-wider rounded-none uppercase">
                     Extraction Complete
                   </Badge>
                   <span className="font-mono-display text-[9px] text-muted-foreground ml-1">ID: {idiomarkFile.id}</span>
                </div>
                <h1 className="font-display text-3xl md:text-4xl font-light text-foreground">
                  Profile <span className="text-primary italic">Generated</span>
                </h1>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-3">
              <Button
                onClick={handleDownload}
                className="bg-primary text-background hover:bg-accent font-mono-display text-sm px-6 py-3 archive-border emboss-raised hover-lift"
              >
                <Download className="w-4 h-4 mr-2" />
                DOWNLOAD .Idiomark
              </Button>
              <Button
                onClick={handleShare}
                variant="outline"
                className="bg-transparent border-primary/30 text-foreground hover:bg-primary/5 hover:border-primary/50 font-mono-display text-sm px-6 py-3 rounded-none transition-all"
              >
                <Share2 className="w-4 h-4 mr-2" />
                {copied ? 'COPIED!' : 'SHARE'}
              </Button>
            </div>
          </div>
        </div>

        {/* Personality Dashboard */}
        <div className="grid md:grid-cols-2 gap-8 mb-8 animate-entry animate-entry-2">
          {/* Voice Visualization */}
          <div className="archive-border-thick bg-card/50 p-8 aged-paper hover-lift">
            <div className="flex items-center gap-3 mb-8 border-b border-primary/10 pb-4">
              <MessageCircle className="w-5 h-5 text-primary" />
              <div>
                <h2 className="font-display text-xl font-light text-foreground">Voice Profile</h2>
                <p className="font-mono-display text-xs text-muted-foreground uppercase tracking-wider">Communication DNA</p>
              </div>
            </div>
            
            <div className="space-y-8">
              {/* Primary Tone Badge */}
              <div className="flex items-center justify-between p-6 bg-primary/5 archive-border">
                <div>
                  <p className="font-mono-display text-xs text-muted-foreground mb-1 uppercase tracking-wider">Primary Tone</p>
                  <p className="font-display text-3xl text-foreground capitalize">
                    {idiomarkFile.personality.voice.tone.primary}
                  </p>
                  {idiomarkFile.personality.voice.tone.secondary && (
                    <p className="font-mono-display text-xs text-primary mt-1">
                      + {idiomarkFile.personality.voice.tone.secondary} undertones
                    </p>
                  )}
                </div>
                <div className="text-right">
                  <div className="font-display text-4xl text-primary">
                    {Math.round(idiomarkFile.personality.voice.tone.confidence * 100)}%
                  </div>
                  <p className="font-mono-display text-xs text-muted-foreground uppercase tracking-wider">Confidence</p>
                </div>
              </div>

              {/* Voice Attributes */}
              <div className="space-y-5">
                {[
                  { label: 'Formality', value: idiomarkFile.personality.voice.formality },
                  { label: 'Humor', value: idiomarkFile.personality.voice.humor },
                  { label: 'Sarcasm', value: idiomarkFile.personality.voice.sarcasm },
                  { label: 'Enthusiasm', value: idiomarkFile.personality.voice.enthusiasm },
                  { label: 'Directness', value: idiomarkFile.personality.voice.directness }
                ].map((attr) => (
                  <div key={attr.label}>
                    <div className="flex justify-between mb-2 font-mono-display text-xs tracking-wider">
                      <span className="text-muted-foreground uppercase">{attr.label}</span>
                      <span className="text-primary">{Math.round(attr.value * 100)}%</span>
                    </div>
                    <div className="relative h-1.5 bg-secondary w-full overflow-hidden">
                      <div 
                        className="absolute h-full bg-primary transition-all duration-500"
                        style={{ width: `${attr.value * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Emoji & Patterns Usage */}
          <div className="space-y-8">
            <div className="archive-border-thick bg-card/50 p-8 aged-paper hover-lift">
              <div className="flex items-center gap-3 mb-6 border-b border-primary/10 pb-4">
                <Sparkles className="w-5 h-5 text-primary" />
                <div>
                  <h2 className="font-display text-xl font-light text-foreground">Expression Patterns</h2>
                  <p className="font-mono-display text-xs text-muted-foreground uppercase tracking-wider">Digital Body Language</p>
                </div>
              </div>
              
              <div className="mb-8">
                <div className="flex gap-4 mb-4">
                  <Badge variant="outline" className="rounded-none border-primary/20 text-primary font-mono-display text-xs uppercase bg-primary/5">
                    Frequency: {idiomarkFile.personality.patterns.emoji_usage.frequency}
                  </Badge>
                  {idiomarkFile.personality.patterns.emoji_usage.position && (
                    <Badge variant="outline" className="rounded-none border-border text-muted-foreground font-mono-display text-xs uppercase">
                      Position: {idiomarkFile.personality.patterns.emoji_usage.position}
                    </Badge>
                  )}
                </div>

                <div className="flex flex-wrap gap-3">
                  {idiomarkFile.personality.patterns.emoji_usage.top_emojis.map((emoji, index) => (
                    <div
                      key={index}
                      className="w-14 h-14 bg-card archive-border flex items-center justify-center text-2xl hover:bg-accent/10 transition-colors cursor-default"
                      title={`#${index + 1} most used`}
                    >
                      {emoji}
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-5 bg-card/50 archive-border">
                <p className="font-mono-display text-xs text-muted-foreground mb-4 uppercase tracking-wider">Punctuation DNA</p>
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <p className="text-xs text-muted-foreground font-mono-display mb-1">EXCLAMATIONS</p>
                    <p className="font-display text-2xl text-foreground">
                      {Math.round(idiomarkFile.personality.patterns.punctuation.exclamation_frequency * 100)}%
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground font-mono-display mb-1">QUESTIONS</p>
                    <p className="font-display text-2xl text-foreground">
                      {Math.round(idiomarkFile.personality.patterns.punctuation.question_frequency * 100)}%
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Writing Patterns */}
            <div className="archive-border-thick bg-card/50 p-8 aged-paper hover-lift">
              <div className="flex items-center gap-3 mb-6 border-b border-primary/10 pb-4">
                <TrendingUp className="w-5 h-5 text-primary" />
                <div>
                  <h2 className="font-display text-xl font-light text-foreground">Structure</h2>
                  <p className="font-mono-display text-xs text-muted-foreground uppercase tracking-wider">Writing Mechanics</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <p className="font-mono-display text-xs text-muted-foreground mb-1 uppercase">Avg. Sentence</p>
                  <p className="font-display text-2xl text-foreground">
                    {idiomarkFile.personality.patterns.sentence_length.mean.toFixed(1)} <span className="text-sm text-muted-foreground">words</span>
                  </p>
                </div>
                <div>
                  <p className="font-mono-display text-xs text-muted-foreground mb-1 uppercase">All Caps</p>
                  <p className="font-display text-2xl text-foreground">
                    {idiomarkFile.personality.patterns.capitalization ? Math.round(idiomarkFile.personality.patterns.capitalization.all_caps_frequency * 100) : 0}%
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Domains & Values Grid */}
        <div className="grid md:grid-cols-2 gap-8 mb-8 animate-entry animate-entry-3">
          {/* Domains Section */}
          <div className="archive-border-thick bg-card/50 p-8 aged-paper hover-lift">
            <div className="flex items-center gap-3 mb-6 border-b border-primary/10 pb-4">
              <BarChart3 className="w-5 h-5 text-primary" />
              <div>
                <h2 className="font-display text-xl font-light text-foreground">Knowledge Base</h2>
                <p className="font-mono-display text-xs text-muted-foreground uppercase tracking-wider">Detected Expertise</p>
              </div>
            </div>
            <div className="py-2">
              <DomainBarChart data={idiomarkFile.personality.domains} />
            </div>
          </div>

          {/* Values Section */}
          <div className="archive-border-thick bg-card/50 p-8 aged-paper hover-lift">
            <div className="flex items-center gap-3 mb-6 border-b border-primary/10 pb-4">
              <Brain className="w-5 h-5 text-primary" />
              <div>
                <h2 className="font-display text-xl font-light text-foreground">Core Values</h2>
                <p className="font-mono-display text-xs text-muted-foreground uppercase tracking-wider">Signal Detection</p>
              </div>
            </div>
            <div className="py-2">
              <div className="flex flex-wrap gap-2">
                {idiomarkFile.personality.values.map((value) => (
                  <div
                    key={value.name}
                    className={cn(
                      "group flex items-center justify-between p-3 archive-border transition-all w-full",
                      value.sentiment === 'positive' 
                        ? "bg-primary/5 border-primary/20" 
                        : value.sentiment === 'negative'
                        ? "bg-destructive/5 border-destructive/20"
                        : "bg-card/30"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <Badge 
                        variant="outline" 
                        className={cn(
                          "rounded-none font-mono-display text-[10px] uppercase tracking-wider border-opacity-50",
                          value.sentiment === 'positive' ? "text-primary border-primary" : 
                          value.sentiment === 'negative' ? "text-destructive border-destructive" :
                          "text-muted-foreground border-border"
                        )}
                      >
                        {value.sentiment}
                      </Badge>
                      <span className="font-display text-sm font-medium capitalize">{value.name}</span>
                    </div>
                    <span className="font-mono-display text-xs text-muted-foreground opacity-60">
                      {Math.round(value.confidence * 100)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Advanced Visualizations */}
        <div className="grid md:grid-cols-2 gap-8 mb-12 animate-entry animate-entry-3">
          {/* Voice Radar Chart */}
          <div className="archive-border-thick bg-card/50 p-8 aged-paper hover-lift flex flex-col items-center">
            <div className="w-full flex items-center gap-3 mb-8 border-b border-primary/10 pb-4">
              <MessageCircle className="w-5 h-5 text-primary" />
              <div>
                <h2 className="font-display text-xl font-light text-foreground">Radar Analysis</h2>
                <p className="font-mono-display text-xs text-muted-foreground uppercase tracking-wider">Multi-axis Evaluation</p>
              </div>
            </div>
            <div className="py-4">
              <VoiceRadarChart
                metrics={[
                  { name: 'Formal', value: idiomarkFile.personality.voice.formality, label: 'FORMAL' },
                  { name: 'Humor', value: idiomarkFile.personality.voice.humor, label: 'HUMOR' },
                  { name: 'Sarcasm', value: idiomarkFile.personality.voice.sarcasm, label: 'SARCASM' },
                  { name: 'Enthusiasm', value: idiomarkFile.personality.voice.enthusiasm, label: 'ENTHUSIASM' },
                  { name: 'Directness', value: idiomarkFile.personality.voice.directness, label: 'DIRECT' }
                ]}
                size={300}
              />
            </div>
          </div>

          {/* Values Word Cloud */}
          <div className="archive-border-thick bg-card/50 p-8 aged-paper hover-lift">
            <div className="flex items-center gap-3 mb-8 border-b border-primary/10 pb-4">
              <Brain className="w-5 h-5 text-primary" />
              <div>
                <h2 className="font-display text-xl font-light text-foreground">Signal Cloud</h2>
                <p className="font-mono-display text-xs text-muted-foreground uppercase tracking-wider">Weighted Topic Graph</p>
              </div>
            </div>
            <div className="py-4">
              <ValuesWordCloud values={idiomarkFile.personality.values} />
            </div>
          </div>
        </div>

        {/* Metadata Footer */}
        <div className="archive-border bg-card/30 p-6">
          <div className="flex flex-wrap gap-8 text-xs font-mono-display text-muted-foreground uppercase tracking-wider justify-center md:justify-start">
            <div>
              <span className="opacity-50 mr-2">SESSION ID:</span>
              <span className="text-foreground">{idiomarkFile.id}</span>
            </div>
            <div>
              <span className="opacity-50 mr-2">SAMPLE SIZE:</span>
              <span className="text-foreground">{idiomarkFile.metadata.extraction.sample_size.toLocaleString()} ITEMS</span>
            </div>
            <div>
              <span className="opacity-50 mr-2">VERSION:</span>
              <span className="text-foreground">{idiomarkFile.idiomark}</span>
            </div>
            <div>
              <span className="opacity-50 mr-2">GENERATED:</span>
              <span className="text-foreground">{new Date(idiomarkFile.created).toLocaleDateString()}</span>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
