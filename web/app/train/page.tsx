'use client'

import { useState, useEffect, useRef } from 'react'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import {
  Send,
  TrendingUp,
  MessageSquare,
  Upload,
  Download,
  RefreshCw,
  Lightbulb,
  FileText
} from 'lucide-react'

interface TrainMessage {
  role: 'user' | 'assistant'
  content: string
  timestamp: string
}

interface PersonalityData {
  voice: {
    tone: { primary: string; confidence: number }
    formality: number
    humor: number
    sarcasm: number
    enthusiasm: number
    directness: number
    openness: number
    conscientiousness: number
    extraversion: number
    agreeableness: number
    neuroticism: number
  }
  patterns: {
    sentence_length: { mean: number; stddev: number }
    emoji_usage: { frequency: string; top_emojis: string[] }
    punctuation: {
      exclamation_frequency: number
      question_frequency: number
      ellipsis_usage: string
    }
  }
}

const samplePrompts = [
  "Tell me about a project you're proud of...",
  "What's your opinion on remote work?",
  "Describe your ideal weekend...",
  "How do you approach learning something new?",
  "What motivates you in your work?"
]

function SectionKicker({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-mono text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground before:content-['—_'] before:text-sepia-deep dark:before:text-sepia">
      {children}
    </p>
  )
}

