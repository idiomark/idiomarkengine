import { notFound } from 'next/navigation'
import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import Link from 'next/link'
import { ArrowLeft, List } from 'lucide-react'

const papers: Record<string, { title: string; file: string; description: string }> = {
  'zero-knowledge-personnel-verification-defense': {
    title: 'Zero-Knowledge Personnel Verification for Defense',
    file: 'Zero-Knowledge-Personnel-Verification-Defense.md',
    description: 'Technical white paper with 33 citations'
  },
  'diu-cso-ephemeral-personnel-verification': {
    title: 'DIU CSO: Ephemeral Personnel Verification',
    file: 'DIU-CSO-Ephemeral-Personnel-Verification.md',
    description: '5-page prototype funding submission'
  },
  '15-slide-deck': {
    title: 'Ephemeral Personnel Verification: 15-Slide Deck',
    file: '15-Slide-Deck-Ephemeral-Personnel-Verification.md',
    description: 'Complete presentation with speaker notes'
  },
  'contractor-one-pager': {
    title: 'Verify Without Holding: Contractor One-Pager',
    file: 'Contractor-One-Pager-Verify-Without-Holding.md',
    description: 'Single-page sales document'
  },
  'idiomark-fun': {
    title: 'Idiomark Fun White Paper',
    file: 'Idiomark-Fun-V0-WhitePaper.md',
    description: 'Idiomark Fun product overview'
  },
  'privacy-preserving-contribution-proofs': {
    title: 'Idiomark: Privacy-Preserving Contribution Proofs',
    file: 'Privacy-Preserving-Contribution-Proofs.md',
    description: 'Academic paper on ZK contribution credentials for portable reputation'
  }
}

export async function generateStaticParams() {
  return Object.keys(papers).map((slug) => ({ slug }))
}

async function getPaperContent(slug: string) {
  const paper = papers[slug]
  if (!paper) return null

  try {
    const fs = require('fs')
    const path = require('path')
    const filePath = path.join(process.cwd(), 'public', 'docs', 'papers', paper.file)
    const content = fs.readFileSync(filePath, 'utf-8')
    return { paper, content }
  } catch (e) {
    console.error('Error reading paper:', e)
    return { paper, content: null }
  }
}

