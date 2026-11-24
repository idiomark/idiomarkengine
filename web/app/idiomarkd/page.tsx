'use client'

import { useState, useCallback, Suspense } from 'react'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import {
  Code2, Upload, Download, Check, AlertCircle, Brain, FileCode, Zap,
  Shield, Target, Lightbulb, Terminal, Github, Settings, Sparkles,
  MessageSquare, Eye, FileText, Copy, ChevronDown, ChevronRight,
  Cpu, Layers, Palette, GitBranch
} from 'lucide-react'
import './idiomarkd-theme.css'

// === TYPES ===
type InputMode = 'paste' | 'github' | 'upload'
type ResultTab = 'behavioral' | 'ai' | 'export'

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
    functional_preference: number
    max_function_length: number
    complexity_tolerance: string
    file_organization: string
  }
  naming: {
    philosophy: string
    conventions: {
      variables: string
      types: string
      constants: string
      files: string
    }
  }
  error_handling: {
    philosophy: string
    fail_fast: boolean
    error_context: string
    logging_level: string
  }
  testing: {
    temperament: string
    coverage_threshold: number
    test_external_dependencies: boolean
    mock_strategy: string
  }
  code_review: {
    style: string
    focus_areas: string[]
    nit_picks: string[]
  }
}

interface AIPersonality {
  voice: {
    tone: { primary: string; certainty: string }
    formality: number
    humor: number
    enthusiasm: number
    directness: number
  }
  code_generation: {
    prefer_patterns_over_raw_code: boolean
    include_explanations: string
    comment_style: string
  }
  interaction: {
    question_response_style: string
    error_communication: string
    suggestion_openness: string
  }
}

interface IdiomarkDResult {
  behavioral: BehavioralResult
  ai_personality?: AIPersonality
  confidence: {
    overall: number
    cognitive_style: number
    code_structure: number
    naming: number
    error_handling: number
    testing: number
    code_review: number
  }
  meta?: {
    processedAt: string
    processingTimeMs: number
    sampleCount: number
  }
}

const LANGUAGES = ['typescript', 'javascript', 'python', 'rust', 'go', 'java', 'csharp', 'cpp']

const EXTRACTION_STAGES = [
  { id: 'parse', label: 'Parsing AST', desc: 'Building syntax trees' },
  { id: 'patterns', label: 'Detecting Patterns', desc: 'Identifying coding habits' },
  { id: 'cognitive', label: 'Cognitive Analysis', desc: 'Measuring problem-solving style' },
  { id: 'structure', label: 'Structure Analysis', desc: 'Evaluating code organization' },
  { id: 'naming', label: 'Naming Conventions', desc: 'Analyzing identifier patterns' },
  { id: 'errors', label: 'Error Handling', desc: 'Detecting error strategies' },
  { id: 'testing', label: 'Testing Behavior', desc: 'Measuring test patterns' },
  { id: 'ai', label: 'AI Personality', desc: 'Generating AI instructions' },
]

// === HELPER FUNCTIONS ===
const formatEnum = (str: string) => str.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
const getConfidenceColor = (n: number) => n >= 0.8 ? '#6BB89E' : n >= 0.6 ? '#D4A574' : '#B85C5C'
const getConfidenceLabel = (n: number) => n >= 0.9 ? 'High' : n >= 0.7 ? 'Good' : n >= 0.5 ? 'Moderate' : 'Low'

