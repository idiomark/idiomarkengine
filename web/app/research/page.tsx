'use client'

import { useState, useEffect } from 'react'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { FileText, ExternalLink, Check, Quote, ChevronDown, BookOpen, Calendar, Users } from 'lucide-react'
import Link from 'next/link'
import { researchPapers, ResearchPaper } from '@/lib/research-data'
import { cn } from '@/lib/utils'

// Generate BibTeX citation
function generateBibTeX(paper: ResearchPaper): string {
  const year = paper.published.includes('2026') ? '2026' : '2025'
  const authorKey = paper.authors[0].split(' ').pop()?.toLowerCase() || 'idiomark'
  const citationKey = `${authorKey}${year}${paper.id}`

  return `@article{${citationKey},
  title={${paper.title}},
  author={${paper.authors.join(' and ')}},
  journal={Idiomark Documentation},
  year={${year}},
  url={${paper.url.startsWith('http') ? paper.url : `https://docs.idiomark.org${paper.url}`}},
  pages={${paper.pages || 'n/a'}}
}`
}

// Status badge config
const statusConfig: Record<string, { color: string; bg: string; label: string }> = {
  'final': { color: 'text-green-500/70', bg: 'bg-green-500/10', label: 'Production' },
  'active': { color: 'text-blue-500/70', bg: 'bg-blue-500/10', label: 'Active' },
  'draft': { color: 'text-amber-500/70', bg: 'bg-amber-500/10', label: 'Draft' },
  'irb-pending': { color: 'text-purple-500/70', bg: 'bg-purple-500/10', label: 'IRB Review' },
  'review': { color: 'text-cyan-500/70', bg: 'bg-cyan-500/10', label: 'In Review' },
}

export default function ResearchPage() {
  const [mounted, setMounted] = useState(false)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set())

  useEffect(() => {
    const timer = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(timer)
  }, [])

  const featuredPapers = researchPapers.filter(p => p.status === 'final' || p.status === 'active').slice(0, 3)
  const regularPapers = researchPapers.filter(p => !featuredPapers.includes(p))

  const handleCopyBibTeX = (paper: ResearchPaper) => {
    const bibtex = generateBibTeX(paper)
    navigator.clipboard.writeText(bibtex)
    setCopiedId(paper.id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const toggleExpand = (id: string) => {
    setExpandedIds(prev => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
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
              Research
            </h1>

            <p
              className={cn(
                "text-lg md:text-xl text-muted-foreground max-w-2xl leading-relaxed font-light transition-all duration-700 delay-100",
                mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              )}
            >
              Academic foundations and technical specifications behind the protocol.
            </p>
          </div>
        </section>

        {/* Featured Papers */}
        <section className="border-t border-border/50">
          <div className={cn(
            "max-w-4xl mx-auto px-6 py-16 transition-all duration-700 delay-200",
            mounted ? "opacity-100" : "opacity-0"
          )}>
            <div className="grid md:grid-cols-3 gap-6">
              {featuredPapers.map((paper) => (
                <PaperCard
                  key={paper.id}
                  paper={paper}
                  onCopyBibTeX={handleCopyBibTeX}
                  copiedId={copiedId}
                  isExpanded={expandedIds.has(paper.id)}
                  onToggleExpand={() => toggleExpand(paper.id)}
                  featured
                />
              ))}
            </div>
          </div>
        </section>

        {/* All Papers */}
        <section className="border-t border-border/50">
          <div className={cn(
            "max-w-4xl mx-auto px-6 py-16 transition-all duration-700 delay-300",
            mounted ? "opacity-100" : "opacity-0"
          )}>
            <div className="space-y-4">
              {regularPapers.map((paper) => (
                <PaperCard
                  key={paper.id}
                  paper={paper}
                  onCopyBibTeX={handleCopyBibTeX}
                  copiedId={copiedId}
                  isExpanded={expandedIds.has(paper.id)}
                  onToggleExpand={() => toggleExpand(paper.id)}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Footer Links */}
        <section className={cn(
          "border-t border-border/50 transition-all duration-700 delay-400",
          mounted ? "opacity-100" : "opacity-0"
        )}>
          <div className="max-w-4xl mx-auto px-6 py-12">
            <div className="flex flex-wrap items-center justify-between gap-6">
              <div className="flex items-center gap-6 text-xs font-mono text-muted-foreground">
                <Link
                  href="/rigor"
                  className="hover:text-primary transition-colors"
                >
                  Methodology
                </Link>
                <Link
                  href="/gold-paper"
                  className="hover:text-primary transition-colors"
                >
                  Gold Paper
                </Link>
              </div>

              <div className="font-mono text-[10px] tracking-[0.15em] text-muted-foreground/50 uppercase">
                {researchPapers.length} papers · {researchPapers.reduce((sum, p) => sum + (p.pages ?? 0), 0)} pages
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}

// Paper Card Component
function PaperCard({
  paper,
  onCopyBibTeX,
  copiedId,
  isExpanded,
  onToggleExpand,
  featured = false
}: {
  paper: ResearchPaper
  onCopyBibTeX: (paper: ResearchPaper) => void
  copiedId: string | null
  isExpanded: boolean
  onToggleExpand: () => void
  featured?: boolean
}) {
  const status = statusConfig[paper.status || ''] || statusConfig['draft']
  const isExternal = paper.url.startsWith('http')
  const isReadable = !isExternal && paper.url.startsWith('/research/')

  return (
    <div
      className={cn(
        "group border border-border/50 bg-background transition-all duration-300",
        isExpanded && "border-primary/30",
        featured ? "p-6" : "p-4"
      )}
    >
      {/* Header - Always visible */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <span className={cn(
          "px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider",
          status.bg, status.color
        )}>
          {status.label}
        </span>
        <div className="flex items-center gap-2">
          {isReadable && (
            <span className="px-2 py-0.5 text-[10px] font-mono text-primary/70 bg-primary/10">
              Readable
            </span>
          )}
          {paper.pages && (
            <span className="font-mono text-[10px] text-muted-foreground/50">{paper.pages}p</span>
          )}
        </div>
      </div>

      {/* Title - Clickable to expand */}
      <button
        type="button"
        onClick={onToggleExpand}
        className="w-full text-left"
      >
        <h3 className={cn(
          "font-display text-foreground leading-snug group-hover:text-primary/90 transition-colors flex items-center gap-2",
          featured ? "text-lg mb-2" : "text-base mb-1"
        )}>
          {paper.title}
          <ChevronDown className={cn(
            "w-4 h-4 text-muted-foreground/50 transition-transform duration-300 flex-shrink-0",
            isExpanded && "rotate-180"
          )} />
        </h3>
      </button>

      {/* Preview text when collapsed */}
      {!isExpanded && (
        <p className={cn(
          "text-muted-foreground/70",
          featured ? "text-sm line-clamp-2" : "text-xs line-clamp-1"
        )}>
          {paper.abstract}
        </p>
      )}

      {/* Expanded content */}
      {isExpanded && (
        <div className="pt-4 mt-4 border-t border-border/30 space-y-4">
          {/* Full abstract */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <BookOpen className="w-3 h-3 text-primary/40" />
              <span className="font-mono text-[10px] text-muted-foreground/50 uppercase tracking-wider">Abstract</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {paper.abstract}
            </p>
          </div>

          {/* Authors */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Users className="w-3 h-3 text-primary/40" />
              <span className="font-mono text-[10px] text-muted-foreground/50 uppercase tracking-wider">Authors</span>
            </div>
            <p className="text-sm text-foreground">
              {paper.authors.join(', ')}
            </p>
          </div>

          {/* Published date */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="w-3 h-3 text-primary/40" />
              <span className="font-mono text-[10px] text-muted-foreground/50 uppercase tracking-wider">Published</span>
            </div>
            <p className="text-sm text-muted-foreground">{paper.published}</p>
          </div>

          {/* Tags */}
          {paper.tags && paper.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {paper.tags.map(tag => (
                <span
                  key={tag}
                  className="font-mono text-[10px] text-muted-foreground/50 bg-muted/30 px-2 py-0.5"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2 pt-2">
            {isExternal ? (
              <a
                href={paper.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-primary text-primary-foreground text-xs font-mono hover:bg-primary/90 transition-colors"
              >
                <ExternalLink className="w-3 h-3" />
                Read Paper
              </a>
            ) : (
              <Link
                href={paper.url}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-primary text-primary-foreground text-xs font-mono hover:bg-primary/90 transition-colors"
              >
                <FileText className="w-3 h-3" />
                Read Paper
              </Link>
            )}

            <button
              type="button"
              onClick={() => onCopyBibTeX(paper)}
              className={cn(
                "flex items-center justify-center py-2.5 px-4 border border-border/50 text-xs font-mono transition-colors",
                copiedId === paper.id
                  ? "text-green-500/70 border-green-500/30 bg-green-500/10"
                  : "text-muted-foreground hover:text-primary hover:border-primary/30"
              )}
            >
              {copiedId === paper.id ? (
                <>
                  <Check className="w-3 h-3 mr-2" />
                  Copied
                </>
              ) : (
                <>
                  <Quote className="w-3 h-3 mr-2" />
                  Cite
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Quick actions when collapsed */}
      {!isExpanded && (
        <div className="flex gap-2 mt-4">
          {isExternal ? (
            <a
              href={paper.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-2 py-2 border border-border/50 hover:border-primary/30 text-xs font-mono text-muted-foreground hover:text-primary transition-colors"
            >
              <ExternalLink className="w-3 h-3" />
              Read
            </a>
          ) : (
            <Link
              href={paper.url}
              className="flex-1 flex items-center justify-center gap-2 py-2 border border-border/50 hover:border-primary/30 text-xs font-mono text-muted-foreground hover:text-primary transition-colors"
            >
              <FileText className="w-3 h-3" />
              Read
            </Link>
          )}

          <button
            type="button"
            onClick={() => onCopyBibTeX(paper)}
            className={cn(
              "flex items-center justify-center py-2 px-3 border border-border/50 text-xs font-mono transition-colors",
              copiedId === paper.id
                ? "text-green-500/70 border-green-500/30 bg-green-500/10"
                : "text-muted-foreground/50 hover:text-primary hover:border-primary/30"
            )}
          >
            {copiedId === paper.id ? <Check className="w-3 h-3" /> : <Quote className="w-3 h-3" />}
          </button>
        </div>
      )}
    </div>
  )
}
