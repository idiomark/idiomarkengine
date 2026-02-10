"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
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

// Types matching the PCP schema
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

interface PCPFile {
  pcp: string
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
  result?: PCPFile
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
  const [pcpFile, setPcpFile] = useState<PCPFile | null>(null)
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
          setPcpFile(data.result)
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
    if (!pcpFile) return
    const blob = new Blob([JSON.stringify(pcpFile, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${pcpFile.id}.pcp`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleCopy = async () => {
    if (!pcpFile) return
    await navigator.clipboard.writeText(JSON.stringify(pcpFile, null, 2))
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
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
        <Card className="bg-slate-900/50 border-slate-800 backdrop-blur-sm w-full max-w-md mx-4">
          <CardContent className="pt-12 pb-8 flex flex-col items-center">
            <Loader2 className="w-16 h-16 text-cyan-400 animate-spin mb-6" />
            <h2 className="text-2xl font-bold text-white mb-2">
              Analyzing Your Personality
            </h2>
            <p className="text-slate-400 text-center mb-6">
              This may take a moment depending on your sample size
            </p>
            <div className="w-full space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">Fetching data...</span>
                <span className="text-cyan-400">Complete</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">Analyzing patterns...</span>
                <span className="text-cyan-400">In progress</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">Generating profile...</span>
                <span className="text-slate-600">Pending</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Error state
  if (error || jobStatus === 'failed') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
        <Card className="bg-slate-900/50 border-slate-800 backdrop-blur-sm w-full max-w-md mx-4">
          <CardContent className="pt-12 pb-8 text-center">
            <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="text-4xl">Error</span>
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Generation Failed</h2>
            <p className="text-slate-400 mb-6">{error || 'An error occurred'}</p>
            <Button
              onClick={() => router.push('/')}
              className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700"
            >
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  // No data state
  if (!pcpFile) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
        <Card className="bg-slate-900/50 border-slate-800 backdrop-blur-sm w-full max-w-md mx-4">
          <CardContent className="pt-12 pb-8 text-center">
            <h2 className="text-2xl font-bold text-white mb-2">No Data Found</h2>
            <p className="text-slate-400 mb-6">Unable to load personality profile</p>
            <Button
              onClick={() => router.push('/')}
              className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700"
            >
              Go Home
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
      {/* Header */}
      <header className="border-b border-slate-800 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-cyan-400 to-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">P</span>
            </div>
            <span className="font-semibold text-white">PCP</span>
          </div>
          <nav className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push('/')}
              className="text-slate-400 hover:text-white"
            >
              New Profile
            </Button>
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        {/* Success Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-emerald-500/10 rounded-full flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">Profile Generated Successfully</h1>
              <p className="text-slate-400">
                {pcpFile.metadata.entity.name || 'Your'} personality has been extracted
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3">
            <Button
              onClick={handleDownload}
              className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700"
            >
              <Download className="w-4 h-4 mr-2" />
              Download .pcp File
            </Button>
            <Button
              onClick={handleCopy}
              variant="outline"
              className="border-slate-700 hover:bg-slate-800 text-white"
            >
              <Copy className="w-4 h-4 mr-2" />
              {copied ? 'Copied!' : 'Copy to Clipboard'}
            </Button>
            <Button
              onClick={handleShare}
              variant="outline"
              className="border-slate-700 hover:bg-slate-800 text-white"
            >
              <Share2 className="w-4 h-4 mr-2" />
              Share Link
            </Button>
          </div>
        </div>

        {/* Personality Dashboard */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {/* Voice Visualization */}
          <Card className="bg-slate-900/50 border-slate-800 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <MessageCircle className="w-5 h-5 text-cyan-400" />
                Voice Profile
              </CardTitle>
              <CardDescription>Your communication style analyzed</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Primary Tone Badge */}
              <div className="flex items-center justify-between p-4 bg-slate-800/50 rounded-lg">
                <div>
                  <p className="text-sm text-slate-400 mb-1">Primary Tone</p>
                  <p className="text-2xl font-bold text-white capitalize">
                    {pcpFile.personality.voice.tone.primary}
                  </p>
                  {pcpFile.personality.voice.tone.secondary && (
                    <p className="text-sm text-slate-500">
                      with {pcpFile.personality.voice.tone.secondary} undertones
                    </p>
                  )}
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-cyan-400">
                    {Math.round(pcpFile.personality.voice.tone.confidence * 100)}%
                  </div>
                  <p className="text-xs text-slate-500">confidence</p>
                </div>
              </div>

              {/* Voice Attributes */}
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm text-slate-300">Formality</span>
                    <span className="text-sm text-cyan-400">
                      {Math.round(pcpFile.personality.voice.formality * 100)}%
                    </span>
                  </div>
                  <Progress
                    value={pcpFile.personality.voice.formality * 100}
                    className="h-2"
                  />
                </div>
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm text-slate-300">Humor</span>
                    <span className="text-sm text-cyan-400">
                      {Math.round(pcpFile.personality.voice.humor * 100)}%
                    </span>
                  </div>
                  <Progress
                    value={pcpFile.personality.voice.humor * 100}
                    className="h-2"
                  />
                </div>
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm text-slate-300">Sarcasm</span>
                    <span className="text-sm text-cyan-400">
                      {Math.round(pcpFile.personality.voice.sarcasm * 100)}%
                    </span>
                  </div>
                  <Progress
                    value={pcpFile.personality.voice.sarcasm * 100}
                    className="h-2"
                  />
                </div>
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm text-slate-300">Enthusiasm</span>
                    <span className="text-sm text-cyan-400">
                      {Math.round(pcpFile.personality.voice.enthusiasm * 100)}%
                    </span>
                  </div>
                  <Progress
                    value={pcpFile.personality.voice.enthusiasm * 100}
                    className="h-2"
                  />
                </div>
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm text-slate-300">Directness</span>
                    <span className="text-sm text-cyan-400">
                      {Math.round(pcpFile.personality.voice.directness * 100)}%
                    </span>
                  </div>
                  <Progress
                    value={pcpFile.personality.voice.directness * 100}
                    className="h-2"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Emoji Usage */}
          <Card className="bg-slate-900/50 border-slate-800 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-cyan-400" />
                Emoji Usage
              </CardTitle>
              <CardDescription>Your emoji patterns revealed</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="mb-6">
                <div className="flex items-center gap-3 mb-4">
                  <Badge
                    className={`${
                      pcpFile.personality.patterns.emoji_usage.frequency === 'high'
                        ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                        : pcpFile.personality.patterns.emoji_usage.frequency === 'medium'
                        ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
                        : 'bg-slate-700/50 text-slate-400 border-slate-600'
                    }`}
                  >
                    Frequency: {pcpFile.personality.patterns.emoji_usage.frequency}
                  </Badge>
                  {pcpFile.personality.patterns.emoji_usage.position && (
                    <Badge variant="outline" className="border-slate-700 text-slate-400">
                      Position: {pcpFile.personality.patterns.emoji_usage.position}
                    </Badge>
                  )}
                </div>
              </div>

              <div className="mb-6">
                <p className="text-sm text-slate-400 mb-3">Top Emojis</p>
                <div className="flex flex-wrap gap-3">
                  {pcpFile.personality.patterns.emoji_usage.top_emojis.map((emoji, index) => (
                    <div
                      key={index}
                      className="w-16 h-16 bg-slate-800/50 rounded-lg flex items-center justify-center text-3xl hover:bg-slate-800 transition-colors cursor-pointer"
                      title={`#${index + 1} most used emoji`}
                    >
                      {emoji}
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-4 bg-slate-800/30 rounded-lg">
                <p className="text-sm text-slate-400 mb-1">Punctuation Patterns</p>
                <div className="grid grid-cols-2 gap-4 mt-3">
                  <div>
                    <p className="text-xs text-slate-500">Exclamations</p>
                    <p className="text-lg font-semibold text-white">
                      {Math.round(pcpFile.personality.patterns.punctuation.exclamation_frequency * 100)}%
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Questions</p>
                    <p className="text-lg font-semibold text-white">
                      {Math.round(pcpFile.personality.patterns.punctuation.question_frequency * 100)}%
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Patterns Section */}
        <Card className="bg-slate-900/50 border-slate-800 backdrop-blur-sm mb-8">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-cyan-400" />
              Writing Patterns
            </CardTitle>
            <CardDescription>Your communication structure analysis</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="p-4 bg-slate-800/30 rounded-lg">
                <p className="text-sm text-slate-400 mb-1">Sentence Length</p>
                <p className="text-2xl font-bold text-white">
                  {pcpFile.personality.patterns.sentence_length.mean.toFixed(1)}
                </p>
                <p className="text-xs text-slate-500">words average</p>
                <div className="mt-2 text-xs text-slate-600">
                  ±{pcpFile.personality.patterns.sentence_length.stddev.toFixed(1)} stddev
                </div>
              </div>

              <div className="p-4 bg-slate-800/30 rounded-lg">
                <p className="text-sm text-slate-400 mb-1">Paragraph Length</p>
                <p className="text-2xl font-bold text-white">
                  {pcpFile.personality.patterns.paragraph_length?.mean.toFixed(1) || 'N/A'}
                </p>
                <p className="text-xs text-slate-500">sentences average</p>
                {pcpFile.personality.patterns.paragraph_length && (
                  <div className="mt-2 text-xs text-slate-600">
                    ±{pcpFile.personality.patterns.paragraph_length.stddev.toFixed(1)} stddev
                  </div>
                )}
              </div>

              <div className="p-4 bg-slate-800/30 rounded-lg">
                <p className="text-sm text-slate-400 mb-1">Ellipsis Usage</p>
                <p className="text-2xl font-bold text-white capitalize">
                  {pcpFile.personality.patterns.punctuation.ellipsis_usage}
                </p>
                <p className="text-xs text-slate-500">frequency</p>
              </div>

              {pcpFile.personality.patterns.capitalization && (
                <>
                  <div className="p-4 bg-slate-800/30 rounded-lg">
                    <p className="text-sm text-slate-400 mb-1">All Caps Usage</p>
                    <p className="text-2xl font-bold text-white">
                      {Math.round(pcpFile.personality.patterns.capitalization.all_caps_frequency * 100)}%
                    </p>
                    <p className="text-xs text-slate-500">of content</p>
                  </div>

                  <div className="p-4 bg-slate-800/30 rounded-lg">
                    <p className="text-sm text-slate-400 mb-1">Random Caps</p>
                    <p className="text-2xl font-bold text-white">
                      {pcpFile.personality.patterns.capitalization.random_caps ? 'Yes' : 'No'}
                    </p>
                    <p className="text-xs text-slate-500">detected</p>
                  </div>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Domains & Values Grid */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {/* Domains Section */}
          <Card className="bg-slate-900/50 border-slate-800 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-cyan-400" />
                Expertise Domains
              </CardTitle>
              <CardDescription>Areas of knowledge identified</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {pcpFile.personality.domains
                  .sort((a, b) => b.confidence - a.confidence)
                  .map((domain) => (
                    <div key={domain.name} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-slate-300 capitalize">{domain.name}</span>
                        <span
                          className={`text-sm font-semibold ${getConfidenceTextColor(
                            domain.confidence
                          )}`}
                        >
                          {Math.round(domain.confidence * 100)}%
                        </span>
                      </div>
                      <div className="relative h-2 bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className={`absolute top-0 left-0 h-full ${getConfidenceColor(
                            domain.confidence
                          )} transition-all duration-500`}
                          style={{ width: `${domain.confidence * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>

          {/* Values Section */}
          <Card className="bg-slate-900/50 border-slate-800 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Brain className="w-5 h-5 text-cyan-400" />
                Values & Beliefs
              </CardTitle>
              <CardDescription>What you care about</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {pcpFile.personality.values.map((value) => (
                  <div
                    key={value.name}
                    className={`p-3 rounded-lg border ${
                      value.sentiment === 'positive'
                        ? 'bg-emerald-500/10 border-emerald-500/20'
                        : value.sentiment === 'negative'
                        ? 'bg-red-500/10 border-red-500/20'
                        : 'bg-slate-800/30 border-slate-700'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-xs px-2 py-0.5 rounded ${
                            value.sentiment === 'positive'
                              ? 'bg-emerald-500/20 text-emerald-400'
                              : value.sentiment === 'negative'
                              ? 'bg-red-500/20 text-red-400'
                              : 'bg-slate-700 text-slate-400'
                          }`}
                        >
                          {value.sentiment}
                        </span>
                        <span className="text-sm text-white capitalize">{value.name}</span>
                      </div>
                      <span className="text-xs text-slate-500">
                        {Math.round(value.confidence * 100)}% confidence
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Metadata Footer */}
        <Card className="bg-slate-900/30 border-slate-800">
          <CardContent className="pt-6">
            <div className="flex flex-wrap gap-4 text-xs text-slate-500">
              <div>
                <span className="text-slate-600">ID:</span> {pcpFile.id}
              </div>
              <div>
                <span className="text-slate-600">Sample Size:</span>{' '}
                {pcpFile.metadata.extraction.sample_size.toLocaleString()} posts
              </div>
              <div>
                <span className="text-slate-600">Sources:</span>{' '}
                {pcpFile.metadata.entity.sources.map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(', ')}
              </div>
              <div>
                <span className="text-slate-600">PCP Version:</span> {pcpFile.pcp}
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
