'use client'

import { useEffect, useState } from 'react'
import type { ReactElement } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { Calendar, Clock, User, ArrowLeft, ArrowRight, Share2, Link2, Twitter, Copy, Check } from 'lucide-react'
import { NewsArticle } from '@/lib/news-data'
import { shareOnTwitter, copyToClipboard } from '@/lib/share'

/**
 * Parse and render article content with proper markdown-like formatting
 */
function renderContent(content: string) {
  const lines = content.split('\n')
  const elements: ReactElement[] = []
  let currentList: string[] = []
  let inCodeBlock = false

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const trimmedLine = line.trim()

    // Handle code blocks
    if (trimmedLine.startsWith('```')) {
      inCodeBlock = !inCodeBlock
      continue
    }

    if (inCodeBlock) {
      // Collect code lines
      const lastIndex = elements.length - 1
      if (lastIndex >= 0 && elements[lastIndex]?.type === 'code') {
        // Append to existing code block
        const existingCode = (elements[lastIndex] as any).props?.children || ''
        elements[lastIndex] = (
          <pre key={i} className="bg-card/50 p-4 archive-border overflow-x-auto my-4">
            <code className="text-sm font-mono">{existingCode}{line}\n</code>
          </pre>
        )
      } else {
        elements.push(
          <pre key={i} className="bg-card/50 p-4 archive-border overflow-x-auto my-4">
            <code className="text-sm font-mono">{line}\n</code>
          </pre>
        )
      }
      currentList = []
      continue
    }

    // Handle headers
    if (trimmedLine.startsWith('**') && trimmedLine.endsWith('**')) {
      // Flush any pending list
      if (currentList.length > 0) {
        elements.push(
          <ul key={`list-${i}`} className="list-disc list-inside mb-6 space-y-2 ml-4">
            {currentList.map((item, idx) => (
              <li key={idx} className="text-base leading-relaxed">
                {item.replace('• ', '').replace(/\*\*/g, '')}
              </li>
            ))}
          </ul>
        )
        currentList = []
      }

      elements.push(
        <h3 key={i} className="font-display text-2xl font-light mt-8 mb-4 text-primary">
          {trimmedLine.replace(/\*\*/g, '')}
        </h3>
      )
      continue
    }

    // Handle list items
    if (trimmedLine.startsWith('• ')) {
      currentList.push(trimmedLine)
      continue
    }

    // Flush any pending list before processing paragraph
    if (currentList.length > 0) {
      elements.push(
        <ul key={`list-${i}`} className="list-disc list-inside mb-6 space-y-2 ml-4">
          {currentList.map((item, idx) => (
            <li key={idx} className="text-base leading-relaxed">
              {item.replace('• ', '').replace(/\*\*/g, '')}
            </li>
          ))}
        </ul>
      )
      currentList = []
    }

    // Handle tables
    if (trimmedLine.startsWith('|') && trimmedLine.endsWith('|')) {
      const cells = trimmedLine.slice(1, -1).split('|').map(c => c.trim())
      if (elements.length > 0 && elements[elements.length - 1]?.type === 'table') {
        // Add row to existing table (simplified)
        continue
      }
      elements.push(
        <div key={i} className="overflow-x-auto my-6 archive-border">
          <table className="min-w-full border-collapse">
            <tbody>
              <tr>
                {cells.map((cell, idx) => (
                  <td key={idx} className="border border-primary/20 px-4 py-2 text-sm">
                    {cell}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )
      continue
    }

    // Handle empty lines
    if (!trimmedLine) {
      currentList = []
      continue
    }

    // Regular paragraph
    elements.push(
      <p key={i} className="mb-4 text-base leading-relaxed">
        {trimmedLine.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\*(.*?)\*/g, '<em>$1</em>')}
      </p>
    )
    currentList = []
  }

  // Flush any remaining list
  if (currentList.length > 0) {
    elements.push(
      <ul key="final-list" className="list-disc list-inside mb-6 space-y-2 ml-4">
        {currentList.map((item, idx) => (
          <li key={idx} className="text-base leading-relaxed">
            {item.replace('• ', '').replace(/\*\*/g, '')}
          </li>
        ))}
      </ul>
    )
  }

  return elements
}

export default function ArticlePage() {
  const params = useParams()
  const router = useRouter()
  const [article, setArticle] = useState<NewsArticle | null>(null)
  const [prevArticle, setPrevArticle] = useState<NewsArticle | null>(null)
  const [nextArticle, setNextArticle] = useState<NewsArticle | null>(null)
  const [relatedArticles, setRelatedArticles] = useState<NewsArticle[]>([])
  const [copied, setCopied] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadArticle() {
      setLoading(true)
      try {
        const response = await fetch(`/api/news/${params.id}`)
        if (!response.ok) {
          router.push('/news')
          return
        }
        const data = await response.json()

        setArticle(data.article)
        setPrevArticle(data.navigation.prev ? { ...data.navigation.prev, category: '' as any, excerpt: '', tags: [], author: '', readTime: '', content: '' } : null)
        setNextArticle(data.navigation.next ? { ...data.navigation.next, category: '' as any, excerpt: '', tags: [], author: '', readTime: '', content: '' } : null)
        setRelatedArticles(data.related || [])
      } catch (error) {
        console.error('Failed to load article:', error)
        router.push('/news')
      } finally {
        setLoading(false)
      }
    }

    loadArticle()
  }, [params.id, router])

  useEffect(() => {
    if (copied) {
      const timeout = setTimeout(() => setCopied(false), 2000)
      return () => clearTimeout(timeout)
    }
  }, [copied])

  async function handleCopyLink() {
    const url = window.location.href
    const success = await copyToClipboard(url)
    if (success) {
      setCopied(true)
    }
  }

  function handleShare() {
    if (!article) return
    const url = window.location.href
    shareOnTwitter(url, article.title)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background relative overflow-hidden">
        {/* Ambient archival glow */}
        <div className="fixed inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/5 rounded-full blur-3xl"></div>
        </div>
        <Navigation />
        <main className="relative z-10 max-w-4xl mx-auto px-4 md:px-6 lg:px-8 pt-32 pb-24">
          <div className="animate-pulse">
            <div className="h-8 bg-secondary archive-border w-32 mb-6"></div>
            <div className="h-12 bg-secondary archive-border w-full mb-4"></div>
            <div className="h-4 bg-secondary archive-border w-2/3 mb-8"></div>
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-4 bg-secondary archive-border"></div>
              ))}
            </div>
          </div>
        </main>
      </div>
    )
  }

  if (!article) {
    return null
  }

  const categoryColors: Record<string, string> = {
    announcement: 'bg-accent/50 text-primary border-primary/30',
    feature: 'bg-primary/10 text-primary border-primary/30',
    update: 'bg-orange-500/10 text-orange-400 border-orange-500/30',
    community: 'bg-green-500/10 text-green-400 border-green-500/30',
    research: 'bg-purple-500/10 text-purple-400 border-purple-500/30'
  }

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Ambient archival glow */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/5 rounded-full blur-3xl"></div>
      </div>

      <Navigation />

      <main className="relative z-10 max-w-4xl mx-auto px-4 md:px-6 lg:px-8 pt-32 pb-24">
        {/* Back Button */}
        <button
          onClick={() => router.push('/news')}
          className="flex items-center gap-2 font-mono-display text-sm text-muted-foreground hover:text-primary transition-colors mb-8 group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to News
        </button>

        {/* Header */}
        <header className="mb-12 animate-entry">
          <div className="flex items-center gap-3 mb-6">
            <Badge className={`${categoryColors[article.category]} archive-border font-mono-display text-xs`}>
              {article.category}
            </Badge>
            <span className="font-mono-display text-xs text-muted-foreground flex items-center gap-2">
              <Calendar className="w-3 h-3" />
              {article.publishedAt}
            </span>
            <span className="font-mono-display text-xs text-muted-foreground flex items-center gap-2">
              <Clock className="w-3 h-3" />
              {article.readTime}
            </span>
          </div>

          <h1 className="font-display text-4xl md:text-5xl font-light mb-6 leading-tight">
            {article.title}
          </h1>

          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-2 font-mono-display text-sm text-muted-foreground">
              <User className="w-4 h-4" />
              {article.author}
            </div>

            <div className="flex items-center gap-2">
              <Button
                onClick={handleShare}
                size="sm"
                className="archive-border font-mono-display text-xs hover-lift"
              >
                <Twitter className="w-4 h-4 mr-2" />
                Share
              </Button>
              <Button
                onClick={handleCopyLink}
                size="sm"
                variant="outline"
                className="archive-border font-mono-display text-xs hover-lift relative"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 mr-2 text-accent" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Link2 className="w-4 h-4 mr-2" />
                    Copy Link
                  </>
                )}
              </Button>
            </div>
          </div>
        </header>

        {/* Article Content */}
        <article className="animate-entry animate-entry-2 mb-16">
          <div className="archive-border-thick bg-card p-8 md:p-12 aged-paper">
            {/* Excerpt */}
            <p className="font-display text-xl text-primary/70 leading-relaxed mb-8 border-l-4 border-primary pl-6">
              {article.excerpt}
            </p>

            {/* Content */}
            <div className="prose prose-lg max-w-none font-display">
              {renderContent(article.content)}
            </div>
          </div>
        </article>

        {/* Tags */}
        <div className="animate-entry animate-entry-3 mb-12">
          <h3 className="font-mono-display text-sm uppercase text-primary mb-4 tracking-wider">Tags</h3>
          <div className="flex flex-wrap gap-2">
            {article.tags.map(tag => (
              <button
                key={tag}
                onClick={() => router.push(`/news?search=${encodeURIComponent(tag)}`)}
                className="px-3 py-1.5 archive-border font-mono-display text-xs bg-card/50 hover:bg-primary/10 hover:text-primary hover-lift transition-all"
              >
                #{tag}
              </button>
            ))}
          </div>
        </div>

        {/* Navigation */}
        <div className="animate-entry animate-entry-4 mb-16">
          <div className="grid md:grid-cols-2 gap-6">
            {prevArticle && (
              <button
                onClick={() => router.push(`/news/${prevArticle.id}`)}
                className="archive-border bg-card/50 p-6 text-left hover-lift transition-all group"
              >
                <div className="flex items-center gap-2 mb-2 font-mono-display text-xs text-muted-foreground">
                  <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                  Previous
                </div>
                <div className="font-display font-light text-sm line-clamp-2">{prevArticle.title}</div>
              </button>
            )}
            {nextArticle && (
              <button
                onClick={() => router.push(`/news/${nextArticle.id}`)}
                className="archive-border bg-card/50 p-6 text-right hover-lift transition-all group md:col-start-2"
              >
                <div className="flex items-center justify-end gap-2 mb-2 font-mono-display text-xs text-muted-foreground">
                  Next
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
                <div className="font-display font-light text-sm line-clamp-2">{nextArticle.title}</div>
              </button>
            )}
          </div>
        </div>

        {/* Related Articles */}
        {relatedArticles.length > 0 && (
          <div className="animate-entry animate-entry-5">
            <h2 className="font-display text-2xl font-light mb-6">Related Articles</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {relatedArticles.map(related => (
                <button
                  key={related.id}
                  onClick={() => router.push(`/news/${related.id}`)}
                  className="archive-border bg-card/50 p-6 text-left hover-lift transition-all"
                >
                  <Badge className="bg-secondary/50 archive-border font-mono-display text-xs mb-3">
                    {related.category}
                  </Badge>
                  <h3 className="font-display font-light text-sm mb-2">{related.title}</h3>
                  <p className="font-display text-xs text-muted-foreground line-clamp-2">{related.excerpt}</p>
                  <span className="font-mono-display text-xs text-muted-foreground mt-3">{related.publishedAt}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}
