'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Footer } from '@/components/footer'
import { Navigation } from '@/components/navigation'
import { cn } from '@/lib/utils'
import {
  ArrowRight,
  FlaskConical,
  FileCheck,
  Sparkles,
  BookOpen,
  Layers2,
  Zap,
  Target,
  TrendingUp,
  Lightbulb,
  CheckCircle2,
  AlertCircle,
  Clock,
  Microscope,
  BarChart3,
  ExternalLink
} from 'lucide-react'
import {
  experiments,
  experimentCategories,
  experimentStatuses,
  researchTimeline,
  type Experiment
} from '@/lib/experiments-data'

export default function LabsPage() {
  const [mounted, setMounted] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null)

  useEffect(() => {
    const timer = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(timer)
  }, [])

  const filteredExperiments = experiments.filter(exp => {
    if (selectedCategory !== 'all' && exp.category !== selectedCategory) return false
    if (selectedStatus && exp.status !== selectedStatus) return false
    return true
  })

  const activeCount = experiments.filter(e => e.status === 'active').length
  const findingsCount = experiments.filter(e => e.status === 'findings').length
  const validatedFindings = experiments.flatMap(e => e.findings.filter(f => f.type === 'validated')).length

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      <Navigation />

      <div className="relative z-10 max-w-5xl mx-auto px-6 pt-32 pb-16">
        {/* Header */}
        <header className="text-center mb-16">
          <div
            className={cn(
              "inline-flex items-center gap-2 px-4 py-2 mb-8 border border-primary/30 bg-primary/5 transition-all duration-700",
              mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            )}
          >
            <Microscope className="w-4 h-4 text-primary" strokeWidth={1.5} />
            <span className="font-mono text-xs uppercase tracking-[0.3em] text-primary">
              Research Lab
            </span>
          </div>

          <h1
            className={cn(
              "text-3xl md:text-4xl font-display font-medium mb-4 tracking-tight transition-all duration-700 delay-100",
              mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            )}
          >
            <span className="text-primary">Labs</span>
          </h1>

          <p
            className={cn(
              "text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed transition-all duration-700 delay-200",
              mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            )}
          >
            Active experiments testing hypotheses about personality portability, authenticity detection, and ecosystem design.
            Methodology, metrics, and findings documented openly.
          </p>
        </header>

        {/* Stats */}
        <div
          className={cn(
            "grid grid-cols-4 gap-4 mb-12 transition-all duration-700 delay-300",
            mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          )}
        >
          <div className="text-center p-4 border border-border bg-card/30">
            <div className="text-2xl md:text-3xl font-display text-primary">{experiments.length}</div>
            <div className="font-mono text-[10px] text-muted-foreground uppercase tracking-wider mt-1">Experiments</div>
          </div>
          <div className="text-center p-4 border border-border bg-card/30">
            <div className="text-2xl md:text-3xl font-display text-orange-500">{activeCount}</div>
            <div className="font-mono text-[10px] text-muted-foreground uppercase tracking-wider mt-1">Active</div>
          </div>
          <div className="text-center p-4 border border-border bg-card/30">
            <div className="text-2xl md:text-3xl font-display text-green-500">{findingsCount}</div>
            <div className="font-mono text-[10px] text-muted-foreground uppercase tracking-wider mt-1">Findings</div>
          </div>
          <div className="text-center p-4 border border-border bg-card/30">
            <div className="text-2xl md:text-3xl font-display text-primary">{validatedFindings}</div>
            <div className="font-mono text-[10px] text-muted-foreground uppercase tracking-wider mt-1">Validated</div>
          </div>
        </div>

        {/* Filters */}
        <div
          className={cn(
            "flex flex-wrap items-center gap-4 mb-8 transition-all duration-700 delay-400",
            mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          )}
        >
          <div className="flex flex-wrap gap-2">
            {experimentCategories.map(cat => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={cn(
                  "px-3 py-1.5 font-mono text-xs uppercase tracking-wider border transition-all",
                  selectedCategory === cat.id
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-transparent text-muted-foreground hover:border-primary/50 hover:text-primary"
                )}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <span className="font-mono text-[10px] text-muted-foreground">Status:</span>
            {experimentStatuses.slice(0, 4).map(status => (
              <button
                key={status.id}
                type="button"
                onClick={() => setSelectedStatus(selectedStatus === status.id ? null : status.id)}
                className={cn(
                  "px-2 py-1 font-mono text-[10px] uppercase border transition-all",
                  selectedStatus === status.id
                    ? "border-primary text-primary"
                    : "border-border text-muted-foreground hover:text-primary"
                )}
              >
                {status.name}
              </button>
            ))}
          </div>
        </div>

        {/* Experiments Grid */}
        <section className={cn(
          "mb-16 transition-all duration-700 delay-500",
          mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
        )}>
          <div className="space-y-6">
            {filteredExperiments.map((experiment, index) => (
              <ExperimentCard
                key={experiment.id}
                experiment={experiment}
                index={index}
                mounted={mounted}
              />
            ))}
          </div>
        </section>

        {/* Research Timeline */}
        <section className={cn(
          "mb-16 transition-all duration-700 delay-600",
          mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
        )}>
          <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-primary/60 mb-6">
            Research Timeline
          </h2>
          <div className="border border-border bg-card/30 p-6">
            <div className="space-y-4">
              {researchTimeline.map((event, index) => (
                <div
                  key={index}
                  className="flex items-start gap-4 pb-4 border-b border-border last:border-0 last:pb-0"
                >
                  <div className="flex-shrink-0 w-24">
                    <span className="font-mono text-xs text-muted-foreground">{event.date}</span>
                  </div>
                  <div className="flex-shrink-0">
                    <TimelineIcon type={event.type} />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-display font-medium text-foreground text-sm mb-1">{event.title}</h4>
                    <p className="text-xs text-muted-foreground">{event.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Products / Tools */}
        <section className={cn(
          "mb-16 transition-all duration-700 delay-700",
          mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
        )}>
          <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-primary/60 mb-6">
            Products & Tools
          </h2>
          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <Link
              href="/fun"
              className="border border-border bg-card/50 p-6 group hover:border-primary/30 transition-colors"
            >
              <Sparkles className="w-5 h-5 text-primary mb-4" strokeWidth={1.5} />
              <h3 className="font-display font-medium text-foreground mb-2">PCP Fun</h3>
              <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                Consumer personality playground. Create, share, and chat with personality profiles.
              </p>
              <span className="inline-flex items-center gap-2 text-xs font-mono text-primary uppercase tracking-wider group-hover:gap-3 transition-all">
                Experiment <ArrowRight className="w-3 h-3" />
              </span>
            </Link>

            <Link
              href="/core"
              className="border border-border bg-card/50 p-6 group hover:border-primary/30 transition-colors"
            >
              <Layers2 className="w-5 h-5 text-primary mb-4" strokeWidth={1.5} />
              <h3 className="font-display font-medium text-foreground mb-2">PCP Core</h3>
              <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                Enterprise personality infrastructure. Teams, identity management, and secure storage.
              </p>
              <span className="inline-flex items-center gap-2 text-xs font-mono text-primary uppercase tracking-wider group-hover:gap-3 transition-all">
                Product <ArrowRight className="w-3 h-3" />
              </span>
            </Link>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <Link
              href="/extract"
              className="border border-border bg-card/50 p-6 group hover:border-primary/30 transition-colors"
            >
              <Zap className="w-5 h-5 text-primary mb-4" strokeWidth={1.5} />
              <h3 className="font-display font-medium text-foreground mb-2">Extract</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Extract personality from any text source.
              </p>
            </Link>

            <Link
              href="/validate"
              className="border border-border bg-card/50 p-6 group hover:border-primary/30 transition-colors"
            >
              <FileCheck className="w-5 h-5 text-primary mb-4" strokeWidth={1.5} />
              <h3 className="font-display font-medium text-foreground mb-2">Validate</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Verify PCP files against the schema.
              </p>
            </Link>

            <Link
              href="/research"
              className="border border-border bg-card/50 p-6 group hover:border-primary/30 transition-colors"
            >
              <BookOpen className="w-5 h-5 text-primary mb-4" strokeWidth={1.5} />
              <h3 className="font-display font-medium text-foreground mb-2">Research</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Papers, methodology, and documentation.
              </p>
            </Link>
          </div>
        </section>
      </div>

      <Footer />
    </div>
  )
}

// Experiment Card Component
function ExperimentCard({
  experiment,
  index,
  mounted
}: {
  experiment: Experiment
  index: number
  mounted: boolean
}) {
  const [expanded, setExpanded] = useState(false)
  const statusInfo = experimentStatuses.find(s => s.id === experiment.status)

  return (
    <div
      className={cn(
        "border border-border bg-card/50 transition-all duration-700",
        mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
      )}
    >
      {/* Header */}
      <div
        className="p-6 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
        onKeyDown={(e) => e.key === 'Enter' && setExpanded(!expanded)}
        role="button"
        tabIndex={0}
      >
        <div className="flex items-start justify-between gap-4 mb-3">
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="font-mono text-[10px] uppercase tracking-wider text-primary/60">
                {experiment.id}
              </span>
              <span className="text-primary/30">·</span>
              <span className={cn("font-mono text-[10px]", statusInfo?.color)}>
                {statusInfo?.name}
              </span>
              <span className="text-primary/30">·</span>
              <span className="font-mono text-[10px] text-muted-foreground">
                {experiment.duration}
              </span>
            </div>
            <h3 className="font-display font-medium text-foreground text-lg">{experiment.title}</h3>
          </div>
          <div className="flex items-center gap-2">
            {experiment.irbStatus === 'pending' && (
              <span className="px-2 py-1 font-mono text-[10px] uppercase bg-orange-500/10 text-orange-500 border border-orange-500/30">
                IRB Pending
              </span>
            )}
            <span className="text-muted-foreground">
              <ArrowRight className={cn("w-4 h-4 transition-transform", expanded && "rotate-90")} />
            </span>
          </div>
        </div>

        {/* Hypothesis */}
        <div className="flex items-start gap-3 mb-4">
          <Lightbulb className="w-4 h-4 text-yellow-500 flex-shrink-0 mt-0.5" strokeWidth={1.5} />
          <p className="text-sm text-muted-foreground leading-relaxed">
            <span className="font-mono text-[10px] uppercase text-primary/60 mr-2">Hypothesis:</span>
            {experiment.hypothesis}
          </p>
        </div>

        {/* Metrics Summary */}
        <div className="flex flex-wrap gap-4">
          {experiment.metrics.slice(0, 3).map((metric, i) => (
            <div key={i} className="flex items-center gap-2">
              <BarChart3 className="w-3 h-3 text-primary/50" strokeWidth={1.5} />
              <span className="font-mono text-[10px] text-muted-foreground">
                {metric.name}: <span className="text-foreground">{metric.current || metric.target}</span>
              </span>
            </div>
          ))}
        </div>

        {/* Findings Preview */}
        {experiment.findings.length > 0 && (
          <div className="mt-4 pt-4 border-t border-border">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle2 className="w-3 h-3 text-green-500" strokeWidth={1.5} />
              <span className="font-mono text-[10px] uppercase text-green-500">
                {experiment.findings.length} Finding{experiment.findings.length > 1 ? 's' : ''}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              {experiment.findings[0].title}
              {experiment.findings.length > 1 && ` +${experiment.findings.length - 1} more`}
            </p>
          </div>
        )}
      </div>

      {/* Expanded Content */}
      {expanded && (
        <div className="px-6 pb-6 border-t border-border">
          {/* Hypothesis Detail */}
          <div className="mt-6 mb-6">
            <h4 className="font-mono text-[10px] uppercase tracking-wider text-primary/60 mb-2">
              Research Question
            </h4>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {experiment.hypothesisDetail}
            </p>
          </div>

          {/* Methodology */}
          <div className="mb-6">
            <h4 className="font-mono text-[10px] uppercase tracking-wider text-primary/60 mb-3">
              Methodology
            </h4>
            <ul className="space-y-2">
              {experiment.methodology.map((step, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="font-mono text-[10px] text-primary/40 w-4">{i + 1}.</span>
                  <span className="text-sm text-muted-foreground">{step}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Metrics Table */}
          <div className="mb-6">
            <h4 className="font-mono text-[10px] uppercase tracking-wider text-primary/60 mb-3">
              Success Metrics
            </h4>
            <div className="border border-border">
              {experiment.metrics.map((metric, i) => (
                <div
                  key={i}
                  className={cn(
                    "flex items-center justify-between px-4 py-2",
                    i !== experiment.metrics.length - 1 && "border-b border-border"
                  )}
                >
                  <span className="text-sm text-muted-foreground">{metric.name}</span>
                  <div className="flex items-center gap-4">
                    <span className="font-mono text-xs">
                      Target: <span className="text-primary">{metric.target}</span>
                    </span>
                    {metric.current && (
                      <span className="font-mono text-xs">
                        Current: <span className="text-green-500">{metric.current}</span>
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Findings */}
          {experiment.findings.length > 0 && (
            <div className="mb-6">
              <h4 className="font-mono text-[10px] uppercase tracking-wider text-primary/60 mb-3">
                Findings
              </h4>
              <div className="space-y-3">
                {experiment.findings.map((finding, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 border border-border bg-card/30">
                    <FindingIcon type={finding.type} />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-display font-medium text-foreground text-sm">
                          {finding.title}
                        </span>
                        {finding.confidence && (
                          <span className={cn(
                            "font-mono text-[10px] uppercase",
                            finding.confidence === 'high' && "text-green-500",
                            finding.confidence === 'medium' && "text-yellow-500",
                            finding.confidence === 'low' && "text-orange-500"
                          )}>
                            {finding.confidence} confidence
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">{finding.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Implications */}
          <div className="mb-6">
            <h4 className="font-mono text-[10px] uppercase tracking-wider text-primary/60 mb-3">
              Implications
            </h4>
            <ul className="space-y-2">
              {experiment.implications.map((imp, i) => (
                <li key={i} className="flex items-start gap-3">
                  <TrendingUp className="w-3 h-3 text-primary/50 flex-shrink-0 mt-0.5" strokeWidth={1.5} />
                  <span className="text-sm text-muted-foreground">{imp}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Citations */}
          {experiment.citations && experiment.citations.length > 0 && (
            <div className="mb-6">
              <h4 className="font-mono text-[10px] uppercase tracking-wider text-primary/60 mb-3">
                References
              </h4>
              <div className="space-y-1">
                {experiment.citations.map((citation, i) => (
                  <p key={i} className="text-xs text-muted-foreground font-mono">{citation}</p>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t border-border">
            {experiment.researchPlanUrl && (
              <Link
                href={experiment.researchPlanUrl}
                className="flex-1 flex items-center justify-center gap-2 py-2 border border-primary text-primary hover:bg-primary/10 transition-all font-mono text-xs"
              >
                <FileCheck className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Full Protocol</span>
              </Link>
            )}
            <Link
              href="/research"
              className="flex-1 flex items-center justify-center gap-2 py-2 border border-border hover:border-primary/50 hover:bg-primary/5 transition-all font-mono text-xs text-muted-foreground hover:text-primary"
            >
              <BookOpen className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Related Papers</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}

// Timeline Icon
function TimelineIcon({ type }: { type: string }) {
  switch (type) {
    case 'hypothesis':
      return <Lightbulb className="w-4 h-4 text-yellow-500" strokeWidth={1.5} />
    case 'experiment':
      return <FlaskConical className="w-4 h-4 text-blue-500" strokeWidth={1.5} />
    case 'finding':
      return <CheckCircle2 className="w-4 h-4 text-green-500" strokeWidth={1.5} />
    case 'publication':
      return <BookOpen className="w-4 h-4 text-purple-500" strokeWidth={1.5} />
    case 'decision':
      return <Target className="w-4 h-4 text-orange-500" strokeWidth={1.5} />
    default:
      return <Clock className="w-4 h-4 text-muted-foreground" strokeWidth={1.5} />
  }
}

// Finding Icon
function FindingIcon({ type }: { type: string }) {
  switch (type) {
    case 'validated':
      return <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" strokeWidth={1.5} />
    case 'preliminary':
      return <Clock className="w-4 h-4 text-blue-500 flex-shrink-0" strokeWidth={1.5} />
    case 'surprising':
      return <Sparkles className="w-4 h-4 text-yellow-500 flex-shrink-0" strokeWidth={1.5} />
    case 'null':
      return <AlertCircle className="w-4 h-4 text-orange-500 flex-shrink-0" strokeWidth={1.5} />
    case 'inconclusive':
      return <AlertCircle className="w-4 h-4 text-muted-foreground flex-shrink-0" strokeWidth={1.5} />
    default:
      return <CheckCircle2 className="w-4 h-4 text-primary/50 flex-shrink-0" strokeWidth={1.5} />
  }
}