// === MOCK DATA ===
const mockResult: IdiomarkDResult = {
  behavioral: {
    cognitive_style: {
      problem_solving: 'iterative_refinement',
      learning_style: 'experimentation',
      documentation_preference: 'code_first_comments_selective',
    },
    code_structure: {
      functional_preference: 0.75,
      max_function_length: 25,
      complexity_tolerance: 'moderate',
      file_organization: 'co_located',
    },
    naming: {
      philosophy: 'descriptive_over_brief',
      conventions: { variables: 'camelCase', types: 'PascalCase', constants: 'UPPER_SNAKE', files: 'kebab-case' },
    },
    error_handling: {
      philosophy: 'graceful_degradation',
      fail_fast: false,
      error_context: 'on_error_only',
      logging_level: 'warn',
    },
    testing: {
      temperament: 'pragmatic_not_zealous',
      coverage_threshold: 0.75,
      test_external_dependencies: true,
      mock_strategy: 'external_only',
    },
    code_review: {
      style: 'collaborative_not_adversarial',
      focus_areas: ['architecture', 'maintainability', 'security'],
      nit_picks: ['inconsistency', 'no_tests', 'silent_failures'],
    },
  },
  ai_personality: {
    voice: {
      tone: { primary: 'technical', certainty: 'confident_with_hedges' },
      formality: 0.6,
      humor: 0.2,
      enthusiasm: 0.7,
      directness: 0.8,
    },
    code_generation: {
      prefer_patterns_over_raw_code: true,
      include_explanations: 'selective',
      comment_style: 'why_not_what',
    },
    interaction: {
      question_response_style: 'direct_with_options',
      error_communication: 'explain_then_fix',
      suggestion_openness: 'high_but_skeptical',
    },
  },
  confidence: {
    overall: 0.84,
    cognitive_style: 0.88,
    code_structure: 0.82,
    naming: 0.91,
    error_handling: 0.79,
    testing: 0.76,
    code_review: 0.85,
  },
  meta: { processedAt: new Date().toISOString(), processingTimeMs: 847, sampleCount: 3 },
}

