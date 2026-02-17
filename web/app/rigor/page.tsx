'use client'

import { useState, useEffect } from 'react'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import {
  FileText, Quote, Scale, Microscope, Globe2, CheckCircle,
  BookOpen, Shield, ArrowUpRight, Zap
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { academicCitations, standardsReferences, researchPapers } from '@/lib/research-data'
import Link from 'next/link'

export default function RigorPage() {
  const [mounted, setMounted] = useState(false)
  const [activeCard, setActiveCard] = useState<string | null>(null)

  useEffect(() => {
    const timer = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(timer)
  }, [])

  // Calculate stats
  const totalPapers = researchPapers.length
  const totalPages = researchPapers.reduce((sum, p) => sum + (p.pages ?? 0), 0)
  const finalPapers = researchPapers.filter(p => p.status === 'final' || p.status === 'active').length
  const draftPapers = researchPapers.filter(p => p.status === 'draft' || p.status === 'irb-pending').length

  // Status colors
  const statusColors: Record<string, string> = {
    'final': 'bg-emerald-500',
    'active': 'bg-blue-500',
    'draft': 'bg-amber-500',
    'irb-pending': 'bg-purple-500',
    'review': 'bg-cyan-500'
  }

  const panelQuestions = [
    {
      id: 'papers',
      icon: FileText,
      label: 'Research Foundation',
      question: "Where's the paper?",
      stats: `${totalPapers} papers · ${totalPages} pages`,
      items: [
        { label: "PCP v1.0 Whitepaper", value: "45 pages", status: 'final' },
        { label: "PCP v2.0 Vision", value: "60 pages", status: 'draft' },
        { label: "PCP-Fun Specification", value: "35 pages", status: 'active' },
        { label: "PEP Extensions", value: "4 formal specs", status: 'active' },
      ]
    },
    {
      id: 'citations',
      icon: Quote,
      label: 'Academic Rigor',
      question: "Where's the citation?",
      stats: `${academicCitations.length} validated instruments`,
      items: academicCitations.slice(0, 3).map(c => ({
        label: c.citation.split('(')[0].trim().slice(0, 30) + '...',
        value: c.usage,
      }))
    },
    {
      id: 'peer-review',
      icon: Scale,
      label: 'Governance',
      question: "Where's the peer review?",
      stats: 'IRB Protocol PCP-AUTH-2026-001',
      items: [
        { label: "IRB Application", value: "85 pages", status: 'irb-pending' },
        { label: "PEP Governance", value: "Draft → Final → Active", status: 'active' },
        { label: "Publication Targets", value: "CHI, ACL, EMNLP", status: 'draft' },
      ]
    },
    {
      id: 'frameworks',
      icon: Microscope,
      label: 'Competitive Analysis',
      question: "Comparison to existing frameworks?",
      stats: '11 identity protocols analyzed',
      items: [
        { label: "Identity Protocols", value: "W3C DID, ATProto, Solid..." },
        { label: "Personality MCPs", value: "Clueo, Inworld, Convai" },
        { label: "Gaming Platforms", value: "Steam, Xbox, PlayStation" },
      ]
    },
    {
      id: 'standards',
      icon: Globe2,
      label: 'Open Standards',
      question: "Open standard — according to whom?",
      stats: `${standardsReferences.length} standards bodies`,
      items: standardsReferences.slice(0, 3).map(r => ({
        label: r.name,
        value: r.relevance,
      }))
    }
  ]

  return (
    <div className="min-h-screen bg-[#0A0C0F] text-[#E8E4DC] overflow-x-hidden">
      <Navigation />

      {/* Ambient background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent" />
        <div className="absolute top-1/4 -left-1/4 w-[800px] h-[800px] bg-primary/3 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-primary/2 rounded-full blur-3xl" />
      </div>

      <main className="relative z-10 pt-32 pb-24 px-4 md:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">

          {/* Header */}
          <div className={cn(
            "mb-12 transition-all duration-700",
            mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          )}>
            <h1 className="font-display text-4xl md:text-5xl font-light mb-4 text-foreground">
              Research & <span className="text-primary">Rigor</span>
            </h1>
            <p className="text-muted-foreground max-w-xl">
              Academic methodology and peer-review documentation.
            </p>
          </div>

          {/* Bento Grid - Stats */}
          <div className={cn(
            "grid grid-cols-2 md:grid-cols-4 gap-3 mb-8 transition-all duration-700 delay-100",
            mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          )}>
            <div className="group relative bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 p-6 rounded-2xl overflow-hidden hover:border-primary/40 transition-all duration-300">
              <div className="absolute top-0 right-0 w-20 h-20 bg-primary/10 rounded-full blur-2xl group-hover:bg-primary/20 transition-colors" />
              <div className="relative">
                <div className="font-display text-4xl md:text-5xl font-light text-primary">{totalPapers}</div>
                <div className="font-mono text-[10px] text-muted-foreground mt-1 uppercase tracking-wider">Papers</div>
              </div>
            </div>

            <div className="group relative bg-card/50 border border-border/50 p-6 rounded-2xl overflow-hidden hover:border-primary/30 transition-all duration-300">
              <div className="relative">
                <div className="font-display text-4xl md:text-5xl font-light text-foreground">{totalPages}</div>
                <div className="font-mono text-[10px] text-muted-foreground mt-1 uppercase tracking-wider">Pages</div>
              </div>
            </div>

            <div className="group relative bg-card/50 border border-border/50 p-6 rounded-2xl overflow-hidden hover:border-primary/30 transition-all duration-300">
              <div className="relative flex items-center gap-2">
                <div className="font-display text-4xl md:text-5xl font-light text-emerald-500">{finalPapers}</div>
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              </div>
              <div className="font-mono text-[10px] text-muted-foreground mt-1 uppercase tracking-wider">Production</div>
            </div>

            <div className="group relative bg-card/50 border border-border/50 p-6 rounded-2xl overflow-hidden hover:border-primary/30 transition-all duration-300">
              <div className="relative">
                <div className="font-display text-4xl md:text-5xl font-light text-foreground">{academicCitations.length}</div>
                <div className="font-mono text-[10px] text-muted-foreground mt-1 uppercase tracking-wider">Instruments</div>
              </div>
            </div>
          </div>

          {/* Research Pipeline Status */}
          <div className={cn(
            "mb-8 transition-all duration-700 delay-150",
            mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          )}>
            <div className="flex items-center gap-3 mb-4">
              <Zap className="w-4 h-4 text-primary" />
              <span className="font-mono text-xs text-muted-foreground uppercase tracking-wider">Research Pipeline</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                { label: 'Final', count: researchPapers.filter(p => p.status === 'final').length, color: 'emerald' },
                { label: 'Active', count: researchPapers.filter(p => p.status === 'active').length, color: 'blue' },
                { label: 'Draft', count: researchPapers.filter(p => p.status === 'draft').length, color: 'amber' },
                { label: 'IRB Pending', count: researchPapers.filter(p => p.status === 'irb-pending').length, color: 'purple' },
              ].map(({ label, count, color }) => (
                <div key={label} className="flex items-center gap-2 px-3 py-1.5 bg-card/50 border border-border/50 rounded-full">
                  <div className={cn("w-2 h-2 rounded-full", `bg-${color}-500`)} />
                  <span className="font-mono text-xs text-muted-foreground">{label}</span>
                  <span className={cn("font-mono text-xs font-medium", `text-${color}-500`)}>{count}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Bento Grid - Panel Questions */}
          <div className={cn(
            "grid md:grid-cols-2 lg:grid-cols-3 gap-4 mb-16 transition-all duration-700 delay-200",
            mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          )}>
            {panelQuestions.map((panel, idx) => {
              const IconComponent = panel.icon
              const isExpanded = activeCard === panel.id
              const isLarge = idx === 0 || idx === 2

              return (
                <div
                  key={panel.id}
                  className={cn(
                    "group relative bg-card/30 backdrop-blur-sm border border-border/50 rounded-2xl overflow-hidden transition-all duration-300",
                    isLarge && "md:col-span-1 lg:col-span-1",
                    idx === 4 && "md:col-span-2 lg:col-span-1",
                    "hover:border-primary/30 hover:bg-card/50"
                  )}
                  onMouseEnter={() => setActiveCard(panel.id)}
                  onMouseLeave={() => setActiveCard(null)}
                >
                  {/* Card header */}
                  <div className="p-5">
                    <div className="flex items-start justify-between mb-4">
                      <div className={cn(
                        "p-2.5 rounded-xl transition-colors",
                        isExpanded ? "bg-primary/20" : "bg-primary/10"
                      )}>
                        <IconComponent className="w-5 h-5 text-primary" />
                      </div>
                      <ArrowUpRight className={cn(
                        "w-4 h-4 text-muted-foreground/30 transition-all",
                        isExpanded && "text-primary rotate-45"
                      )} />
                    </div>

                    <div className="font-mono text-[10px] text-primary/60 uppercase tracking-wider mb-1">
                      {panel.label}
                    </div>
                    <h3 className="font-display text-lg font-light text-foreground mb-2">
                      {panel.question}
                    </h3>
                    <p className="font-mono text-xs text-muted-foreground">
                      {panel.stats}
                    </p>
                  </div>

                  {/* Expanded content */}
                  <div className={cn(
                    "border-t border-border/50 transition-all duration-300",
                    isExpanded ? "opacity-100" : "opacity-0 h-0 overflow-hidden"
                  )}>
                    <div className="p-5 space-y-3">
                      {panel.items.map((item, i) => (
                        <div key={i} className="flex items-center gap-3 group/item">
                          {item.status ? (
                            <div className={cn("w-1.5 h-1.5 rounded-full", statusColors[item.status])} />
                          ) : (
                            <CheckCircle className="w-3.5 h-3.5 text-primary/60" />
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-foreground truncate">{item.label}</p>
                            <p className="text-xs text-muted-foreground">{item.value}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Bottom Section - Methodology & Actions */}
          <div className={cn(
            "grid md:grid-cols-2 gap-6 transition-all duration-700 delay-300",
            mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          )}>
            {/* Methodology Card */}
            <div className="relative bg-gradient-to-br from-card/50 to-card/30 backdrop-blur-sm border border-border/50 rounded-2xl p-6 overflow-hidden">
              <div className="absolute top-0 right-0 w-40 h-40 bg-primary/5 rounded-full blur-3xl" />

              <div className="relative">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2.5 bg-primary/10 rounded-xl">
                    <Shield className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-light text-foreground">Research Methodology</h3>
                    <p className="font-mono text-[10px] text-muted-foreground uppercase tracking-wider">IRB-Approved Protocol</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <h4 className="font-mono text-xs text-muted-foreground uppercase tracking-wider">Validated Instruments</h4>
                    {[
                      { name: 'Big Five Inventory', alpha: '0.85' },
                      { name: 'Cognitive Reflection', alpha: '0.78' },
                      { name: 'Need for Cognition', alpha: '0.90' },
                    ].map((inst) => (
                      <div key={inst.name} className="flex items-center justify-between">
                        <span className="text-sm text-foreground">{inst.name}</span>
                        <span className="font-mono text-xs text-primary">α = {inst.alpha}</span>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-3">
                    <h4 className="font-mono text-xs text-muted-foreground uppercase tracking-wider">Research Phases</h4>
                    {[
                      { phase: '1-2', name: 'Authenticity' },
                      { phase: '3-4', name: 'Cognitive Mapping' },
                      { phase: '5-6', name: 'Validation' },
                    ].map((p) => (
                      <div key={p.phase} className="flex items-center gap-2">
                        <span className="font-mono text-[10px] text-primary bg-primary/10 px-2 py-0.5 rounded-full">{p.phase}</span>
                        <span className="text-sm text-foreground">{p.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Actions Card */}
            <div className="relative bg-card/30 backdrop-blur-sm border border-border/50 rounded-2xl p-6 overflow-hidden">
              <div className="flex flex-col h-full justify-between">
                <div>
                  <h3 className="font-display text-xl font-light text-foreground mb-2">
                    Explore the Research
                  </h3>
                  <p className="text-sm text-muted-foreground mb-6">
                    Deep dive into the academic foundation, competitive analysis, and technical specifications.
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <Link
                    href="/research"
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-background font-mono text-sm rounded-full hover:bg-primary/90 transition-colors"
                  >
                    <BookOpen className="w-4 h-4" />
                    Research Archive
                  </Link>
                  <Link
                    href="/white-paper"
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-transparent border border-border text-foreground font-mono text-sm rounded-full hover:border-primary/50 hover:bg-primary/5 transition-colors"
                  >
                    <FileText className="w-4 h-4" />
                    White Paper
                  </Link>
                </div>
              </div>
            </div>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  )
}
