'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Footer } from '@/components/footer'
import { cn } from '@/lib/utils'
import {
  Code2, Sparkles, Brain, Download, Check,
  AlertTriangle, Share2, RefreshCw, ChevronRight, Terminal,
  Target, Lightbulb, FileCode, Zap, ArrowLeft, Bug,
  TestTube, FileText, Cpu
} from 'lucide-react'

interface CodeSample {
  filePath: string
  content: string
  language: string
}

interface BehavioralResult {
  cognitive_style: {
    problem_solving: string
    learning_style: string
    documentation_preference: string
  }
  code_structure: {
    function_length_preference: string
    nesting_tolerance: string
    organization_style: string
  }
  naming: {
    variable_style: string
    function_style: string
    constant_style: string
  }
  error_handling: {
    approach: string
    logging_style: string
    recovery_pattern: string
  }
  testing: {
    strategy: string
    coverage_preference: string
    mock_usage: string
  }
  code_review: {
    comment_frequency: string
    documentation_style: string
    collaboration_style: string
  }
}

interface PCPDResult {
  behavioral: BehavioralResult
  confidence: {
    overall: number
    cognitive_style: number
    code_structure: number
    naming: number
    error_handling: number
    testing: number
    code_review: number
  }
  sampleCount: number
  meta: {
    processedAt: string
    apiVersion: string
  }
}

const loadingMessages = [
  { text: 'Parsing your functions...', emoji: '🔍' },
  { text: 'Counting your TODOs...', emoji: '📋' },
  { text: 'Analyzing your nesting depth...', emoji: '📏' },
  { text: 'Measuring your cognitive load...', emoji: '🧠' },
  { text: 'Detecting your patterns...', emoji: '🎯' },
  { text: 'Building your profile...', emoji: '⚡' },
]

const sampleCode = `// Paste your code here...
function example() {
  // Your code will be analyzed
  return true
}`