export default function IdiomarkDPage() {
  const [inputMode, setInputMode] = useState<InputMode>('paste')
  const [phase, setPhase] = useState<'input' | 'extracting' | 'result'>('input')
  const [activeTab, setActiveTab] = useState<ResultTab>('behavioral')
  const [samples, setSamples] = useState<CodeSample[]>([{ filePath: '', content: '', language: 'typescript' }])
  const [githubUrl, setGithubUrl] = useState('')
  const [result, setResult] = useState<IdiomarkDResult | null>(null)
  const [stageIndex, setStageIndex] = useState(0)
  const [copied, setCopied] = useState<string | null>(null)
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    cognitive: true, structure: true, naming: false, errors: false, testing: false, review: false
  })

  const toggleSection = (key: string) => setExpandedSections(prev => ({ ...prev, [key]: !prev[key] }))

  const addSample = () => setSamples([...samples, { filePath: '', content: '', language: 'typescript' }])
  const removeSample = (i: number) => samples.length > 1 && setSamples(samples.filter((_, idx) => idx !== i))
  const updateSample = (i: number, field: keyof CodeSample, value: string) => {
    const updated = [...samples]
    updated[i] = { ...updated[i], [field]: value }
    setSamples(updated)
  }

  const handleExtract = useCallback(async () => {
    const validSamples = samples.filter(s => s.content.trim())
    if (validSamples.length === 0) return

    setPhase('extracting')
    setStageIndex(0)

    const interval = setInterval(() => {
      setStageIndex(prev => prev < EXTRACTION_STAGES.length - 1 ? prev + 1 : prev)
    }, 400)

    try {
      const res = await fetch('http://localhost:3002/api/v1/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code_samples: validSamples }),
      })
      if (!res.ok) throw new Error('Failed')
      const data = await res.json()
      clearInterval(interval)
      setResult(data)
      setTimeout(() => setPhase('result'), 300)
    } catch {
      clearInterval(interval)
      setResult({ ...mockResult, meta: { ...mockResult.meta!, sampleCount: validSamples.length } })
      setTimeout(() => setPhase('result'), 300)
    }
  }, [samples])

  const copyToClipboard = async (text: string, id: string) => {
    await navigator.clipboard.writeText(text)
    setCopied(id)
    setTimeout(() => setCopied(null), 2000)
  }

  const exportProfile = (format: 'json' | 'prompt' | 'md') => {
    if (!result) return
    let content = '', filename = '', type = 'application/json'

    if (format === 'json') {
      content = JSON.stringify(result, null, 2)
      filename = 'developer-dna.idiomarkd.json'
    } else if (format === 'prompt') {
      content = generateSystemPrompt(result)
      filename = 'system-prompt.txt'
      type = 'text/plain'
    } else {
      content = generateMarkdown(result)
      filename = 'developer-profile.md'
      type = 'text/markdown'
    }

    const blob = new Blob([content], { type })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="idiomarkd-page">
      <div className="idiomarkd-grid" />
      <div className="idiomarkd-glow" />

      {/* NAV */}
      <nav className="fixed top-0 left-0 right-0 z-50 h-11 border-b border-[var(--idiomarkd-border)]/50 bg-[var(--idiomarkd-bg)]/95 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 h-full flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="idiomarkd-element w-7 h-7 flex items-center justify-center text-sm">
              <span style={{ fontFamily: 'var(--font-serif)', color: 'var(--idiomarkd-primary)' }}>D</span>
            </div>
            <span className="font-mono text-[10px] text-[var(--idiomarkd-text-muted)] uppercase tracking-widest">IdiomarkD</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/fun" className="font-mono text-[10px] text-[var(--idiomarkd-text-ghost)] hover:text-[#FF00FF]">Fun</Link>
            <Link href="/idiomarkg" className="font-mono text-[10px] text-[var(--idiomarkd-text-ghost)] hover:text-[#00FF88]">IdiomarkG</Link>
            <Link href="/" className="font-mono text-[10px] text-[var(--idiomarkd-text-ghost)] hover:text-[var(--idiomarkd-primary)]">← Idiomark</Link>
          </div>
        </div>
      </nav>

      <main className="relative z-10 pt-20 pb-12 min-h-screen">
        {/* === INPUT PHASE === */}
        {phase === 'input' && (
          <div className="max-w-4xl mx-auto px-4">
            {/* HERO */}
            <div className="text-center mb-10">
              <div className="inline-flex items-center gap-2 mb-4">
                <div className="idiomarkd-element w-12 h-12 flex items-center justify-center">
                  <span className="text-xl" style={{ fontFamily: 'var(--font-serif)', color: 'var(--idiomarkd-primary)' }}>D</span>
                </div>
              </div>
              <h1 className="idiomarkd-title text-3xl mb-2">Developer DNA</h1>
              <p className="text-sm text-[var(--idiomarkd-text-muted)] max-w-lg mx-auto">
                Extract your coding personality. Generate AI instructions that write code like you.
              </p>
            </div>

            {/* INPUT MODE TABS */}
            <div className="flex gap-1 mb-4 border-b border-[var(--idiomarkd-border)]/50">
              {[
                { id: 'paste' as InputMode, label: 'Paste Code', icon: Terminal },
                { id: 'github' as InputMode, label: 'GitHub', icon: Github },
                { id: 'upload' as InputMode, label: 'Upload', icon: Upload },
              ].map(({ id, label, icon: Icon }) => (
                <button key={id} onClick={() => setInputMode(id)}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 font-mono text-[11px] uppercase tracking-wider transition-colors",
                    inputMode === id ? "text-[var(--idiomarkd-primary)] border-b-2 border-[var(--idiomarkd-primary)]" : "text-[var(--idiomarkd-text-ghost)] hover:text-[var(--idiomarkd-text-muted)]"
                  )}>
                  <Icon className="w-3.5 h-3.5" />{label}
                </button>
              ))}
            </div>

            {/* PASTE MODE */}
            {inputMode === 'paste' && (
              <div className="space-y-3">
                {samples.map((sample, i) => (
                  <div key={i} className="idiomarkd-card">
                    <div className="flex items-center gap-3 px-3 py-2 border-b border-[var(--idiomarkd-border)]/30">
                      <FileCode className="w-4 h-4 text-[var(--idiomarkd-primary)]" />
                      <input type="text" placeholder="src/utils/parser.ts" value={sample.filePath}
                        onChange={(e) => updateSample(i, 'filePath', e.target.value)}
                        className="flex-1 bg-transparent font-mono text-xs text-[var(--idiomarkd-text)] placeholder:text-[var(--idiomarkd-text-ghost)] outline-none" />
                      <select value={sample.language} onChange={(e) => updateSample(i, 'language', e.target.value)}
                        className="bg-[var(--idiomarkd-surface)] border border-[var(--idiomarkd-border)] text-[10px] font-mono text-[var(--idiomarkd-text-muted)] px-2 py-1">
                        {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
                      </select>
                      {samples.length > 1 && (
                        <button onClick={() => removeSample(i)} className="text-[var(--idiomarkd-text-ghost)] hover:text-[var(--idiomarkd-error)]">
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <textarea placeholder="// Paste your code here..." value={sample.content}
                      onChange={(e) => updateSample(i, 'content', e.target.value)}
                      className="w-full h-32 p-3 bg-transparent font-mono text-xs text-[var(--idiomarkd-text)] placeholder:text-[var(--idiomarkd-text-ghost)] resize-none outline-none" />
                  </div>
                ))}
                <button onClick={addSample} className="flex items-center gap-2 text-xs text-[var(--idiomarkd-text-muted)] hover:text-[var(--idiomarkd-primary)]">
                  <Plus className="w-4 h-4" />Add another sample
                </button>
              </div>
            )}

            {/* GITHUB MODE */}
            {inputMode === 'github' && (
              <div className="idiomarkd-card p-4">
                <div className="flex items-center gap-3">
                  <Github className="w-5 h-5 text-[var(--idiomarkd-text-muted)]" />
                  <input type="text" placeholder="https://github.com/username/repo" value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                    className="flex-1 bg-[var(--idiomarkd-surface)] border border-[var(--idiomarkd-border)] px-3 py-2 font-mono text-xs text-[var(--idiomarkd-text)] placeholder:text-[var(--idiomarkd-text-ghost)] outline-none focus:border-[var(--idiomarkd-primary)]" />
                </div>
                <p className="mt-3 text-[10px] text-[var(--idiomarkd-text-ghost)]">
                  Requires GitHub token with repo access. Will analyze up to 50 files.
                </p>
              </div>
            )}

            {/* UPLOAD MODE */}
            {inputMode === 'upload' && (
              <div className="idiomarkd-card p-8 text-center border-dashed">
                <Upload className="w-10 h-10 mx-auto mb-3 text-[var(--idiomarkd-text-ghost)]" />
                <p className="text-sm text-[var(--idiomarkd-text-muted)] mb-1">Drop files or click to upload</p>
                <p className="text-[10px] text-[var(--idiomarkd-text-ghost)]">.ts, .js, .py, .rs, .go, .java supported</p>
              </div>
            )}

            {/* EXTRACT BUTTON */}
            <div className="mt-6 flex justify-center">
              <button onClick={handleExtract} disabled={inputMode === 'paste' && !samples.some(s => s.content.trim())}
                className="idiomarkd-button px-8">
                <Cpu className="w-4 h-4" />
                Extract Behavioral Profile
              </button>
            </div>

            {/* CAPABILITIES */}
            <div className="mt-12 grid grid-cols-3 gap-4">
              {[
                { icon: Brain, title: 'Cognitive Style', desc: 'How you solve problems' },
                { icon: Layers, title: 'Code Structure', desc: 'Organization preferences' },
                { icon: MessageSquare, title: 'AI Instructions', desc: 'For Cursor, VS Code, Claude' },
              ].map(({ icon: Icon, title, desc }) => (
                <div key={title} className="text-center p-4">
                  <Icon className="w-5 h-5 mx-auto mb-2 text-[var(--idiomarkd-primary)]" />
                  <p className="font-mono text-xs text-[var(--idiomarkd-text)]">{title}</p>
                  <p className="text-[10px] text-[var(--idiomarkd-text-ghost)] mt-1">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* === EXTRACTION PHASE === */}
        {phase === 'extracting' && (
          <div className="max-w-xl mx-auto px-4">
            <div className="text-center mb-8">
              <div className="idiomarkd-element w-16 h-16 mx-auto flex items-center justify-center mb-4 idiomarkd-animate-pulse">
                <span className="text-2xl" style={{ fontFamily: 'var(--font-serif)', color: 'var(--idiomarkd-primary)' }}>D</span>
              </div>
              <p className="font-mono text-sm text-[var(--idiomarkd-text)]">Extracting Developer DNA</p>
            </div>

            <div className="space-y-1">
              {EXTRACTION_STAGES.map((stage, i) => (
                <div key={stage.id} className={cn(
                  "flex items-center gap-3 px-3 py-2 transition-all",
                  i <= stageIndex ? "opacity-100" : "opacity-30"
                )}>
                  <div className={cn(
                    "w-5 h-5 flex items-center justify-center border text-[10px] font-mono",
                    i < stageIndex ? "border-[var(--idiomarkd-success)] text-[var(--idiomarkd-success)]" :
                    i === stageIndex ? "border-[var(--idiomarkd-primary)] text-[var(--idiomarkd-primary)] animate-pulse" :
                    "border-[var(--idiomarkd-border)] text-[var(--idiomarkd-text-ghost)]"
                  )}>
                    {i < stageIndex ? <Check className="w-3 h-3" /> : i + 1}
                  </div>
                  <div className="flex-1">
                    <p className="font-mono text-xs text-[var(--idiomarkd-text)]">{stage.label}</p>
                    <p className="text-[10px] text-[var(--idiomarkd-text-ghost)]">{stage.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* === RESULT PHASE === */}
        {phase === 'result' && result && (
          <div className="max-w-4xl mx-auto px-4">
            {/* HEADER */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="font-mono text-[10px] text-[var(--idiomarkd-primary)] uppercase tracking-widest mb-1">Analysis Complete</p>
                <h2 className="idiomarkd-title text-2xl">Developer Profile</h2>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold" style={{ color: getConfidenceColor(result.confidence.overall) }}>
                  {Math.round(result.confidence.overall * 100)}%
                </p>
                <p className="text-[10px] text-[var(--idiomarkd-text-ghost)]">{result.meta?.sampleCount || 0} samples • {result.meta?.processingTimeMs || 0}ms</p>
              </div>
            </div>

            {/* TABS */}
            <div className="flex gap-1 mb-6 border-b border-[var(--idiomarkd-border)]/50">
              {[
                { id: 'behavioral' as ResultTab, label: 'Behavioral', icon: Brain },
                { id: 'ai' as ResultTab, label: 'AI Personality', icon: Sparkles },
                { id: 'export' as ResultTab, label: 'Export', icon: Download },
              ].map(({ id, label, icon: Icon }) => (
                <button key={id} onClick={() => setActiveTab(id)}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 font-mono text-[11px] uppercase tracking-wider transition-colors",
                    activeTab === id ? "text-[var(--idiomarkd-primary)] border-b-2 border-[var(--idiomarkd-primary)]" : "text-[var(--idiomarkd-text-ghost)] hover:text-[var(--idiomarkd-text-muted)]"
                  )}>
                  <Icon className="w-3.5 h-3.5" />{label}
                </button>
              ))}
            </div>

            {/* BEHAVIORAL TAB */}
            {activeTab === 'behavioral' && (
              <div className="space-y-2">
                {/* COGNITIVE */}
                <Section
                  title="Cognitive Style" icon={Brain} confidence={result.confidence.cognitive_style}
                  expanded={expandedSections.cognitive} onToggle={() => toggleSection('cognitive')}
                >
                  <div className="grid grid-cols-3 gap-4">
                    <Field label="Problem Solving" value={formatEnum(result.behavioral.cognitive_style.problem_solving)} />
                    <Field label="Learning Style" value={formatEnum(result.behavioral.cognitive_style.learning_style)} />
                    <Field label="Documentation" value={formatEnum(result.behavioral.cognitive_style.documentation_preference)} />
                  </div>
                </Section>

                {/* CODE STRUCTURE */}
                <Section
                  title="Code Structure" icon={Layers} confidence={result.confidence.code_structure}
                  expanded={expandedSections.structure} onToggle={() => toggleSection('structure')}
                >
                  <div className="grid grid-cols-4 gap-4">
                    <Field label="Functional Pref" value={`${Math.round(result.behavioral.code_structure.functional_preference * 100)}%`}
                      bar={result.behavioral.code_structure.functional_preference} />
                    <Field label="Max Func Length" value={`${result.behavioral.code_structure.max_function_length} lines`} />
                    <Field label="Complexity" value={formatEnum(result.behavioral.code_structure.complexity_tolerance)} />
                    <Field label="Organization" value={formatEnum(result.behavioral.code_structure.file_organization)} />
                  </div>
                </Section>

                {/* NAMING */}
                <Section
                  title="Naming Conventions" icon={Zap} confidence={result.confidence.naming}
                  expanded={expandedSections.naming} onToggle={() => toggleSection('naming')}
                >
                  <div className="grid grid-cols-5 gap-4">
                    <Field label="Philosophy" value={formatEnum(result.behavioral.naming.philosophy)} />
                    <Field label="Variables" value={result.behavioral.naming.conventions.variables} mono />
                    <Field label="Types" value={result.behavioral.naming.conventions.types} mono />
                    <Field label="Constants" value={result.behavioral.naming.conventions.constants} mono />
                    <Field label="Files" value={result.behavioral.naming.conventions.files} mono />
                  </div>
                </Section>

                {/* ERROR HANDLING */}
                <Section
                  title="Error Handling" icon={Shield} confidence={result.confidence.error_handling}
                  expanded={expandedSections.errors} onToggle={() => toggleSection('errors')}
                >
                  <div className="grid grid-cols-4 gap-4">
                    <Field label="Philosophy" value={formatEnum(result.behavioral.error_handling.philosophy)} />
                    <Field label="Fail Fast" value={result.behavioral.error_handling.fail_fast ? 'Yes' : 'No'} />
                    <Field label="Error Context" value={formatEnum(result.behavioral.error_handling.error_context)} />
                    <Field label="Logging Level" value={result.behavioral.error_handling.logging_level.toUpperCase()} mono />
                  </div>
                </Section>

                {/* TESTING */}
                <Section
                  title="Testing" icon={Target} confidence={result.confidence.testing}
                  expanded={expandedSections.testing} onToggle={() => toggleSection('testing')}
                >
                  <div className="grid grid-cols-4 gap-4">
                    <Field label="Temperament" value={formatEnum(result.behavioral.testing.temperament)} />
                    <Field label="Coverage Target" value={`${Math.round(result.behavioral.testing.coverage_threshold * 100)}%`}
                      bar={result.behavioral.testing.coverage_threshold} />
                    <Field label="Test External" value={result.behavioral.testing.test_external_dependencies ? 'Yes' : 'No'} />
                    <Field label="Mock Strategy" value={formatEnum(result.behavioral.testing.mock_strategy)} />
                  </div>
                </Section>

                {/* CODE REVIEW */}
                <Section
                  title="Code Review" icon={Eye} confidence={result.confidence.code_review}
                  expanded={expandedSections.review} onToggle={() => toggleSection('review')}
                >
                  <div className="space-y-3">
                    <Field label="Style" value={formatEnum(result.behavioral.code_review.style)} />
                    <div>
                      <p className="text-[10px] text-[var(--idiomarkd-text-ghost)] uppercase mb-1">Focus Areas</p>
                      <div className="flex flex-wrap gap-1">
                        {result.behavioral.code_review.focus_areas.map(area => (
                          <span key={area} className="idiomarkd-tag">{area}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </Section>
              </div>
            )}

            {/* AI PERSONALITY TAB */}
            {activeTab === 'ai' && result.ai_personality && (
              <div className="space-y-4">
                <div className="idiomarkd-card p-4">
                  <h3 className="font-mono text-xs uppercase tracking-wider text-[var(--idiomarkd-primary)] mb-4 flex items-center gap-2">
                    <MessageSquare className="w-4 h-4" /> Voice
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    <Field label="Tone" value={formatEnum(result.ai_personality.voice.tone.primary)} />
                    <Field label="Certainty" value={formatEnum(result.ai_personality.voice.tone.certainty)} />
                    <Field label="Formality" value={`${Math.round(result.ai_personality.voice.formality * 100)}%`} bar={result.ai_personality.voice.formality} />
                    <Field label="Humor" value={`${Math.round(result.ai_personality.voice.humor * 100)}%`} bar={result.ai_personality.voice.humor} />
                    <Field label="Directness" value={`${Math.round(result.ai_personality.voice.directness * 100)}%`} bar={result.ai_personality.voice.directness} />
                  </div>
                </div>

                <div className="idiomarkd-card p-4">
                  <h3 className="font-mono text-xs uppercase tracking-wider text-[var(--idiomarkd-primary)] mb-4 flex items-center gap-2">
                    <Code2 className="w-4 h-4" /> Code Generation
                  </h3>
                  <div className="grid grid-cols-3 gap-4">
                    <Field label="Patterns" value={result.ai_personality.code_generation.prefer_patterns_over_raw_code ? 'Prefer libraries' : 'Raw code'} />
                    <Field label="Explanations" value={formatEnum(result.ai_personality.code_generation.include_explanations)} />
                    <Field label="Comments" value={formatEnum(result.ai_personality.code_generation.comment_style)} />
                  </div>
                </div>

                <div className="idiomarkd-card p-4">
                  <h3 className="font-mono text-xs uppercase tracking-wider text-[var(--idiomarkd-primary)] mb-4 flex items-center gap-2">
                    <GitBranch className="w-4 h-4" /> Interaction
                  </h3>
                  <div className="grid grid-cols-3 gap-4">
                    <Field label="Questions" value={formatEnum(result.ai_personality.interaction.question_response_style)} />
                    <Field label="Errors" value={formatEnum(result.ai_personality.interaction.error_communication)} />
                    <Field label="Suggestions" value={formatEnum(result.ai_personality.interaction.suggestion_openness)} />
                  </div>
                </div>
              </div>
            )}

            {/* EXPORT TAB */}
            {activeTab === 'export' && (
              <div className="space-y-4">
                <div className="idiomarkd-card p-4">
                  <h3 className="font-mono text-xs uppercase tracking-wider text-[var(--idiomarkd-text-muted)] mb-4">Export Formats</h3>
                  <div className="space-y-2">
                    {[
                      { id: 'json', label: '.idiomarkd.json', desc: 'Full profile for tools', icon: FileCode },
                      { id: 'prompt', label: 'System Prompt', desc: 'For Claude, Cursor, VS Code', icon: Terminal },
                      { id: 'md', label: 'Markdown', desc: 'Documentation format', icon: FileText },
                    ].map(({ id, label, desc, icon: Icon }) => (
                      <button key={id} onClick={() => exportProfile(id as any)}
                        className={cn(
                          "w-full flex items-center gap-4 p-3 border transition-all group text-left",
                          copied === id ? "border-[var(--idiomarkd-primary)] bg-[var(--idiomarkd-primary)]/5" : "border-[var(--idiomarkd-border)]/30 hover:border-[var(--idiomarkd-primary)]/50"
                        )}>
                        <div className={cn(
                          "p-2 border",
                          copied === id ? "border-[var(--idiomarkd-primary)] bg-[var(--idiomarkd-primary)]" : "border-[var(--idiomarkd-border)] group-hover:border-[var(--idiomarkd-primary)]/50"
                        )}>
                          {copied === id ? <Check className="w-4 h-4 text-[var(--idiomarkd-bg)]" /> : <Icon className="w-4 h-4 text-[var(--idiomarkd-text-muted)]" />}
                        </div>
                        <div>
                          <p className="font-mono text-sm text-[var(--idiomarkd-text)]">{label}</p>
                          <p className="text-[10px] text-[var(--idiomarkd-text-ghost)]">{desc}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="idiomarkd-card p-4">
                  <h3 className="font-mono text-xs uppercase tracking-wider text-[var(--idiomarkd-text-muted)] mb-3">Preview</h3>
                  <pre className="text-[10px] font-mono text-[var(--idiomarkd-text-muted)] overflow-x-auto bg-[var(--idiomarkd-surface)] p-3 border border-[var(--idiomarkd-border)]/30">
{`{
  "idiomark": "1.1.0",
  "profile_type": "developer",
  "behavioral": {
    "cognitive_style": { "problem_solving": "${result.behavioral.cognitive_style.problem_solving}" },
    "code_structure": { "functional_preference": ${result.behavioral.code_structure.functional_preference} }
  },
  "ai_personality": { ... }
}`}
                  </pre>
                </div>

                <div className="flex justify-center gap-4 mt-6">
                  <button onClick={() => exportProfile('json')} className="idiomarkd-button">Download Profile</button>
                  <button onClick={() => { setPhase('input'); setResult(null) }} className="idiomarkd-button-secondary">New Analysis</button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}

// === SUB-COMPONENTS ===
function Section({ title, icon: Icon, confidence, expanded, onToggle, children }: {
  title: string
  icon: React.ComponentType<{ className?: string }>
  confidence: number
  expanded: boolean
  onToggle: () => void
  children: React.ReactNode
}) {
  return (
    <div className="idiomarkd-card">
      <button onClick={onToggle} className="w-full flex items-center justify-between px-4 py-3 hover:bg-[var(--idiomarkd-surface)]/50">
        <div className="flex items-center gap-3">
          <Icon className="w-4 h-4 text-[var(--idiomarkd-primary)]" />
          <span className="font-mono text-xs uppercase tracking-wider text-[var(--idiomarkd-text)]">{title}</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[10px] font-mono" style={{ color: getConfidenceColor(confidence) }}>
            {Math.round(confidence * 100)}%
          </span>
          {expanded ? <ChevronDown className="w-4 h-4 text-[var(--idiomarkd-text-ghost)]" /> : <ChevronRight className="w-4 h-4 text-[var(--idiomarkd-text-ghost)]" />}
        </div>
      </button>
      {expanded && <div className="px-4 pb-4 border-t border-[var(--idiomarkd-border)]/30">{children}</div>}
    </div>
  )
}

function Field({ label, value, bar, mono }: { label: string; value: string; bar?: number; mono?: boolean }) {
  return (
    <div>
      <p className="text-[10px] text-[var(--idiomarkd-text-ghost)] uppercase mb-1">{label}</p>
      <p className={cn("text-sm text-[var(--idiomarkd-text)]", mono && "font-mono")}>{value}</p>
      {bar !== undefined && (
        <div className="h-1 mt-1.5 bg-[var(--idiomarkd-surface)]">
          <div className="h-full bg-[var(--idiomarkd-primary)]" style={{ width: `${bar * 100}%` }} />
        </div>
      )}
    </div>
  )
}

function X({ className }: { className?: string }) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12" /></svg>
}

function Plus({ className }: { className?: string }) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14" /></svg>
}

// === EXPORT HELPERS ===
function generateSystemPrompt(result: IdiomarkDResult): string {
  return `# Developer Personality Profile

You are an AI assistant that generates code matching this developer's style.

## Cognitive Style
- Problem Solving: ${formatEnum(result.behavioral.cognitive_style.problem_solving)}
- Learning Style: ${formatEnum(result.behavioral.cognitive_style.learning_style)}
- Documentation: ${formatEnum(result.behavioral.cognitive_style.documentation_preference)}

## Code Structure
- Functional Preference: ${Math.round(result.behavioral.code_structure.functional_preference * 100)}%
- Max Function Length: ${result.behavioral.code_structure.max_function_length} lines
- Complexity Tolerance: ${result.behavioral.code_structure.complexity_tolerance}

## Naming Conventions
- Variables: ${result.behavioral.naming.conventions.variables}
- Types: ${result.behavioral.naming.conventions.types}
- Constants: ${result.behavioral.naming.conventions.constants}

## Error Handling
- Philosophy: ${formatEnum(result.behavioral.error_handling.philosophy)}
- Fail Fast: ${result.behavioral.error_handling.fail_fast}
- Logging Level: ${result.behavioral.error_handling.logging_level}

${result.ai_personality ? `
## AI Voice
- Tone: ${formatEnum(result.ai_personality.voice.tone.primary)}
- Explanations: ${result.ai_personality.code_generation.include_explanations}
- Comment Style: ${result.ai_personality.code_generation.comment_style}
` : ''}

When generating code, match these preferences.`
}

function generateMarkdown(result: IdiomarkDResult): string {
  return `# Developer Profile

Generated ${new Date().toISOString().split('T')[0]}

## Behavioral Analysis

| Dimension | Value | Confidence |
|-----------|-------|------------|
| Problem Solving | ${formatEnum(result.behavioral.cognitive_style.problem_solving)} | ${Math.round(result.confidence.cognitive_style * 100)}% |
| Functional Pref | ${Math.round(result.behavioral.code_structure.functional_preference * 100)}% | ${Math.round(result.confidence.code_structure * 100)}% |
| Naming Philosophy | ${formatEnum(result.behavioral.naming.philosophy)} | ${Math.round(result.confidence.naming * 100)}% |

## Naming Conventions

\`\`\`
Variables: ${result.behavioral.naming.conventions.variables}
Types:     ${result.behavioral.naming.conventions.types}
Constants: ${result.behavioral.naming.conventions.constants}
Files:     ${result.behavioral.naming.conventions.files}
\`\`\`

---
Generated by IdiomarkD • idiomark.org
`
}
