'use client'

import { useState, useEffect } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { FileText, Download, Search, Filter, X, ArrowLeft, Share2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { researchPapers, categories, ResearchPaper } from '@/lib/research-data'
import { cn } from '@/lib/utils'

// --- Reader View Component ---
interface ReaderViewProps {
  paper: ResearchPaper
  content: string | null
  loading: boolean
  onClose: () => void
}

function ReaderView({ paper, content, loading, onClose }: ReaderViewProps) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    document.body.style.overflow = 'hidden' // Prevent background scrolling
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [])

  // Simple markdown renderer
  const renderContent = (text: string) => {
    return text.split('\n').map((line, i) => {
      if (line.startsWith('# ')) return <h1 key={i} className="font-display text-4xl font-light mt-12 mb-6 text-foreground">{line.replace('# ', '')}</h1>
      if (line.startsWith('## ')) return <h2 key={i} className="font-display text-3xl font-light mt-10 mb-5 text-foreground">{line.replace('## ', '')}</h2>
      if (line.startsWith('### ')) return <h3 key={i} className="font-display text-2xl font-light mt-8 mb-4 text-primary">{line.replace('### ', '')}</h3>
      if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-6 list-disc mb-2 text-muted-foreground">{line.replace(/^[-*] /, '')}</li>
      if (line.trim().length === 0) return <br key={i} />
      return <p key={i} className="mb-4 text-lg leading-relaxed text-muted-foreground font-serif">{line}</p>
    })
  }

  return (
    <div className={cn(
      "fixed inset-0 z-[100] bg-background/95 backdrop-blur-sm transition-opacity duration-300 flex flex-col",
      mounted ? "opacity-100" : "opacity-0"
    )}>
      {/* Reader Nav */}
      <nav className="h-16 border-b border-border/50 flex items-center justify-between px-4 md:px-8 bg-background/50 backdrop-blur-md sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <button 
            onClick={onClose}
            className="group flex items-center text-sm font-mono-display text-muted-foreground hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
            RETURN TO ARCHIVE
          </button>
          <div className="h-4 w-px bg-border/50 hidden md:block"></div>
          <span className="font-mono-display text-xs tracking-wider text-muted-foreground/50 hidden md:block">
            READING: {paper.title.toUpperCase()}
          </span>
        </div>
        
        <div className="flex items-center gap-2">
           <Button variant="ghost" size="sm" className="hidden md:flex font-mono-display text-xs text-muted-foreground hover:text-primary">
            <Share2 className="w-4 h-4 mr-2" />
            SHARE
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={onClose}
            className="archive-border h-8 w-8 p-0 md:w-auto md:px-3 hover:bg-primary/10"
          >
            <X className="w-4 h-4 md:mr-2" />
            <span className="hidden md:inline font-mono-display text-xs">CLOSE</span>
          </Button>
        </div>
      </nav>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden">
        <div className="max-w-4xl mx-auto px-4 md:px-8 py-12 md:py-20 animate-in fade-in slide-in-from-bottom-4 duration-500">
          
          {/* Paper Header */}
          <header className="mb-16 text-center">
            <div className="inline-flex items-center gap-2 mb-6 px-3 py-1 bg-primary/5 rounded-full border border-primary/20">
              <span className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse"></span>
              <span className="font-mono-display text-xs text-primary tracking-wider uppercase">{paper.category} PAPER</span>
            </div>
            
            <h1 className="font-display text-4xl md:text-6xl font-light mb-6 leading-tight text-foreground">
              {paper.title}
            </h1>

            <div className="flex flex-wrap items-center justify-center gap-6 text-sm font-mono-display text-muted-foreground mb-8">
              <span>{paper.authors.join(', ').toUpperCase()}</span>
              <span className="w-1.5 h-1.5 bg-border rounded-full"></span>
              <span>{paper.published.toUpperCase()}</span>
              <span className="w-1.5 h-1.5 bg-border rounded-full"></span>
              <span>{paper.pages} PAGES</span>
            </div>

            <p className="text-xl md:text-2xl font-serif italic text-muted-foreground max-w-2xl mx-auto leading-relaxed border-l-2 border-primary/30 pl-6 py-2 bg-card/30 rounded-r-lg">
              &quot;{paper.abstract}&quot;
            </p>
          </header>

          {/* Loading State */}
          {loading && (
            <div className="flex flex-col items-center justify-center py-20 space-y-4">
              <div className="relative">
                <div className="w-12 h-12 rounded-full border-2 border-primary/20 border-t-primary animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
                </div>
              </div>
              <p className="font-mono-display text-xs text-muted-foreground animate-pulse">
                RETRIEVING FROM ARCHIVE...
              </p>
            </div>
          )}

          {/* Actual Content */}
          {!loading && content && (
            <article className="prose prose-lg prose-invert max-w-none prose-headings:font-display prose-headings:font-light prose-p:font-serif prose-p:text-muted-foreground prose-a:text-primary hover:prose-a:text-accent prose-blockquote:border-l-primary prose-blockquote:bg-card/30 prose-blockquote:py-2 prose-blockquote:pr-4">
              <div className="font-serif text-lg leading-relaxed space-y-6">
                {renderContent(content)}
              </div>
            </article>
          )}

           {/* Fallback for error */}
           {!loading && !content && (
            <div className="text-center py-20 border border-dashed border-destructive/30 rounded-lg bg-destructive/5">
              <p className="font-mono-display text-destructive mb-2">ERROR RETRIEVING DOCUMENT</p>
              <p className="text-muted-foreground text-sm">Please try again later or contact support.</p>
            </div>
          )}

          <div className="mt-20 pt-10 border-t border-border flex flex-col md:flex-row items-center justify-between gap-6 text-muted-foreground">
            <div className="font-mono-display text-xs tracking-wider">
              END OF DOCUMENT • {paper.id}
            </div>
            <div className="flex gap-2">
              {paper.tags.map(tag => (
                <Badge key={tag} variant="outline" className="font-mono-display text-xs border-dashed border-muted-foreground/30 text-muted-foreground">
                  {tag}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}


export default function ResearchPage() {
  const router = useRouter()
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  
  // Reader State
  const [activePaper, setActivePaper] = useState<ResearchPaper | null>(null)
  const [paperContent, setPaperContent] = useState<string | null>(null)
  const [loadingContent, setLoadingContent] = useState(false)

  const allTags = Array.from(new Set(researchPapers.flatMap(p => p.tags)))

  const filteredPapers = researchPapers.filter(paper => {
    const matchesCategory = selectedCategory === 'all' || paper.category === selectedCategory
    const matchesSearch = !searchQuery ||
      paper.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      paper.authors.some(a => a.toLowerCase().includes(searchQuery.toLowerCase())) ||
      paper.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
    const matchesTags = selectedTags.length === 0 || selectedTags.every(tag => paper.tags.includes(tag))
    return matchesCategory && matchesSearch && matchesTags
  })

  // Handle opening the reader
  const handleReadOnline = async (paper: ResearchPaper) => {
    setActivePaper(paper)
    setLoadingContent(true)
    setPaperContent(null)

    // Check if we have content pre-loaded or need to fetch
    const slug = paper.docFile || paper.url.replace('/docs/', '')
    
    try {
      const res = await fetch(`/api/docs/${slug}`)
      if (res.ok) {
        const data = await res.json()
        setPaperContent(data.content)
      } else {
        console.error("Failed to fetch doc content")
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoadingContent(false)
    }
  }

  const toggleTag = (tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag)
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    )
  }

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Reader Overlay */}
      {activePaper && (
        <ReaderView 
          paper={activePaper} 
          content={paperContent} 
          loading={loadingContent} 
          onClose={() => {
            setActivePaper(null)
            setPaperContent(null)
          }} 
        />
      )}

      {/* Ambient archival glow */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/5 rounded-full blur-3xl"></div>
      </div>

      <Navigation />

      <main className="relative z-10 max-w-6xl mx-auto px-4 md:px-6 lg:px-8 pt-32 pb-24">
        {/* Header */}
        <div className="mb-12 animate-entry">
          <div className="archive-badge mb-6">
            <span>RESEARCH</span>
            <span className="w-1.5 h-1.5 bg-background rounded-full animate-pulse"></span>
            <span>ARCHIVE</span>
          </div>
          <h1 className="font-display text-5xl md:text-6xl font-light mb-4">
            Research<br />
            <span className="text-primary italic">Documentation</span>
          </h1>
          <p className="font-display text-xl text-muted-foreground max-w-2xl leading-relaxed">
            Research papers, technical specifications, and product documentation for the Personality Characterization Protocol
          </p>
        </div>

        {/* Stats Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 animate-entry animate-entry-2">
          <div className="archive-border bg-card/50 p-6 aged-paper hover-lift">
            <div className="font-display text-4xl md:text-5xl font-light text-primary">{researchPapers.length}</div>
            <div className="font-mono-display text-xs text-muted-foreground mt-2">TOTAL PAPERS</div>
          </div>
          <div className="archive-border bg-card/50 p-6 aged-paper hover-lift">
            <div className="font-display text-4xl md:text-5xl font-light text-primary">{allTags.length}</div>
            <div className="font-mono-display text-xs text-muted-foreground mt-2">RESEARCH TOPICS</div>
          </div>
          <div className="archive-border bg-card/50 p-6 aged-paper hover-lift">
            <div className="font-display text-4xl md:text-5xl font-light text-primary">
              {researchPapers.reduce((sum, p) => sum + (p.pages ?? 0), 0)}
            </div>
            <div className="font-mono-display text-xs text-muted-foreground mt-2">TOTAL PAGES</div>
          </div>
          <div className="archive-border bg-card/50 p-6 aged-paper hover-lift">
            <div className="font-display text-2xl md:text-3xl font-light text-primary">FEB 2026</div>
            <div className="font-mono-display text-xs text-muted-foreground mt-2">LATEST UPDATE</div>
          </div>
        </div>

        {/* Filters */}
        <div className="archive-border-thick bg-card/50 p-6 md:p-8 mb-8 aged-paper animate-entry animate-entry-3">
          {/* Search */}
          <div className="relative mb-6">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-primary/50" />
            <input
              type="text"
              placeholder="Search papers, authors, or topics..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-background/50 archive-border font-mono-display text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 placeholder:text-muted-foreground"
            />
          </div>

          {/* Categories */}
          <div className="flex flex-wrap gap-3 mb-6">
            {categories.map(cat => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 archive-border font-mono-display text-sm transition-all emboss ${
                  selectedCategory === cat.id
                    ? 'bg-primary text-background emboss-raised'
                    : 'bg-card/50 hover:bg-primary/10 hover:text-primary hover-lift'
                }`}
              >
                {cat.name} ({cat.count})
              </button>
            ))}
          </div>

          {/* Popular Tags */}
          <div className="pt-6 border-t border-primary/20">
            <div className="font-mono-display text-xs text-primary mb-3 tracking-wider">POPULAR TOPICS</div>
            <div className="flex flex-wrap gap-2">
              {allTags.slice(0, 12).map(tag => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`px-3 py-1 archive-border font-mono-display text-xs transition-all ${
                    selectedTags.includes(tag)
                      ? 'bg-accent text-background emboss-raised'
                      : 'bg-card/50 hover:bg-primary/10 hover:text-primary hover-lift'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
            {selectedTags.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedTags([])}
                className="mt-4 font-mono-display text-sm text-primary hover:text-accent transition-colors"
              >
                [ CLEAR FILTERS ]
              </button>
            )}
          </div>
        </div>

        {/* Papers Grid */}
        <div className="grid md:grid-cols-2 gap-6 animate-entry animate-entry-4">
          {filteredPapers.map(paper => (
            <div
              key={paper.id}
              className="specimen-card archive-border-thick bg-card/50 p-6 md:p-8 aged-paper hover-lift flex flex-col"
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <Badge className={`text-xs archive-border font-mono-display ${
                      paper.category === 'product'
                        ? 'bg-destructive/20 text-destructive border-destructive/50'
                        : 'bg-primary/10 text-primary border-primary/50'
                    }`}>
                      {paper.category}
                    </Badge>
                    <span className="font-mono-display text-xs text-muted-foreground">{paper.published}</span>
                  </div>
                  <h3 className="font-display text-xl md:text-2xl font-light leading-tight">
                    {paper.title}
                  </h3>
                  <p className="font-mono-display text-sm text-muted-foreground mt-2">
                    BY {paper.authors.join(', ').toUpperCase()}
                  </p>
                </div>
                {paper.pages && (
                  <div className="font-mono-display text-xs text-primary text-right">
                    {paper.pages} PAGES
                  </div>
                )}
              </div>

              {/* Abstract */}
              <p className="text-muted-foreground mb-6 line-clamp-3 leading-relaxed">
                {paper.abstract}
              </p>

              {/* Tags */}
              <div className="flex flex-wrap gap-2 mb-6">
                {paper.tags.map(tag => (
                  <Badge key={tag} variant="outline" className="archive-border font-mono-display text-xs border-primary/30 text-primary/70 text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-4 border-t border-primary/20">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 border border-primary/20 font-mono-display text-sm bg-transparent hover:bg-primary/10 transition-colors"
                  onClick={() => handleReadOnline(paper)}
                >
                  <FileText className="w-4 h-4 mr-2" />
                  READ ONLINE
                </Button>
                <Button
                  size="sm"
                  className="flex-1 bg-primary text-background hover:bg-accent archive-border-thick font-mono-display text-sm emboss-raised hover-lift"
                  onClick={() => window.open(paper.url, '_blank')}
                >
                  <Download className="w-4 h-4 mr-2" />
                  DOWNLOAD
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* No Results */}
        {filteredPapers.length === 0 && (
          <div className="archive-border-thick bg-card/50 p-12 md:p-16 text-center aged-paper">
            <Search className="w-16 h-16 mx-auto mb-6 text-primary/30" />
            <h3 className="font-display text-3xl font-light mb-4">No papers found</h3>
            <p className="font-mono-display text-sm text-muted-foreground mb-8 max-w-md mx-auto">
              Try adjusting your search or filters to find what you're looking for.
            </p>
            <Button
              type="button"
              onClick={() => {
                setSearchQuery('')
                setSelectedCategory('all')
                setSelectedTags([])
              }}
              className="bg-primary text-background hover:bg-accent archive-border-thick font-mono-display text-sm px-8 py-4 emboss-raised hover-lift"
            >
              <Filter className="w-4 h-4 mr-2" />
              CLEAR ALL FILTERS
            </Button>
          </div>
        )}

        {/* Footer */}
        <div className="section-divider my-16"></div>

        <div className="mt-16 pt-8 animate-entry animate-entry-5">
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <h3 className="font-display text-lg font-light mb-3">About PCP Research</h3>
              <p className="font-mono-display text-xs text-muted-foreground leading-relaxed">
                Research papers documenting technical foundations, product strategy, and development guidelines for the Personality Characterization Protocol. All papers are peer-reviewed and updated regularly.
              </p>
            </div>
            <div>
              <h3 className="font-display text-lg font-light mb-3">Contribute</h3>
              <p className="font-mono-display text-xs text-muted-foreground leading-relaxed">
                Have research or insights to share? Join our community to contribute papers, suggest improvements, or start discussions about protocol development.
              </p>
            </div>
            <div>
              <h3 className="font-display text-lg font-light mb-3">Citations</h3>
              <p className="font-mono-display text-xs text-muted-foreground leading-relaxed">
                When citing PCP Protocol research, please use appropriate format and link to specific paper. See GitHub for BibTeX citations.
              </p>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-primary/20 text-center">
            <p className="font-mono-display text-xs text-muted-foreground">
              PCP Protocol • Research & Documentation • Last updated February 2026
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}

