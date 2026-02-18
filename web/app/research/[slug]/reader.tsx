'use client'

import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Copy,
  Check,
  Share2,
  Bookmark,
  Menu,
  X
} from 'lucide-react'
import Link from 'next/link'

interface PaperSection {
  id: string
  title: string
  content: string
}

interface Paper {
  title: string
  subtitle: string
  date: string
  authors: string[]
  abstract: string
  sections: PaperSection[]
}

export function ResearchReader({ paper }: { paper: Paper }) {
  const [mounted, setMounted] = useState(false)
  const [activeSection, setActiveSection] = useState(paper.sections[0]?.id || '')
  const [progress, setProgress] = useState(0)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const timer = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(timer)
  }, [])

  // Track scroll progress and active section
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY
      const docHeight = document.documentElement.scrollHeight - window.innerHeight
      setProgress(Math.min((scrollTop / docHeight) * 100, 100))

      // Find active section
      for (const section of paper.sections) {
        const el = document.getElementById(section.id)
        if (el) {
          const rect = el.getBoundingClientRect()
          if (rect.top <= 150 && rect.bottom >= 150) {
            setActiveSection(section.id)
            break
          }
        }
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [paper.sections])

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      setSidebarOpen(false)
    }
  }

  const handleShare = async () => {
    await navigator.clipboard.writeText(window.location.href)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="research-reader min-h-screen bg-[#FAFAFA] text-[#1a1a1a]">
      <Navigation />

      {/* Progress bar */}
      <div className="fixed top-0 left-0 right-0 h-[2px] bg-gray-200 z-50">
        <div
          className="h-full bg-[#8B7355] transition-all duration-150"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Mobile sidebar toggle */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="fixed top-20 left-4 z-50 lg:hidden p-2 bg-white border border-gray-200 shadow-sm"
      >
        {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Sidebar / Table of Contents */}
      <aside
        className={cn(
          "fixed top-16 left-0 bottom-0 w-72 bg-white border-r border-gray-200 overflow-y-auto z-40 transition-transform duration-300",
          "lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="p-6 pt-8">
          {/* Back link */}
          <Link
            href="/research"
            className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-gray-500 hover:text-[#8B7355] transition-colors mb-8"
          >
            <ArrowLeft className="w-3 h-3" />
            All Research
          </Link>

          {/* Paper info */}
          <div className="mb-8">
            <h2 className="font-serif text-lg font-medium leading-tight mb-2">{paper.title}</h2>
            <p className="text-xs text-gray-500 font-mono">{paper.date}</p>
          </div>

          {/* Table of contents */}
          <nav>
            <h3 className="text-[10px] font-mono uppercase tracking-[0.2em] text-gray-400 mb-4">
              Contents
            </h3>
            <ul className="space-y-1">
              {paper.sections.map((section, index) => (
                <li key={section.id}>
                  <button
                    onClick={() => scrollToSection(section.id)}
                    className={cn(
                      "w-full text-left py-2 px-3 text-sm transition-all duration-200",
                      activeSection === section.id
                        ? "text-[#8B7355] bg-[#8B7355]/5 -ml-1 pl-4 border-l-2 border-[#8B7355]"
                        : "text-gray-600 hover:text-[#8B7355] hover:bg-gray-50"
                    )}
                  >
                    <span className="font-mono text-[10px] text-gray-400 mr-2">{String(index + 1).padStart(2, '0')}</span>
                    {section.title}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/20 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <main className="lg:ml-72">
        <article
          className={cn(
            "max-w-3xl mx-auto px-6 py-16 transition-opacity duration-700",
            mounted ? "opacity-100" : "opacity-0"
          )}
        >
          {/* Header */}
          <header className="mb-12 pb-12 border-b border-gray-200">
            <div className="flex items-center gap-3 text-xs font-mono uppercase tracking-wider text-gray-500 mb-6">
              <span>Research</span>
              <ChevronRight className="w-3 h-3" />
              <span className="text-[#8B7355]">{paper.date}</span>
            </div>

            <h1 className="font-serif text-4xl md:text-5xl font-medium leading-tight mb-4">
              {paper.title}
            </h1>

            <p className="font-serif text-xl text-gray-600 mb-6">
              {paper.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs uppercase tracking-wider text-gray-400">Authors</span>
                <span>{paper.authors.join(', ')}</span>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-3 mt-8">
              <button
                onClick={handleShare}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-mono uppercase tracking-wider border border-gray-300 hover:border-[#8B7355] hover:text-[#8B7355] transition-colors"
              >
                {copied ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
                {copied ? 'Copied' : 'Share'}
              </button>
              <button className="inline-flex items-center gap-2 px-4 py-2 text-xs font-mono uppercase tracking-wider border border-gray-300 hover:border-[#8B7355] hover:text-[#8B7355] transition-colors">
                <Bookmark className="w-4 h-4" />
                Save
              </button>
            </div>
          </header>

          {/* Abstract */}
          <section className="mb-12 p-6 bg-[#8B7355]/5 border-l-2 border-[#8B7355]">
            <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-[#8B7355] mb-3">
              Abstract
            </h2>
            <p className="font-serif text-lg leading-relaxed text-gray-700">
              {paper.abstract}
            </p>
          </section>

          {/* Sections */}
          <div className="prose prose-lg max-w-none">
            {paper.sections.map((section, index) => (
              <section
                key={section.id}
                id={section.id}
                className="mb-16 scroll-mt-24"
              >
                <div className="flex items-baseline gap-4 mb-6">
                  <span className="font-mono text-sm text-[#8B7355]/60 tabular-nums">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <h2 className="font-serif text-2xl font-medium">
                    {section.title}
                  </h2>
                </div>
                <div
                  className="font-serif text-lg leading-relaxed text-gray-700 space-y-4"
                  dangerouslySetInnerHTML={{ __html: section.content }}
                />
              </section>
            ))}
          </div>

          {/* Footer navigation */}
          <footer className="mt-16 pt-8 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <Link
                href="/research"
                className="inline-flex items-center gap-2 text-sm font-mono text-gray-500 hover:text-[#8B7355] transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Research
              </Link>
              <Link
                href="/gold-paper"
                className="inline-flex items-center gap-2 text-sm font-mono text-gray-500 hover:text-[#8B7355] transition-colors"
              >
                Gold Paper
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </footer>
        </article>
      </main>

      <Footer />

      <style jsx global>{`
        .research-reader {
          font-feature-settings: 'kern' 1, 'liga' 1;
        }

        .research-reader .prose h4 {
          font-family: 'Cormorant Garamond', Georgia, serif;
          font-size: 1.25rem;
          font-weight: 600;
          margin-top: 2rem;
          margin-bottom: 0.75rem;
          color: #1a1a1a;
        }

        .research-reader .prose p {
          margin-bottom: 1.25rem;
        }

        .research-reader .prose ul,
        .research-reader .prose ol {
          margin-left: 1.5rem;
          margin-bottom: 1.25rem;
        }

        .research-reader .prose li {
          margin-bottom: 0.5rem;
        }

        .research-reader .prose li::marker {
          color: #8B7355;
        }

        .research-reader .prose code {
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.875em;
          background: #f3f3f3;
          padding: 0.125em 0.375em;
          border-radius: 2px;
        }

        .research-reader .prose table {
          width: 100%;
          border-collapse: collapse;
          margin: 1.5rem 0;
          font-size: 0.875rem;
        }

        .research-reader .prose th {
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.6875rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          text-align: left;
          padding: 0.75rem;
          border-bottom: 2px solid #e5e5e5;
          color: #666;
          font-weight: 500;
        }

        .research-reader .prose td {
          padding: 0.75rem;
          border-bottom: 1px solid #eee;
          vertical-align: top;
        }

        .research-reader .prose tr:hover td {
          background: #fafafa;
        }

        .research-reader .conclusion-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.5rem;
          margin: 1.5rem 0;
        }

        .research-reader .conclusion-item {
          padding: 1.5rem;
          background: #f8f8f8;
          border-left: 2px solid #8B7355;
        }

        .research-reader .conclusion-item h5 {
          font-family: 'Cormorant Garamond', Georgia, serif;
          font-size: 1.125rem;
          font-weight: 600;
          margin-bottom: 0.25rem;
        }

        .research-reader .conclusion-item p {
          font-size: 0.875rem;
          color: #888;
          margin-bottom: 0.75rem;
        }

        .research-reader .conclusion-item ul {
          margin-left: 1rem;
          font-size: 0.9375rem;
        }

        @media (max-width: 640px) {
          .research-reader .conclusion-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  )
}
