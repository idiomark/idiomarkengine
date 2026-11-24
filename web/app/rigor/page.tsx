'use client'

import { useState, useEffect } from 'react'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { FileText, Quote, Scale, Microscope, Globe2, CheckCircle, BookOpen, Shield, ChevronDown } from 'lucide-react'
import { academicCitations, standardsReferences, researchPapers } from '@/lib/research-data'
import Link from 'next/link'
import { cn } from '@/lib/utils'

export default function RigorPage() {
  const [mounted, setMounted] = useState(false)
  const [expandedId, setExpandedId] = useState<string | null>(null)

  useEffect(() => {
    const timer = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(timer)
  }, [])

  const totalPapers = researchPapers.length
  const totalPages = researchPapers.reduce((sum, p) => sum + (p.pages ?? 0), 0)
  const finalPapers = researchPapers.filter(p => p.status === 'final' || p.status === 'active').length

  const panels = [
    {
      id: 'papers',
      icon: FileText,
      label: 'Research Foundation',
      stats: `${totalPapers} papers · ${totalPages} pages`,
      items: [
        { label: "Idiomark v1.0 Whitepaper", value: "45 pages" },
        { label: "Idiomark v2.0 Vision", value: "60 pages" },
        { label: "Idiomark-Fun Specification", value: "35 pages" },
        { label: "PEP Extensions", value: "4 formal specs" },
      ]
    },
    {
      id: 'citations',
      icon: Quote,
      label: 'Academic Rigor',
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
      stats: 'IRB Protocol Idiomark-AUTH-2026-001',
      items: [
        { label: "IRB Application", value: "85 pages" },
        { label: "PEP Governance", value: "Draft → Final → Active" },
        { label: "Publication Targets", value: "CHI, ACL, EMNLP" },
      ]
    },
    {
      id: 'frameworks',
      icon: Microscope,
      label: 'Competitive Analysis',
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
      stats: `${standardsReferences.length} standards bodies`,
      items: standardsReferences.slice(0, 3).map(r => ({
        label: r.name,
        value: r.relevance,
      }))
    }
  ]

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id)
  }

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden relative">
      {/* Grain texture overlay */}
      <div className="grain-overlay" />

      <Navigation />

      <main className="relative z-10 pt-20 md:pt-24">
        {/* Hero Section */}
        <section className="relative overflow-hidden">
          {/* Subtle grid background */}
          <div className="absolute inset-0 archive-grid opacity-30" />

          {/* Accent line */}
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

          <div className="relative max-w-4xl mx-auto px-6 py-16 md:py-24">
            <h1
              className={cn(
                "text-4xl md:text-5xl lg:text-6xl font-display font-light mb-6 tracking-tight transition-all duration-700",
                mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              )}
            >
              Rigor
            </h1>

            <p
              className={cn(
                "text-lg md:text-xl text-muted-foreground max-w-2xl leading-relaxed font-light transition-all duration-700 delay-100",
                mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              )}
            >
              Academic methodology, peer-review documentation, and the foundation behind the protocol.
            </p>
          </div>
        </section>

        {/* Stats */}
        <section className="border-t border-border/50">
          <div className={cn(
            "max-w-4xl mx-auto px-6 py-12 grid grid-cols-2 md:grid-cols-4 gap-8 transition-all duration-700 delay-200",
            mounted ? "opacity-100" : "opacity-0"
          )}>
            <div>
              <div className="font-display text-4xl font-light text-primary/80">{totalPapers}</div>
              <div className="font-mono text-[10px] text-muted-foreground/50 uppercase tracking-wider mt-1">Papers</div>
            </div>
            <div>
              <div className="font-display text-4xl font-light text-foreground">{totalPages}</div>
              <div className="font-mono text-[10px] text-muted-foreground/50 uppercase tracking-wider mt-1">Pages</div>
            </div>
            <div>
              <div className="font-display text-4xl font-light text-green-500/70">{finalPapers}</div>
              <div className="font-mono text-[10px] text-muted-foreground/50 uppercase tracking-wider mt-1">Production</div>
            </div>
            <div>
              <div className="font-display text-4xl font-light text-foreground">{academicCitations.length}</div>
              <div className="font-mono text-[10px] text-muted-foreground/50 uppercase tracking-wider mt-1">Instruments</div>
            </div>
          </div>
        </section>

        {/* Panels Grid */}
        <section className="border-t border-border/50">
          <div className={cn(
            "max-w-4xl mx-auto px-6 py-16 transition-all duration-700 delay-300",
            mounted ? "opacity-100" : "opacity-0"
          )}>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {panels.map((panel) => {
                const IconComponent = panel.icon
                const isExpanded = expandedId === panel.id

                return (
                  <div
                    key={panel.id}
                    className={cn(
                      "group border border-border/50 bg-background p-6 transition-all duration-300",
                      isExpanded && "border-primary/30"
                    )}
                  >
                    {/* Header - clickable */}
                    <button
                      type="button"
                      onClick={() => toggleExpand(panel.id)}
                      className="w-full text-left"
                    >
                      <div className="flex items-center justify-between mb-4">
                        <IconComponent className="w-5 h-5 text-primary/50" strokeWidth={1.5} />
                        <ChevronDown className={cn(
                          "w-4 h-4 text-muted-foreground/30 transition-transform duration-300",
                          isExpanded && "rotate-180"
                        )} />
                      </div>

                      <div className="font-mono text-[10px] text-primary/50 uppercase tracking-wider mb-1">
                        {panel.label}
                      </div>

                      <h3 className="font-display text-lg font-light text-foreground">
                        {panel.stats}
                      </h3>
                    </button>

                    {/* Expanded content */}
                    {isExpanded && (
                      <div className="mt-4 pt-4 border-t border-border/30 space-y-2">
                        {panel.items.map((item, i) => (
                          <div key={i} className="flex items-center gap-2">
                            <CheckCircle className="w-3 h-3 text-primary/40 flex-shrink-0" />
                            <div className="min-w-0">
                              <p className="text-sm text-foreground truncate">{item.label}</p>
                              <p className="text-xs text-muted-foreground/50">{item.value}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* Methodology Section */}
        <section className="border-t border-border/50">
          <div className={cn(
            "max-w-4xl mx-auto px-6 py-16 transition-all duration-700 delay-400",
            mounted ? "opacity-100" : "opacity-0"
          )}>
            <div className="grid md:grid-cols-2 gap-8">
              {/* Methodology */}
              <div className="border border-border/50 p-6">
                <div className="flex items-center gap-3 mb-6">
                  <Shield className="w-5 h-5 text-primary/50" strokeWidth={1.5} />
                  <h3 className="font-display text-lg font-light text-foreground">Research Methodology</h3>
                </div>

                <div className="space-y-6">
                  <div>
                    <h4 className="font-mono text-[10px] text-muted-foreground/50 uppercase tracking-wider mb-3">Validated Instruments</h4>
                    {[
                      { name: 'Big Five Inventory', alpha: '0.85' },
                      { name: 'Cognitive Reflection', alpha: '0.78' },
                      { name: 'Need for Cognition', alpha: '0.90' },
                    ].map((inst) => (
                      <div key={inst.name} className="flex items-center justify-between py-1">
                        <span className="text-sm text-muted-foreground">{inst.name}</span>
                        <span className="font-mono text-xs text-primary/60">α = {inst.alpha}</span>
                      </div>
                    ))}
                  </div>

                  <div>
                    <h4 className="font-mono text-[10px] text-muted-foreground/50 uppercase tracking-wider mb-3">Research Phases</h4>
                    {[
                      { phase: '1-2', name: 'Authenticity' },
                      { phase: '3-4', name: 'Cognitive Mapping' },
                      { phase: '5-6', name: 'Validation' },
                    ].map((p) => (
                      <div key={p.phase} className="flex items-center gap-3 py-1">
                        <span className="font-mono text-[10px] text-primary/50 bg-primary/10 px-2 py-0.5">{p.phase}</span>
                        <span className="text-sm text-muted-foreground">{p.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="border border-border/50 p-6 flex flex-col">
                <h3 className="font-display text-xl font-light text-foreground mb-3">
                  Explore the Research
                </h3>
                <p className="text-sm text-muted-foreground mb-6 flex-1">
                  Deep dive into the academic foundation, competitive analysis, and technical specifications.
                </p>

                <div className="flex flex-wrap gap-3">
                  <Link
                    href="/research"
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground font-mono text-sm hover:bg-primary/90 transition-colors"
                  >
                    <BookOpen className="w-4 h-4" />
                    Research Archive
                  </Link>
                  <Link
                    href="/gold-paper"
                    className="inline-flex items-center gap-2 px-5 py-2.5 border border-border/50 text-foreground font-mono text-sm hover:border-primary/30 transition-colors"
                  >
                    <FileText className="w-4 h-4" />
                    Gold Paper
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Footer Links */}
        <section className={cn(
          "border-t border-border/50 transition-all duration-700 delay-500",
          mounted ? "opacity-100" : "opacity-0"
        )}>
          <div className="max-w-4xl mx-auto px-6 py-12">
            <div className="flex flex-wrap items-center justify-between gap-6">
              <div className="flex items-center gap-6 text-xs font-mono text-muted-foreground">
                <Link
                  href="/research"
                  className="hover:text-primary transition-colors"
                >
                  All Papers
                </Link>
                <Link
                  href="/gold-paper"
                  className="hover:text-primary transition-colors"
                >
                  Gold Paper
                </Link>
              </div>

              <div className="font-mono text-[10px] tracking-[0.15em] text-muted-foreground/50 uppercase">
                IRB Protocol Idiomark-AUTH-2026-001
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
