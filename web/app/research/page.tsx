'use client'

import { useState, useEffect, useMemo } from 'react'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import {
  FileText, ArrowRight, BookOpen, Quote, ExternalLink, Check, Search, Link2, Clock,
  Activity, Sparkles, ArrowUpRight
} from 'lucide-react'
import Link from 'next/link'
import { researchPapers, ResearchPaper } from '@/lib/research-data'
import { cn } from '@/lib/utils'

// Generate BibTeX citation
function generateBibTeX(paper: ResearchPaper): string {
  const year = paper.published.includes('2026') ? '2026' : '2025'
  const authorKey = paper.authors[0].split(' ').pop()?.toLowerCase() || 'pcp'
  const citationKey = `${authorKey}${year}${paper.id}`

  return `@article{${citationKey},
  title={${paper.title}},
  author={${paper.authors.join(' and ')}},
  journal={PCP Protocol Documentation},
  year={${year}},
  url={${paper.url.startsWith('http') ? paper.url : `https://pcp.sh${paper.url}`}},
  pages={${paper.pages || 'n/a'}}
}`
}

// Status badge config
const statusConfig: Record<string, { color: string; bg: string; border: string; label: string }> = {
  'final': { color: 'text-emerald-500', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', label: 'Production' },
  'active': { color: 'text-blue-500', bg: 'bg-blue-500/10', border: 'border-blue-500/30', label: 'Active' },
  'draft': { color: 'text-amber-500', bg: 'bg-amber-500/10', border: 'border-amber-500/30', label: 'Draft' },
  'irb-pending': { color: 'text-purple-500', bg: 'bg-purple-500/10', border: 'border-purple-500/30', label: 'IRB Review' },
  'review': { color: 'text-cyan-500', bg: 'bg-cyan-500/10', border: 'border-cyan-500/30', label: 'In Review' },
}

type StatusFilter = 'all' | 'final' | 'draft' | 'irb-pending'

export default function ResearchPage() {
  const [mounted, setMounted] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [copiedId, setCopiedId] = useState<string | null>(null)

  useEffect(() => {
    const timer = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(timer)
  }, [])

  const categories = [
    { id: 'all', name: 'All', count: researchPapers.length },
    { id: 'standards', name: 'Standards', count: researchPapers.filter(p => p.category === 'standards').length },
    { id: 'methodology', name: 'Methodology', count: researchPapers.filter(p => p.category === 'methodology').length },
    { id: 'research', name: 'Research', count: researchPapers.filter(p => p.category === 'research').length },
    { id: 'technical', name: 'Technical', count: researchPapers.filter(p => p.category === 'technical').length },
  ]

  // Filter papers
  const filteredPapers = useMemo(() => {
    let papers = researchPapers

    if (selectedCategory !== 'all') {
      papers = papers.filter(p => p.category === selectedCategory)
    }

    if (statusFilter !== 'all') {
      papers = papers.filter(p => p.status === statusFilter)
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      papers = papers.filter(p =>
        p.title.toLowerCase().includes(query) ||
        p.authors.some(a => a.toLowerCase().includes(query)) ||
        p.tags.some(t => t.toLowerCase().includes(query)) ||
        p.abstract.toLowerCase().includes(query)
      )
    }

    return papers
  }, [selectedCategory, statusFilter, searchQuery])

  // Featured papers (final/active status)
  const featuredPapers = filteredPapers.filter(p => p.status === 'final' || p.status === 'active').slice(0, 3)
  const regularPapers = filteredPapers.filter(p => !featuredPapers.includes(p))

  const totalPages = researchPapers.reduce((sum, p) => sum + (p.pages ?? 0), 0)

  const handleCopyBibTeX = (paper: ResearchPaper) => {
    const bibtex = generateBibTeX(paper)
    navigator.clipboard.writeText(bibtex)
    setCopiedId(paper.id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  return (
    <div className="min-h-screen bg-[#0A0C0F] text-[#E8E4DC] overflow-x-hidden">
      <Navigation />

      {/* Ambient background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent" />
        <div className="absolute top-1/3 right-0 w-[600px] h-[600px] bg-primary/3 rounded-full blur-3xl" />
      </div>

      <main className="relative z-10 max-w-6xl mx-auto px-4 md:px-6 lg:px-8 pt-32 pb-24">

        {/* Header */}
        <div className={cn(
          "mb-12 transition-all duration-700",
          mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
        )}>
          <h1 className="font-display text-4xl md:text-5xl font-light mb-4 text-foreground">
            Research <span className="text-primary">Publications</span>
          </h1>
          <p className="text-muted-foreground max-w-xl">
            Academic foundations and technical specifications.
          </p>
        </div>

        {/* Stats Bar */}
        <div className={cn(
          "grid grid-cols-2 md:grid-cols-4 gap-3 mb-8 transition-all duration-700 delay-100",
          mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
        )}>
          <div className="bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 p-5 rounded-2xl">
            <div className="font-display text-3xl font-light text-primary">{researchPapers.length}</div>
            <div className="font-mono text-[10px] text-muted-foreground uppercase tracking-wider mt-1">Papers</div>
          </div>
          <div className="bg-card/50 border border-border/50 p-5 rounded-2xl">
            <div className="font-display text-3xl font-light text-foreground">{totalPages}</div>
            <div className="font-mono text-[10px] text-muted-foreground uppercase tracking-wider mt-1">Pages</div>
          </div>
          <div className="bg-card/50 border border-border/50 p-5 rounded-2xl">
            <div className="font-display text-3xl font-light text-foreground">{researchPapers.filter(p => p.status === 'final').length}</div>
            <div className="font-mono text-[10px] text-muted-foreground uppercase tracking-wider mt-1">Production</div>
          </div>
          <div className="bg-card/50 border border-border/50 p-5 rounded-2xl">
            <div className="font-display text-3xl font-light text-foreground">4</div>
            <div className="font-mono text-[10px] text-muted-foreground uppercase tracking-wider mt-1">Extensions</div>
          </div>
        </div>

        {/* Search & Filters */}
        <div className={cn(
          "mb-8 transition-all duration-700 delay-150",
          mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
        )}>
          {/* Search */}
          <div className="relative mb-4">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search papers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-5 py-3 bg-card/50 border border-border/50 rounded-full font-mono text-sm text-foreground focus:outline-none focus:border-primary/50 placeholder:text-muted-foreground"
            />
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Categories */}
            <div className="flex flex-wrap gap-2">
              {categories.map(cat => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={cn(
                    "px-3 py-1.5 rounded-full font-mono text-xs transition-all",
                    selectedCategory === cat.id
                      ? "bg-primary/20 border border-primary/40 text-primary"
                      : "bg-card/50 border border-border/50 text-muted-foreground hover:border-primary/30 hover:text-primary"
                  )}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            <div className="h-4 w-px bg-border/50 hidden md:block" />

            {/* Status filters */}
            <div className="flex items-center gap-2">
              {[
                { id: 'all' as const, label: 'All', color: 'primary' },
                { id: 'final' as const, label: 'Final', color: 'emerald' },
                { id: 'draft' as const, label: 'Draft', color: 'amber' },
              ].map(opt => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setStatusFilter(opt.id)}
                  className={cn(
                    "flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-[10px] uppercase tracking-wider transition-all",
                    statusFilter === opt.id
                      ? `bg-${opt.color}-500/20 text-${opt.color}-500 border border-${opt.color}-500/40`
                      : "bg-card/50 border border-border/50 text-muted-foreground hover:border-primary/30"
                  )}
                >
                  {opt.id !== 'all' && <div className={cn("w-1.5 h-1.5 rounded-full", `bg-${opt.color}-500`)} />}
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Results count */}
        <div className={cn(
          "mb-6 font-mono text-xs text-muted-foreground transition-all duration-700 delay-200",
          mounted ? "opacity-100" : "opacity-0"
        )}>
          {filteredPapers.length === researchPapers.length
            ? `${filteredPapers.length} papers`
            : `${filteredPapers.length} of ${researchPapers.length} papers`}
        </div>

        {/* Featured Papers - Bento Grid */}
        {featuredPapers.length > 0 && (
          <div className={cn(
            "mb-8 transition-all duration-700 delay-200",
            mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          )}>
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-4 h-4 text-primary" />
              <span className="font-mono text-xs text-muted-foreground uppercase tracking-wider">Featured</span>
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              {featuredPapers.map((paper, idx) => (
                <FeaturedCard
                  key={paper.id}
                  paper={paper}
                  onCopyBibTeX={handleCopyBibTeX}
                  copiedId={copiedId}
                  featured={idx === 0}
                />
              ))}
            </div>
          </div>
        )}

        {/* Regular Papers Grid */}
        {regularPapers.length > 0 && (
          <div className={cn(
            "grid md:grid-cols-2 gap-4 transition-all duration-700 delay-300",
            mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          )}>
            {regularPapers.map(paper => (
              <PaperCard
                key={paper.id}
                paper={paper}
                onCopyBibTeX={handleCopyBibTeX}
                copiedId={copiedId}
              />
            ))}
          </div>
        )}

        {/* No Results */}
        {filteredPapers.length === 0 && (
          <div className="text-center py-16 bg-card/30 border border-border/50 rounded-xl">
            <Search className="w-8 h-8 mx-auto mb-4 text-muted-foreground" />
            <p className="font-mono text-sm text-muted-foreground">No papers match your filters</p>
          </div>
        )}

        {/* Footer Actions */}
        <div className={cn(
          "mt-16 pt-8 border-t border-border/50 flex flex-wrap justify-between items-center gap-4 transition-all duration-700 delay-400",
          mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
        )}>
          <Link
            href="/docs"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors font-mono"
          >
            <BookOpen className="w-4 h-4" />
            View Full Documentation
            <ArrowRight className="w-3 h-3" />
          </Link>

          <Link
            href="/rigor"
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 border border-primary/30 rounded-lg text-sm text-primary hover:bg-primary/20 transition-colors font-mono"
          >
            <Activity className="w-4 h-4" />
            Research & Rigor Dashboard
          </Link>
        </div>

      </main>

      <Footer />
    </div>
  )
}

// Featured Card Component
function FeaturedCard({
  paper,
  onCopyBibTeX,
  copiedId,
  featured
}: {
  paper: ResearchPaper
  onCopyBibTeX: (paper: ResearchPaper) => void
  copiedId: string | null
  featured?: boolean
}) {
  const status = statusConfig[paper.status || ''] || statusConfig['draft']
  const isExternal = paper.url.startsWith('http')

  return (
    <div className={cn(
      "group relative bg-card/30 backdrop-blur-sm border border-border/50 rounded-2xl overflow-hidden transition-all duration-300",
      "hover:border-primary/30 hover:bg-card/50",
      featured && "md:col-span-1"
    )}>
      <div className="p-5">
        <div className="flex items-start justify-between gap-3 mb-3">
          <span className={cn(
            "px-2.5 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider",
            status.bg, status.color
          )}>
            {status.label}
          </span>
          <ArrowUpRight className="w-4 h-4 text-muted-foreground/30 group-hover:text-primary group-hover:rotate-45 transition-all" />
        </div>

        <h3 className="font-display text-lg font-light text-foreground mb-2 leading-snug">
          {paper.title}
        </h3>

        <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
          {paper.abstract}
        </p>

        <div className="flex items-center gap-3 text-[10px] font-mono text-muted-foreground mb-4">
          {paper.pages && <span>{paper.pages} pages</span>}
          <span>{paper.published}</span>
        </div>

        <div className="flex gap-2">
          {isExternal ? (
            <a
              href={paper.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-primary/10 border border-primary/30 rounded-full text-xs font-mono text-primary hover:bg-primary/20 transition-colors"
            >
              <ExternalLink className="w-3 h-3" />
              Read
            </a>
          ) : (
            <Link
              href={paper.url}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-primary/10 border border-primary/30 rounded-full text-xs font-mono text-primary hover:bg-primary/20 transition-colors"
            >
              <FileText className="w-3 h-3" />
              Read
            </Link>
          )}

          <button
            type="button"
            onClick={() => onCopyBibTeX(paper)}
            className={cn(
              "flex items-center justify-center gap-2 py-2.5 px-4 border border-border/50 rounded-full text-xs font-mono transition-colors",
              copiedId === paper.id
                ? "text-emerald-500 border-emerald-500/50 bg-emerald-500/10"
                : "text-muted-foreground hover:text-primary hover:border-primary/30"
            )}
          >
            {copiedId === paper.id ? <Check className="w-3 h-3" /> : <Quote className="w-3 h-3" />}
          </button>
        </div>
      </div>
    </div>
  )
}

// Regular Paper Card
function PaperCard({
  paper,
  onCopyBibTeX,
  copiedId
}: {
  paper: ResearchPaper
  onCopyBibTeX: (paper: ResearchPaper) => void
  copiedId: string | null
}) {
  const status = statusConfig[paper.status || ''] || statusConfig['draft']
  const isExternal = paper.url.startsWith('http')

  return (
    <div className="group bg-card/30 border border-border/50 rounded-2xl overflow-hidden hover:border-primary/30 hover:bg-card/50 transition-all duration-300">
      <div className="p-5">
        <div className="flex items-start justify-between gap-3 mb-2">
          <span className={cn(
            "px-2.5 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider",
            status.bg, status.color
          )}>
            {status.label}
          </span>
          <span className="font-mono text-[10px] text-muted-foreground uppercase">
            {paper.category}
          </span>
        </div>

        <h3 className="font-display font-medium text-foreground mb-2 leading-snug group-hover:text-primary transition-colors">
          {paper.title}
        </h3>

        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
          {paper.abstract}
        </p>

        <div className="flex items-center gap-3 text-[10px] font-mono text-muted-foreground mb-4">
          {paper.pages && <span>{paper.pages}p</span>}
          <span>{paper.published}</span>
        </div>

        <div className="flex gap-2">
          {isExternal ? (
            <a
              href={paper.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-2 py-2 border border-border/50 rounded-full text-xs font-mono text-muted-foreground hover:text-primary hover:border-primary/30 transition-colors"
            >
              <ExternalLink className="w-3 h-3" />
              Read
            </a>
          ) : (
            <Link
              href={paper.url}
              className="flex-1 flex items-center justify-center gap-2 py-2 border border-border/50 rounded-full text-xs font-mono text-muted-foreground hover:text-primary hover:border-primary/30 transition-colors"
            >
              <FileText className="w-3 h-3" />
              Read
            </Link>
          )}

          <button
            type="button"
            onClick={() => onCopyBibTeX(paper)}
            className={cn(
              "flex items-center justify-center py-2 px-4 border border-border/50 rounded-full text-xs font-mono transition-colors",
              copiedId === paper.id
                ? "text-emerald-500 border-emerald-500/50"
                : "text-muted-foreground hover:text-primary hover:border-primary/30"
            )}
          >
            {copiedId === paper.id ? <Check className="w-3 h-3" /> : <Quote className="w-3 h-3" />}
          </button>
        </div>
      </div>
    </div>
  )
}
