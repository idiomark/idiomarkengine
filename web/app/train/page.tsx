'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import {
  Brain,
  Send,
  Sparkles,
  TrendingUp,
  MessageSquare,
  Upload,
  Download,
  RefreshCw,
  Lightbulb,
  BarChart3,
  FileText,
  Zap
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

export default function TrainPage() {
  const router = useRouter()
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
    if (value > 0.7) return { label: 'High', color: 'text-primary' }
    if (value > 0.4) return { label: 'Moderate', color: 'text-foreground' }
    return { label: 'Low', color: 'text-muted-foreground' }
  }

  const getBigFiveLabel = (value: number) => {
    if (value > 0.7) return { label: 'Very High', color: 'text-primary' }
    if (value > 0.55) return { label: 'High', color: 'text-accent' }
    if (value > 0.45) return { label: 'Average', color: 'text-foreground' }
    if (value > 0.3) return { label: 'Low', color: 'text-muted-foreground' }
    return { label: 'Very Low', color: 'text-muted-foreground' }
  }

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Ambient training glow */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/5 rounded-full blur-3xl"></div>
      </div>

      <Navigation />

      <main className="relative z-10 max-w-7xl mx-auto px-4 md:px-6 lg:px-8 pt-32 pb-24">
        {/* Header */}
        <div className="mb-12 animate-entry">
          <div className="archive-badge mb-6">
            <span>TRAIN</span>
            <span className="w-1.5 h-1.5 bg-background rounded-full animate-pulse"></span>
            <span>DIGITAL SELF</span>
          </div>
          <h1 className="font-display text-5xl md:text-6xl font-bold mb-4">
            Craft Your<br />
            <span className="text-primary italic">Complete Self</span>
          </h1>
          <p className="font-display text-xl text-muted-foreground max-w-2xl leading-relaxed">
            Engage in natural conversation while AI scientifically maps your personality — Big Five traits, communication patterns, values, and expertise.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Chat Section */}
          <div className="lg:col-span-2 space-y-6">
            {/* File Upload */}
            <div className="archive-border-thick bg-card/50 p-6 animate-entry animate-entry-2">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-display text-xl font-semibold">Import Existing Profile</h3>
                  <p className="font-mono-display text-xs text-muted-foreground mt-1">
                    Upload a .idiomark file to continue training
                  </p>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".idiomark,.json"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <Button
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  className="archive-border font-mono-display text-sm"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  UPLOAD
                </Button>
              </div>
              {uploadedFile && (
                <div className="flex items-center gap-2 text-sm text-primary">
                  <FileText className="w-4 h-4" />
                  <span className="font-mono-display">{uploadedFile}</span>
                </div>
              )}
            </div>

            {/* Chat Interface */}
            <div className="archive-border-thick bg-card/50 p-6 animate-entry animate-entry-3 aged-paper relative overflow-hidden">
              {/* DNA Pattern Background */}
              <div className="absolute inset-0 opacity-5 pointer-events-none">
                <svg viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
                  <defs>
                    <pattern id="dnaPatternChat" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
                      <circle cx="10" cy="10" r="2" fill="currentColor" className="text-primary"/>
                      <line x1="10" y1="0" x2="10" y2="20" stroke="currentColor" strokeWidth="0.5" className="text-primary"/>
                    </pattern>
                  </defs>
                  <rect width="100" height="100" fill="url(#dnaPatternChat)"/>
                </svg>
              </div>

              {/* Corner decorations */}
              <div className="absolute top-0 left-0 w-6 h-6 border-t border-l border-primary/20 pointer-events-none"></div>
              <div className="absolute top-0 right-0 w-6 h-6 border-t border-r border-primary/20 pointer-events-none"></div>
              <div className="absolute bottom-0 left-0 w-6 h-6 border-b border-l border-primary/20 pointer-events-none"></div>
              <div className="absolute bottom-0 right-0 w-6 h-6 border-b border-r border-primary/20 pointer-events-none"></div>

              {/* Messages */}
              <div className="min-h-[400px] max-h-[500px] overflow-y-auto mb-4 space-y-4 pr-2 relative z-0">
                {messages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-64 text-center">
                    <div className="w-20 h-20 mb-4 rounded-full bg-primary/10 archive-border flex items-center justify-center border-primary/30">
                      <Brain className="w-10 h-10 text-primary/50" />
                    </div>
                    <p className="font-display text-lg text-muted-foreground mb-4">
                      Start a conversation to train your profile
                    </p>
                    {showPrompts && (
                      <div className="grid gap-2 max-w-md">
                        {samplePrompts.slice(0, 3).map((prompt, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => setInput(prompt)}
                            className="text-left archive-border bg-card/50 hover:bg-primary/10 p-3 text-sm font-mono-display transition-all hover-lift"
                          >
                            <Lightbulb className="w-4 h-4 inline mr-2 text-primary" />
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
                      className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[80%] p-4 ${
                          msg.role === 'user'
                            ? 'bg-primary/10 border border-primary/30'
                            : 'bg-card/50 border border-border'
                        }`}
                      >
                        <div className="font-mono-display text-xs text-muted-foreground mb-2">
                          {msg.role === 'user' ? 'YOU' : 'ASSISTANT'}
                        </div>
                        <p className="text-sm leading-relaxed">{msg.content}</p>
                      </div>
                    </div>
                  ))
                )}
                {isAnalyzing && (
                  <div className="flex items-center gap-2 text-sm text-primary font-mono-display">
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Analyzing personality...
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="flex gap-3 relative z-0">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                  placeholder="Type a message to train your profile..."
                  className="flex-1 px-4 py-3 bg-background archive-border font-mono-display text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 placeholder:text-muted-foreground"
                />
                <Button
                  onClick={sendMessage}
                  disabled={!input.trim()}
                  className="bg-primary text-background hover:bg-accent font-mono-display text-sm px-6 archive-border-thick emboss-raised"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 animate-entry animate-entry-4">
              <Button
                onClick={() => {
                  setMessages([])
                  setPersonality(null)
                  setConfidence(0)
                  setUploadedFile(null)
                  setShowPrompts(true)
                }}
                variant="outline"
                className="flex-1 archive-border font-mono-display text-sm"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                RESET
              </Button>
              <Button
                onClick={downloadPersonality}
                disabled={!personality}
                className="flex-1 bg-foreground text-background hover:bg-primary hover:text-background brutal-border-thick font-mono-display text-sm sharp-shadow hover-lift"
              >
                <Download className="w-4 h-4 mr-2" />
                EXPORT .Idiomark
              </Button>
            </div>
          </div>

          {/* Stats Panel */}
          <div className="space-y-6 animate-entry animate-entry-3">
            {/* Confidence Score */}
            <div className="archive-border-thick bg-card/50 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display text-lg font-semibold">Confidence</h3>
                <TrendingUp className="w-5 h-5 text-primary" />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-display text-5xl font-bold text-primary">
                  {Math.round(confidence * 100)}
                </span>
                <span className="font-mono-display text-sm text-muted-foreground">%</span>
              </div>
              <div className="mt-4 h-2 bg-secondary rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary transition-all duration-500"
                  style={{ width: `${confidence * 100}%` }}
                />
              </div>
              <p className="font-mono-display text-xs text-muted-foreground mt-3">
                {messages.filter(m => m.role === 'user').length} samples analyzed
              </p>
            </div>

            {/* Big Five Traits */}
            {personality && (
              <div className="archive-border-thick bg-card/50 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-display text-lg font-semibold">Big Five Traits</h3>
                  <BarChart3 className="w-5 h-5 text-accent" />
                </div>
                <div className="space-y-3">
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
                      <div key={key} className="space-y-1">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-mono-display">{label}</span>
                          <span className={`font-mono-display text-xs ${traitInfo.color}`}>
                            {traitInfo.label}
                          </span>
                        </div>
                        <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                          <div
                            className="h-full bg-accent transition-all duration-500"
                            style={{ width: `${value * 100}%` }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Voice Characteristics */}
            {personality && (
              <div className="archive-border-thick bg-card/50 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-display text-lg font-semibold">Voice Profile</h3>
                  <Sparkles className="w-5 h-5 text-primary" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { key: 'formality', label: 'Formal' },
                    { key: 'humor', label: 'Humor' },
                    { key: 'enthusiasm', label: 'Energy' },
                    { key: 'directness', label: 'Direct' }
                  ].map(({ key, label }) => {
                    const value = personality.voice[key as keyof typeof personality.voice] as number
                    return (
                      <div key={key} className="text-center">
                        <div className="text-2xl font-display font-bold text-primary">
                          {Math.round(value * 100)}
                        </div>
                        <div className="font-mono-display text-xs text-muted-foreground mt-1">
                          {label}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Message Stats */}
            {personality?.patterns && (
              <div className="archive-border-thick bg-card/50 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-display text-lg font-semibold">Communication</h3>
                  <MessageSquare className="w-5 h-5 text-accent" />
                </div>
                <div className="space-y-3 font-mono-display text-xs">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Avg Sentence</span>
                    <span>{Math.round(personality.patterns.sentence_length.mean)} words</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Emoji Usage</span>
                    <span className="capitalize">{personality.patterns.emoji_usage.frequency}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Exclamations</span>
                    <span>{(personality.patterns.punctuation.exclamation_frequency * 100).toFixed(0)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Questions</span>
                    <span>{(personality.patterns.punctuation.question_frequency * 100).toFixed(0)}%</span>
                  </div>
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