export default function PCPDPage() {
  const [step, setStep] = useState<'input' | 'processing' | 'result'>('input')
  const [codeInput, setCodeInput] = useState('')
  const [language, setLanguage] = useState('typescript')
  const [result, setResult] = useState<PCPDResult | null>(null)
  const [copied, setCopied] = useState(false)
  const [loadingIndex, setLoadingIndex] = useState(0)

  useEffect(() => {
    if (step === 'processing') {
      const interval = setInterval(() => {
        setLoadingIndex(prev => (prev + 1) % loadingMessages.length)
      }, 1200)
      return () => clearInterval(interval)
    }
  }, [step])

  const handleAnalyze = async () => {
    if (!codeInput.trim()) return
    setStep('processing')
    setLoadingIndex(0)

    try {
      const response = await fetch('http://localhost:3003/api/v1/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code_samples: [{
            filePath: `main.${language}`,
            content: codeInput,
            language
          }]
        }),
      })

      if (!response.ok) throw new Error('Failed to analyze code')

      const data = await response.json()
      setResult(data)
      setTimeout(() => setStep('result'), 500)
    } catch (error) {
      console.error('Error:', error)
      alert('Analysis failed. Check if PCPD API is running on port 3003.')
      setStep('input')
    }
  }

  const handleExport = async () => {
    if (!result) return

    const blob = new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'pcpd-profile.json'
    a.click()
    URL.revokeObjectURL(url)

    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleShare = async () => {
    if (!result) return
    const text = `🧠 My coding personality:\n\n• Problem solving: ${result.behavioral.cognitive_style.problem_solving}\n• Learning style: ${result.behavioral.cognitive_style.learning_style}\n• Confidence: ${Math.round(result.confidence.overall * 100)}%\n\n→ pcp-protocol.org/playground/pcpd`
    if (navigator.share) {
      await navigator.share({ text })
    } else {
      await navigator.clipboard.writeText(text)
      alert('Copied to clipboard!')
    }
  }

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-green-400'
    if (confidence >= 0.6) return 'text-yellow-400'
    return 'text-orange-400'
  }

  return (
    <div className="min-h-screen bg-black text-white overflow-x-hidden">
      {/* Funky background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-900/20 via-black to-blue-900/20" />
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
        {/* Cyan accent glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyan-500/5 rounded-full blur-[100px]" />
      </div>

      {/* Header */}
      <header className="relative z-10 border-b border-white/10">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/playground" className="flex items-center gap-2 text-cyan-400/60 hover:text-cyan-400 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <span className="text-xs font-mono uppercase tracking-widest">Back to Playground</span>
          </Link>
          <div className="flex items-center gap-2">
            <Code2 className="w-5 h-5 text-cyan-400" />
            <span className="font-bold text-lg bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
              PCPD
            </span>
            <span className="text-[10px] font-mono bg-gradient-to-r from-cyan-500/20 to-blue-500/20 text-cyan-400 border border-cyan-500/30 px-1.5 py-0.5 rounded">PEP</span>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-3xl mx-auto px-4 py-16">

        {/* Hero */}
        {step === 'input' && (
          <div className="text-center mb-12 animate-in fade-in duration-500">
            <div className="text-6xl mb-4">
              <span className="inline-block bg-gradient-to-b from-cyan-400 to-blue-500 bg-clip-text text-transparent">🧠</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black mb-4">
              <span className="bg-gradient-to-r from-cyan-400 via-blue-500 to-blue-400 bg-clip-text text-transparent">Analyze Your Code</span>
              <span className="text-cyan-400">.</span>
            </h1>
            <p className="text-white/50 text-lg mb-2">
              Extract your developer personality from code patterns.
            </p>
            <p className="text-white/30 text-sm">
              Cognitive style, naming habits, error handling, and more.
            </p>
          </div>
        )}

        {/* Input */}
        {step === 'input' && (
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 animate-in slide-in-from-bottom-4 duration-500">
            {/* Language Toggle */}
            <div className="flex gap-2 mb-6">
              {[
                { id: 'typescript', label: 'TypeScript' },
                { id: 'javascript', label: 'JavaScript' },
                { id: 'python', label: 'Python' },
                { id: 'rust', label: 'Rust' },
              ].map(({ id, label }) => (
                <button
                  key={id}
                  onClick={() => setLanguage(id)}
                  className={cn(
                    "flex-1 py-2 rounded-xl font-medium transition-all text-sm",
                    language === id
                      ? "bg-gradient-to-r from-cyan-500 to-blue-500 text-white"
                      : "bg-white/5 text-white/50 hover:text-white hover:bg-white/10"
                  )}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Code Input */}
            <div className="relative mb-6">
              <div className="absolute left-4 top-4 text-white/30">
                <Terminal className="w-4 h-4" />
              </div>
              <textarea
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value)}
                placeholder={sampleCode}
                className="w-full h-64 bg-white/5 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-white placeholder-white/20 focus:outline-none focus:border-cyan-500/50 font-mono text-sm resize-none"
              />
            </div>

            {/* Submit */}
            <button
              onClick={handleAnalyze}
              disabled={!codeInput.trim()}
              className={cn(
                "w-full py-4 rounded-xl font-bold text-lg transition-all",
                codeInput.trim()
                  ? "bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-white"
                  : "bg-white/5 text-white/20 cursor-not-allowed"
              )}
            >
              {!codeInput.trim() ? 'Paste some code first 👀' : '🧠 Analyze My Code'}
            </button>

            {/* Disclaimer */}
            <p className="text-center text-white/30 text-xs mt-4">
              Static analysis only. Your code is not stored or sent to third parties.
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
                    i <= loadingIndex ? "bg-cyan-500" : "bg-white/10"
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
                <div className="text-2xl mb-1">🧠</div>
                <div className="text-white/40 text-xs uppercase">Problem Solving</div>
                <div className="font-bold text-sm capitalize">{result.behavioral.cognitive_style.problem_solving.replace(/_/g, ' ')}</div>
              </div>
              <div className="bg-white/5 rounded-xl p-4">
                <div className="text-2xl">{Math.round(result.confidence.overall * 100)}%</div>
                <div className="text-white/40 text-xs uppercase">Confidence</div>
                <div className={cn("font-bold text-sm", getConfidenceColor(result.confidence.overall))}>
                  {result.confidence.overall >= 0.8 ? 'High' : result.confidence.overall >= 0.6 ? 'Medium' : 'Low'}
                </div>
              </div>
              <div className="bg-white/5 rounded-xl p-4">
                <div className="text-2xl">📚</div>
                <div className="text-white/40 text-xs uppercase">Learning Style</div>
                <div className="font-bold text-sm capitalize">{result.behavioral.cognitive_style.learning_style.replace(/_/g, ' ')}</div>
              </div>
            </div>

            {/* Cognitive Style */}
            <div className="bg-gradient-to-br from-cyan-500/10 via-blue-500/10 to-purple-500/10 border border-cyan-500/30 rounded-2xl p-6">
              <div className="flex items-center gap-2 text-cyan-400 mb-4">
                <Brain className="w-5 h-5" />
                <span className="text-xs font-mono uppercase tracking-widest">Cognitive Style</span>
              </div>
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <div className="text-white/40 text-xs mb-1">Problem Solving</div>
                  <div className="font-medium capitalize">{result.behavioral.cognitive_style.problem_solving.replace(/_/g, ' ')}</div>
                </div>
                <div>
                  <div className="text-white/40 text-xs mb-1">Learning Style</div>
                  <div className="font-medium capitalize">{result.behavioral.cognitive_style.learning_style.replace(/_/g, ' ')}</div>
                </div>
                <div>
                  <div className="text-white/40 text-xs mb-1">Documentation</div>
                  <div className="font-medium capitalize">{result.behavioral.cognitive_style.documentation_preference.replace(/_/g, ' ')}</div>
                </div>
              </div>
            </div>

            {/* Code Structure & Naming */}
            <div className="grid md:grid-cols-2 gap-4">
              {/* Code Structure */}
              <div className="bg-white/5 rounded-2xl p-6">
                <div className="flex items-center gap-2 text-blue-400 mb-4">
                  <Cpu className="w-5 h-5" />
                  <span className="text-xs font-mono uppercase tracking-widest">Code Structure</span>
                </div>
                <div className="space-y-3">
                  <div>
                    <div className="text-white/40 text-xs">Function Length</div>
                    <div className="font-medium capitalize">{result.behavioral.code_structure.function_length_preference.replace(/_/g, ' ')}</div>
                  </div>
                  <div>
                    <div className="text-white/40 text-xs">Nesting Tolerance</div>
                    <div className="font-medium capitalize">{result.behavioral.code_structure.nesting_tolerance.replace(/_/g, ' ')}</div>
                  </div>
                  <div>
                    <div className="text-white/40 text-xs">Organization</div>
                    <div className="font-medium capitalize">{result.behavioral.code_structure.organization_style.replace(/_/g, ' ')}</div>
                  </div>
                </div>
              </div>

              {/* Naming */}
              <div className="bg-white/5 rounded-2xl p-6">
                <div className="flex items-center gap-2 text-purple-400 mb-4">
                  <FileCode className="w-5 h-5" />
                  <span className="text-xs font-mono uppercase tracking-widest">Naming Style</span>
                </div>
                <div className="space-y-3">
                  <div>
                    <div className="text-white/40 text-xs">Variables</div>
                    <div className="font-medium">{result.behavioral.naming.variable_style}</div>
                  </div>
                  <div>
                    <div className="text-white/40 text-xs">Functions</div>
                    <div className="font-medium">{result.behavioral.naming.function_style}</div>
                  </div>
                  <div>
                    <div className="text-white/40 text-xs">Constants</div>
                    <div className="font-medium">{result.behavioral.naming.constant_style}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Error Handling & Testing */}
            <div className="grid md:grid-cols-2 gap-4">
              {/* Error Handling */}
              <div className="bg-white/5 rounded-2xl p-6">
                <div className="flex items-center gap-2 text-red-400 mb-4">
                  <Bug className="w-5 h-5" />
                  <span className="text-xs font-mono uppercase tracking-widest">Error Handling</span>
                </div>
                <div className="space-y-3">
                  <div>
                    <div className="text-white/40 text-xs">Approach</div>
                    <div className="font-medium capitalize">{result.behavioral.error_handling.approach.replace(/_/g, ' ')}</div>
                  </div>
                  <div>
                    <div className="text-white/40 text-xs">Logging</div>
                    <div className="font-medium capitalize">{result.behavioral.error_handling.logging_style.replace(/_/g, ' ')}</div>
                  </div>
                  <div>
                    <div className="text-white/40 text-xs">Recovery</div>
                    <div className="font-medium capitalize">{result.behavioral.error_handling.recovery_pattern.replace(/_/g, ' ')}</div>
                  </div>
                </div>
              </div>

              {/* Testing */}
              <div className="bg-white/5 rounded-2xl p-6">
                <div className="flex items-center gap-2 text-green-400 mb-4">
                  <TestTube className="w-5 h-5" />
                  <span className="text-xs font-mono uppercase tracking-widest">Testing</span>
                </div>
                <div className="space-y-3">
                  <div>
                    <div className="text-white/40 text-xs">Strategy</div>
                    <div className="font-medium capitalize">{result.behavioral.testing.strategy.replace(/_/g, ' ')}</div>
                  </div>
                  <div>
                    <div className="text-white/40 text-xs">Coverage</div>
                    <div className="font-medium capitalize">{result.behavioral.testing.coverage_preference.replace(/_/g, ' ')}</div>
                  </div>
                  <div>
                    <div className="text-white/40 text-xs">Mock Usage</div>
                    <div className="font-medium capitalize">{result.behavioral.testing.mock_usage.replace(/_/g, ' ')}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Code Review Style */}
            <div className="bg-white/5 rounded-2xl p-6">
              <div className="flex items-center gap-2 text-yellow-400 mb-4">
                <Target className="w-5 h-5" />
                <span className="text-xs font-mono uppercase tracking-widest">Code Review Style</span>
              </div>
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <div className="text-white/40 text-xs mb-1">Comment Frequency</div>
                  <div className="font-medium capitalize">{result.behavioral.code_review.comment_frequency.replace(/_/g, ' ')}</div>
                </div>
                <div>
                  <div className="text-white/40 text-xs mb-1">Documentation Style</div>
                  <div className="font-medium capitalize">{result.behavioral.code_review.documentation_style.replace(/_/g, ' ')}</div>
                </div>
                <div>
                  <div className="text-white/40 text-xs mb-1">Collaboration</div>
                  <div className="font-medium capitalize">{result.behavioral.code_review.collaboration_style.replace(/_/g, ' ')}</div>
                </div>
              </div>
            </div>

            {/* Confidence Breakdown */}
            <div className="bg-white/5 rounded-2xl p-6 border border-cyan-500/10">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2 text-cyan-400">
                  <Zap className="w-5 h-5" />
                  <span className="text-xs font-mono uppercase tracking-widest">Confidence Breakdown</span>
                </div>
                <button
                  onClick={handleShare}
                  className="flex items-center gap-2 text-cyan-400/60 hover:text-cyan-400 transition-colors text-sm"
                >
                  <Share2 className="w-4 h-4" />
                  Share
                </button>
              </div>

              <div className="space-y-3">
                {Object.entries(result.confidence)
                  .filter(([key]) => key !== 'overall')
                  .map(([key, value]) => (
                  <div key={key} className="flex items-center gap-3">
                    <span className="text-white/60 text-sm w-32 capitalize">{key.replace(/_/g, ' ')}</span>
                    <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full"
                        style={{ width: `${(value as number) * 100}%` }}
                      />
                    </div>
                    <span className={cn("text-sm font-mono", getConfidenceColor(value as number))}>
                      {Math.round((value as number) * 100)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Export */}
            <div className="bg-white/5 rounded-2xl p-6 border border-cyan-500/10">
              <div className="flex items-center gap-2 text-cyan-400 mb-4">
                <Download className="w-5 h-5" />
                <span className="text-xs font-mono uppercase tracking-widest">Export Profile</span>
              </div>

              <button
                onClick={handleExport}
                className={cn(
                  "w-full flex items-center justify-center gap-3 p-4 rounded-xl transition-all",
                  copied
                    ? "bg-cyan-500/20 border border-cyan-500/50"
                    : "bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/10"
                )}
              >
                <div className={cn(
                  "p-2 rounded-lg",
                  copied ? "bg-cyan-500 text-white" : "bg-white/10"
                )}>
                  {copied ? <Check className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
                </div>
                <div className="text-left">
                  <div className="font-medium text-sm">PCPD Profile (.json)</div>
                  <div className="text-white/40 text-xs">Full behavioral analysis</div>
                </div>
              </button>
            </div>

            {/* Analyze Again */}
            <div className="text-center pt-4">
              <button
                onClick={() => { setStep('input'); setCodeInput(''); setResult(null); }}
                className="inline-flex items-center gap-2 text-white/40 hover:text-white transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                <span className="text-sm">Analyze more code</span>
              </button>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}