// Extract table of contents from markdown
function extractTableOfContents(content: string) {
  const headings: { id: string; title: string; level: number }[] = []

  const lines = content.split('\n')
  for (const line of lines) {
    const match = line.match(/^(#{1,3})\s+(.+)$/)
    if (match) {
      const level = match[1].length
      const title = match[2].trim()
      const id = title.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-')
      headings.push({ id, title, level })
    }
  }

  return headings
}

// Markdown to HTML with better formatting
function markdownToHtml(content: string) {
  return content
    .replace(/^### (.*$)/gim, (match, title) => {
      const id = title.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-')
      return `<h3 id="${id}" class="text-xl font-semibold mt-8 mb-4 scroll-mt-20">${title}</h3>`
    })
    .replace(/^## (.*$)/gim, (match, title) => {
      const id = title.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-')
      return `<h2 id="${id}" class="text-2xl font-bold mt-10 mb-6 scroll-mt-20">${title}</h2>`
    })
    .replace(/^# (.*$)/gim, '<h1 class="text-4xl font-bold mt-8 mb-6">$1</h1>')
    .replace(/\*\*(.*?)\*\*/gim, '<strong class="font-semibold">$1</strong>')
    .replace(/\*([^*]+)\*/gim, '<em class="italic">$1</em>')
    .replace(/```(\w+)?\n([\s\S]*?)```/gim, '<pre class="bg-muted p-4 rounded-lg overflow-x-auto my-6 text-sm"><code>$2</code></pre>')
    .replace(/`([^`]+)`/gim, '<code class="bg-muted px-2 py-1 rounded text-sm font-mono">$1</code>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/gim, '<a href="$2" class="text-primary hover:underline" target="_blank" rel="noopener noreferrer">$1</a>')
    .replace(/^\- (.*$)/gim, '<li class="ml-6 list-disc my-2">$1</li>')
    .replace(/^> (.*$)/gim, '<blockquote class="border-l-4 border-primary pl-4 italic my-4">$1</blockquote>')
    .replace(/^---$/gim, '<hr class="my-8 border-border" />')
    .replace(/\n\n/g, '</p><p class="my-4">')
}

// Next.js 15+ requires async props for params
export default async function DocPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const result = await getPaperContent(slug)

  if (!result || !result.paper) {
    notFound()
  }

  const { paper, content } = result

  if (!content) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="px-6 py-20 text-center max-w-2xl mx-auto">
          <h1 className="text-2xl font-bold mb-4">Document Not Found</h1>
          <p className="text-muted-foreground mb-8">The requested document could not be loaded.</p>
          <Link
            href="/papers"
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Papers
          </Link>
        </div>
        <Footer />
      </div>
    )
  }

  const toc = extractTableOfContents(content)
  const htmlContent = markdownToHtml(content)

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      {/* Header */}
      <div className="px-6 pt-6 bg-card/50 border-b border-border">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-6">
            <Link
              href="/papers"
              className="inline-flex items-center text-muted-foreground hover:text-primary transition-colors"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Papers
            </Link>
            <span className="text-muted-foreground">/</span>
            <span className="text-sm text-muted-foreground max-w-md truncate">{paper.title}</span>
          </div>
          <div className="flex items-center gap-4">
            <a
              href={`/docs/papers/${paper.file}`}
              download
              className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
            >
              <List className="w-4 h-4" />
              Download MD
            </a>
          </div>
        </div>
      </div>

      <div className="flex">
        {/* Table of Contents Sidebar */}
        {toc.length > 0 && (
          <aside className="hidden lg:block w-64 border-r border-border min-h-screen sticky top-16 self-start">
            <div className="p-6">
              <h3 className="text-sm font-semibold text-muted-foreground mb-4">Contents</h3>
              <nav className="space-y-2">
                {toc.map((heading) => (
                  <a
                    key={heading.id}
                    href={`#${heading.id}`}
                    className={`block text-sm hover:text-primary transition-colors py-1 ${
                      heading.level === 1 ? 'font-semibold' :
                      heading.level === 2 ? 'ml-2' : 'ml-4 text-muted-foreground'
                    }`}
                  >
                    {heading.title}
                  </a>
                ))}
              </nav>
            </div>
          </aside>
        )}

        {/* Main Content */}
        <article className="flex-1 px-6 py-12 min-w-0">
          <div className="max-w-4xl mx-auto">
            {/* Paper Header */}
            <div className="mb-12 pb-8 border-b border-border">
              <h1 className="text-3xl font-bold mb-4">{paper.title}</h1>
              <p className="text-lg text-muted-foreground">{paper.description}</p>
              <div className="flex flex-wrap gap-4 mt-6 text-sm text-muted-foreground">
                <span>Academic Research</span>
                <span>•</span>
                <span>30+ Citations</span>
                <span>•</span>
                <span>~8,000 words</span>
                <span>•</span>
                <span>February 2026</span>
              </div>
            </div>

            {/* Content */}
            <div className="prose prose-lg max-w-none">
              <div dangerouslySetInnerHTML={{ __html: `<p class="my-4">${htmlContent}</p>` }} />
            </div>

            {/* Footer Actions */}
            <div className="mt-16 pt-8 border-t border-border">
              <div className="flex flex-wrap justify-between items-center gap-4">
                <Link
                  href="/papers"
                  className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to all papers
                </Link>
                <div className="flex gap-4">
                  <a
                    href={`/docs/papers/${paper.file}`}
                    download
                    className="inline-flex items-center gap-2 px-4 py-2 bg-card border border-border rounded-lg hover:bg-secondary transition-colors text-sm"
                  >
                    <List className="w-4 h-4" />
                    Download Markdown
                  </a>
                </div>
              </div>
            </div>
          </div>
        </article>
      </div>

      <Footer />
    </div>
  )
}