export default function TrainPage() {
  const [mounted, setMounted] = useState(false)
  const [messages, setMessages] = useState<TrainMessage[]>([])
  const [input, setInput] = useState('')
  const [personality, setPersonality] = useState<PersonalityData | null>(null)
  const [confidence, setConfidence] = useState(0)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [uploadedFile, setUploadedFile] = useState<string | null>(null)
  const [showPrompts, setShowPrompts] = useState(true)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const analyzePersonality = async () => {
    if (messages.length === 0) return

    setIsAnalyzing(true)
    try {
      const response = await fetch('/api/train', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages,
          existingPersonality: personality
        })
      })

      if (response.ok) {
        const data = await response.json()
        setPersonality(data.personality)
        setConfidence(data.confidence)
      }
    } catch (error) {
      console.error('Analysis failed:', error)
    } finally {
      setIsAnalyzing(false)
    }
  }

  useEffect(() => {
    if (messages.length > 0 && messages.length % 3 === 0) {
      analyzePersonality()
    }
  }, [messages])

  const sendMessage = () => {
    if (!input.trim()) return

    const newMessage: TrainMessage = {
      role: 'user',
      content: input.trim(),
      timestamp: new Date().toISOString()
    }

    setMessages(prev => [...prev, newMessage])
    setShowPrompts(false)
    setInput('')

    // Simulated assistant response
    setTimeout(() => {
      const responses = [
        "That's interesting! Tell me more about that.",
        "Can you elaborate on what you mean?",
        "How does that typically work for you?",
        "What led you to that perspective?",
        "That's a great point. Anything else to add?"
      ]
      const assistantMessage: TrainMessage = {
        role: 'assistant',
        content: responses[Math.floor(Math.random() * responses.length)],
        timestamp: new Date().toISOString()
      }
      setMessages(prev => [...prev, assistantMessage])
    }, 500)
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      try {
        const idiomark = JSON.parse(event.target?.result as string)
        if (idiomark.personality) {
          setPersonality(idiomark.personality)
          setUploadedFile(file.name)
          setConfidence(0.7)
        }
      } catch (error) {
        alert('Invalid Idiomark file')
      }
    }
    reader.readAsText(file)
  }

  const downloadPersonality = () => {
    if (!personality) return

    const idiomark = {
      idiomark: '1.0.0',
      id: `idiomark-${Date.now()}`,
      generated: new Date().toISOString(),
      personality: {
        ...personality,
        metadata: {
          source: 'idiomark/training',
          messageCount: messages.filter(m => m.role === 'user').length,
          confidence
        }
      }
    }

    const blob = new Blob([JSON.stringify(idiomark, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `personality-${Date.now()}.idiomark`
    a.click()
    URL.revokeObjectURL(url)
  }

  const getTraitLabel = (trait: string, value: number) => {
    if (value > 0.7) return { label: 'High', color: 'text-sepia-deep dark:text-sepia' }
    if (value > 0.4) return { label: 'Moderate', color: 'text-foreground' }
    return { label: 'Low', color: 'text-muted-foreground' }
  }

  const getBigFiveLabel = (value: number) => {
    if (value > 0.7) return { label: 'Very High', color: 'text-sepia-deep dark:text-sepia' }
    if (value > 0.55) return { label: 'High', color: 'text-success' }
    if (value > 0.45) return { label: 'Average', color: 'text-foreground' }
    if (value > 0.3) return { label: 'Low', color: 'text-muted-foreground' }
    return { label: 'Very Low', color: 'text-muted-foreground' }
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="mx-auto max-w-[1152px] px-6 pt-32 pb-24">
        {/* Header */}
        <div className="mb-14">
          <SectionKicker>Train</SectionKicker>
          <h1 className="mt-3 font-display font-medium text-4xl md:text-5xl leading-[1.05] tracking-tight">
            Talk. We map your voice<span className="text-sepia">.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-[15px] leading-[1.62] text-foreground/80">
            Engage in natural conversation while the engine maps your personality —
            Big Five traits, communication patterns, values, and expertise.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-x-12 gap-y-10">
          {/* Chat Section */}
          <div className="lg:col-span-2">
            {/* File Upload */}
            <div className="border border-border bg-card p-5 mb-8 flex items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-[16px] font-medium">Import existing profile</h3>
                <p className="font-mono text-[10px] text-muted-foreground mt-1">
                  Upload a .idiomark file to continue training
                </p>
                {uploadedFile && (
                  <p className="mt-2 font-mono text-[11px] text-success inline-flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5" />
                    {uploadedFile}
                  </p>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".idiomark,.json"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="font-mono text-[10px] uppercase tracking-[0.14em] text-foreground border border-sepia px-3 py-2 hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors flex-none inline-flex items-center gap-1.5"
              >
                <Upload className="w-3.5 h-3.5" />
                Upload
              </button>
            </div>

            {/* Chat Interface */}
            <div className="border border-border bg-card p-6">
              {/* Messages */}
              <div className="min-h-[400px] max-h-[500px] overflow-y-auto mb-5 pr-2">
                {messages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-64 text-center">
                    <p className="font-display text-lg text-muted-foreground">
                      Start a conversation to train your profile
                    </p>
                    {showPrompts && (
                      <div className="mt-6 divide-y divide-border border-y border-border max-w-md w-full">
                        {samplePrompts.slice(0, 3).map((prompt, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => setInput(prompt)}
                            className="w-full text-left py-3 text-[13.5px] text-foreground/70 hover:text-foreground transition-colors flex items-baseline gap-2.5"
                          >
                            <Lightbulb className="w-3.5 h-3.5 text-sepia-deep dark:text-sepia flex-none translate-y-[2px]" />
                            {prompt}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  messages.map((msg, i) => (
                    <div
                      key={i}
                      className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} mb-4`}
                    >
                      <div
                        className={`max-w-[80%] p-4 border ${
                          msg.role === 'user'
                            ? 'bg-sepia-tint border-sepia'
                            : 'bg-background border-border'
                        }`}
                      >
                        <div className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground mb-2">
                          {msg.role === 'user' ? 'You' : 'Assistant'}
                        </div>
                        <p className="text-sm leading-[1.6]">{msg.content}</p>
                      </div>
                    </div>
                  ))
                )}
                {isAnalyzing && (
                  <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-sepia-deep dark:text-sepia">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    Analyzing personality…
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="flex gap-3">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                  placeholder="Type a message to train your profile…"
                  className="flex-1 px-4 py-3 bg-transparent border border-border font-mono text-sm focus:outline-none focus:border-sepia rounded-none placeholder:text-muted-foreground"
                />
                <button
                  onClick={sendMessage}
                  disabled={!input.trim()}
                  className="bg-primary text-primary-foreground px-5 hover:opacity-90 transition-opacity disabled:opacity-40 inline-flex items-center"
                  title="Send"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-6 flex flex-wrap items-center gap-7">
              <button
                onClick={() => {
                  setMessages([])
                  setPersonality(null)
                  setConfidence(0)
                  setUploadedFile(null)
                  setShowPrompts(true)
                }}
                className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-2"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Reset
              </button>
              <button
                onClick={downloadPersonality}
                disabled={!personality}
                className="font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-foreground border-b border-sepia pb-[5px] hover:text-sepia-deep transition-colors inline-flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Download className="w-3.5 h-3.5" />
                Export .idiomark
              </button>
            </div>
          </div>

          {/* Stats Panel */}
          <div className="space-y-10">
            {/* Confidence */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <SectionKicker>Confidence</SectionKicker>
                <TrendingUp className="w-3.5 h-3.5 text-sepia-deep dark:text-sepia" />
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="font-display text-4xl font-medium">
                  {Math.round(confidence * 100)}
                </span>
                <span className="font-mono text-[11px] text-muted-foreground">%</span>
              </div>
              <div className="mt-3 h-[3px] bg-border overflow-hidden">
                <div
                  className="h-full bg-sepia transition-all duration-500"
                  style={{ width: `${confidence * 100}%` }}
                />
              </div>
              <p className="font-mono text-[10px] text-muted-foreground mt-2">
                {messages.filter(m => m.role === 'user').length} samples analyzed
              </p>
            </div>

            {/* Big Five */}
            {personality && (
              <div>
                <SectionKicker>Big Five traits</SectionKicker>
                <div className="mt-4 divide-y divide-border border-y border-border">
                  {[
                    { key: 'openness', label: 'Openness' },
                    { key: 'conscientiousness', label: 'Conscientiousness' },
                    { key: 'extraversion', label: 'Extraversion' },
                    { key: 'agreeableness', label: 'Agreeableness' },
                    { key: 'neuroticism', label: 'Neuroticism' }
                  ].map(({ key, label }) => {
                    const value = personality.voice[key as keyof typeof personality.voice] as number
                    const traitInfo = getBigFiveLabel(value)
                    return (
                      <div key={key} className="py-3">
                        <div className="flex items-center justify-between font-mono text-[11px]">
                          <span className="text-foreground">{label}</span>
                          <span className={traitInfo.color}>{traitInfo.label}</span>
                        </div>
                        <div className="mt-1.5 h-[2px] bg-border overflow-hidden">
                          <div
                            className="h-full bg-sepia transition-all duration-500"
                            style={{ width: `${value * 100}%` }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Voice */}
            {personality && (
              <div>
                <SectionKicker>Voice profile</SectionKicker>
                <div className="mt-4 grid grid-cols-2 gap-y-5">
                  {[
                    { key: 'formality', label: 'Formal' },
                    { key: 'humor', label: 'Humor' },
                    { key: 'enthusiasm', label: 'Energy' },
                    { key: 'directness', label: 'Direct' }
                  ].map(({ key, label }) => {
                    const value = personality.voice[key as keyof typeof personality.voice] as number
                    return (
                      <div key={key}>
                        <div className="font-display text-2xl font-medium text-sepia-deep dark:text-sepia">
                          {Math.round(value * 100)}
                        </div>
                        <div className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground mt-0.5">
                          {label}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Communication */}
            {personality?.patterns && (
              <div>
                <SectionKicker>Communication</SectionKicker>
                <div className="mt-4 font-mono text-[11.5px]">
                  {[
                    ['Avg sentence', `${Math.round(personality.patterns.sentence_length.mean)} words`],
                    ['Emoji usage', personality.patterns.emoji_usage.frequency],
                    ['Exclamations', `${(personality.patterns.punctuation.exclamation_frequency * 100).toFixed(0)}%`],
                    ['Questions', `${(personality.patterns.punctuation.question_frequency * 100).toFixed(0)}%`],
                  ].map(([label, value]) => (
                    <div key={label} className="flex justify-between border-b border-border py-2.5">
                      <span className="text-muted-foreground">{label}</span>
                      <span className="text-foreground capitalize">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
