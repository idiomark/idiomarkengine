'use client'

import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import Link from 'next/link'
import { ArrowLeft, FileText, Download, ExternalLink, BookOpen } from 'lucide-react'

const papers = [
  {
    slug: 'privacy-preserving-contribution-proofs',
    title: 'Idiomark: Privacy-Preserving Contribution Proofs',
    description: 'Academic paper on ZK contribution credentials for portable reputation',
    category: 'Academic Research',
    date: 'February 2026',
    citations: '30+',
    readTime: '30 min',
    status: 'Draft',
    featured: true,
    link: '/docs/privacy-preserving-contribution-proofs'
  },
  {
    slug: 'zero-knowledge-personnel-verification-defense',
    title: 'Zero-Knowledge Personnel Verification for Defense',
    description: 'Technical white paper with 33 citations on defense personnel verification',
    category: 'Technical',
    date: 'January 2026',
    citations: '33',
    readTime: '20 min',
    status: 'Published',
    link: '/docs/zero-knowledge-personnel-verification-defense'
  },
  {
    slug: 'diu-cso-ephemeral-personnel-verification',
    title: 'DIU CSO: Ephemeral Personnel Verification',
    description: '5-page prototype funding submission for DIU CSO',
    category: 'Proposal',
    date: 'December 2025',
    citations: '12',
    readTime: '10 min',
    status: 'Submitted',
    link: '/docs/diu-cso-ephemeral-personnel-verification'
  },
  {
    slug: '15-slide-deck',
    title: 'Ephemeral Personnel Verification: 15-Slide Deck',
    description: 'Complete presentation with speaker notes',
    category: 'Presentation',
    date: 'December 2025',
    citations: '8',
    readTime: '15 min',
    status: 'Published',
    link: '/docs/15-slide-deck'
  },
  {
    slug: 'contractor-one-pager',
    title: 'Verify Without Holding: Contractor One-Pager',
    description: 'Single-page sales document for defense contractors',
    category: 'Sales',
    date: 'January 2026',
    citations: '5',
    readTime: '5 min',
    status: 'Published',
    link: '/docs/contractor-one-pager'
  },
  {
    slug: 'idiomark-fun',
    title: 'Idiomark Fun White Paper',
    description: 'Idiomark Fun product overview and vision',
    category: 'Product',
    date: 'January 2026',
    citations: '8',
    readTime: '15 min',
    status: 'Published',
    link: '/docs/idiomark-fun'
  }
]

const categoryColors: Record<string, string> = {
  'Academic Research': 'bg-purple-500/10 text-purple-500 border-purple-500/20',
  'Technical': 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  'Proposal': 'bg-orange-500/10 text-orange-500 border-orange-500/20',
  'Presentation': 'bg-green-500/10 text-green-500 border-green-500/20',
  'Sales': 'bg-pink-500/10 text-pink-500 border-pink-500/20',
  'Product': 'bg-cyan-500/10 text-cyan-500 border-cyan-500/20'
}

const statusColors: Record<string, string> = {
  'Draft': 'bg-yellow-500/10 text-yellow-500',
  'Published': 'bg-green-500/10 text-green-500',
  'Submitted': 'bg-blue-500/10 text-blue-500'
}

export default function PapersIndexPage() {
  const featuredPaper = papers.find(p => p.featured)
  const otherPapers = papers.filter(p => !p.featured)

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      {/* Header */}
      <section className="px-6 pt-24 pb-12 bg-card/50">
        <div className="max-w-6xl mx-auto">
          <Link
            href="/"
            className="inline-flex items-center text-muted-foreground hover:text-primary transition-colors mb-8"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Link>

          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-primary/10 rounded-lg">
              <BookOpen className="w-8 h-8 text-primary" />
            </div>
            <div>
              <h1 className="text-4xl font-bold">Research Papers</h1>
              <p className="text-muted-foreground">Academic research, technical briefs, and proposals</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 mt-8 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              <span>{papers.length} papers</span>
            </div>
            <div className="flex items-center gap-2">
              <span>•</span>
              <span>{papers.reduce((sum, p) => sum + parseInt(p.citations), 0)}+ total citations</span>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Paper */}
      {featuredPaper && (
        <section className="px-6 pb-12">
          <div className="max-w-6xl mx-auto">
            <div className="relative group">
              <div className="absolute -inset-4 bg-gradient-to-r from-primary/20 via-purple-500/20 to-primary/20 rounded-2xl blur-xl opacity-50 group-hover:opacity-75 transition-opacity" />
              <div className="relative bg-card border-2 border-primary/50 rounded-xl p-8 hover:border-primary transition-colors">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-3 mb-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium border ${categoryColors[featuredPaper.category]}`}>
                        {featuredPaper.category}
                      </span>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[featuredPaper.status]}`}>
                        {featuredPaper.status}
                      </span>
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary">
                        Featured
                      </span>
                    </div>
                    <h2 className="text-2xl font-bold mb-2">{featuredPaper.title}</h2>
                    <p className="text-muted-foreground mb-4">{featuredPaper.description}</p>
                    <div className="flex flex-wrap gap-6 text-sm text-muted-foreground">
                      <span>{featuredPaper.date}</span>
                      <span>•</span>
                      <span>{featuredPaper.citations} citations</span>
                      <span>•</span>
                      <span>{featuredPaper.readTime} read</span>
                    </div>
                  </div>
                  <Link
                    href={featuredPaper.link}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors"
                  >
                    Read Paper
                    <ExternalLink className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* All Papers */}
      <section className="px-6 pb-20">
        <div className="max-w-6xl mx-auto">
          <h3 className="text-xl font-bold mb-6">All Publications</h3>
          <div className="grid md:grid-cols-2 gap-6">
            {otherPapers.map((paper) => (
              <Link
                key={paper.slug}
                href={paper.link}
                className="group p-6 bg-card rounded-lg border border-border hover:border-primary/50 transition-all"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium border ${categoryColors[paper.category]}`}>
                      {paper.category}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[paper.status]}`}>
                      {paper.status}
                    </span>
                  </div>
                  <FileText className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
                <h4 className="text-lg font-semibold mb-2 group-hover:text-primary transition-colors">
                  {paper.title}
                </h4>
                <p className="text-sm text-muted-foreground mb-4">{paper.description}</p>
                <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                  <span>{paper.date}</span>
                  <span>•</span>
                  <span>{paper.citations} citations</span>
                  <span>•</span>
                  <span>{paper.readTime}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Download Section */}
      <section className="px-6 pb-20 bg-card/50">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-2xl font-bold mb-4">Download Papers</h2>
          <p className="text-muted-foreground mb-8">
            All papers are available in Markdown format. PDF export coming soon.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <a
              href="/docs/papers"
              className="inline-flex items-center gap-2 px-6 py-3 bg-card border border-border rounded-lg font-medium hover:bg-secondary transition-colors"
            >
              <Download className="w-4 h-4" />
              View All Files
            </a>
            <a
              href="https://github.com/idiomark/idiomarkengine/papers"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 bg-card border border-border rounded-lg font-medium hover:bg-secondary transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              GitHub Repository
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
