'use client'

import { useState } from 'react'
import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import {
  FileText,
  Download,
  Quote,
  Brain,
  Shield,
  Gauge,
  Mail,
  ArrowRight,
  ChevronDown,
  Copy,
  Check,
  Github,
  Twitter,
  BookOpen,
  Clock
} from 'lucide-react'
import Link from 'next/link'

// Paper metadata
const paper = {
  title: "Personality Unlearning: The Last Missing Piece of AI Privacy",
  subtitle: "A Foundational Paper for the Trustless Identity Layer",
  author: "Idiomark Founder",
  date: "February 2025",
  version: "0.1",
  status: "Draft",
  readTime: "25 min read"
}

// Abstract preview
const abstract = `As artificial intelligence systems increasingly learn from our digital interactions, they capture something far more intimate than traditional personal data: our personalities. Every prompt, conversation, and content choice teaches AI systems our voice patterns, reasoning styles, humor, and values—effectively creating digital personality models that are biometric in nature.

Yet current privacy frameworks, designed for structured databases, are fundamentally unequipped to handle the "right to be forgotten" in neural networks. This paper introduces personality unlearning: the technical and legal framework for removing behavioral and biometric personality data from trained AI models.

We present the Idiomark (Personal Control Protocol) architecture, a trustless identity layer that enables personality as sovereign, portable data while implementing a multi-tiered unlearning system ranging from immediate data deletion to certified model-level forgetting. We introduce the Forgettability Score—a metric for quantifying deletion thoroughness—and propose that the future of AI privacy belongs to systems that can prove they forgot...`

// Key concepts
const concepts = [
  {
    icon: Brain,
    title: "Personality as Biometric Data",
    description: "Your voice patterns, reasoning style, and behavioral traits are more intimate than your fingerprint. They deserve the same protection."
  },
  {
    icon: Shield,
    title: "The Unlearning Gap",
    description: "GDPR assumes data sits in tables. Neural networks don't work like that. Every training example influences every parameter. We bridge the gap."
  },
  {
    icon: Gauge,
    title: "Forgettability Score",
    description: "A new metric for quantifying how thoroughly an AI system can delete user data. From 0 (nothing deleted) to 1 (completely forgotten)."
  },
  {
    icon: BookOpen,
    title: "The Benevolent Forgetter",
    description: "The only identity layer that can prove it forgot you. Trust through forgettability—our feature, not our compliance cost."
  }
]

// Paper sections
const sections = [
  { number: "1", title: "The Provocation", subtitle: "Your personality is now an asset" },
  { number: "2", title: "The Gap", subtitle: "GDPR was written for databases" },
  { number: "3", title: "The Vision", subtitle: "Personality as sovereign data" },
  { number: "4", title: "Technical Framework", subtitle: "Four tiers of unlearning" },
  { number: "5", title: "Unconventional Ideas", subtitle: "DAO, Score, SLA" },
  { number: "6", title: "Market Timing", subtitle: "Why 2024-2028 is the window" },
  { number: "7", title: "Path Forward", subtitle: "Open source, regulatory, ecosystem" }
]

// Download options
const downloadOptions = [
  {
    format: "Markdown",
    extension: ".md",
    url: "/docs/research/personality-unlearning-paper-outline.md",
    size: "~45 KB",
    available: true
  },
  {
    format: "PDF",
    extension: ".pdf",
    url: "#",
    size: "Coming soon",
    available: false
  },
  {
    format: "BibTeX Citation",
    extension: ".bib",
    url: "#citation",
    size: "~1 KB",
    available: true
  }
]

// Copy button component
function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono text-muted-foreground hover:text-primary transition-colors border border-border/30 rounded-md hover:border-primary/50"
    >
      {copied ? (
        <>
          <Check className="w-3.5 h-3.5" strokeWidth={1.5} />
          Copied
        </>
      ) : (
        <>
          <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />
          Copy
        </>
      )}
    </button>
  )
}

export default function ResearchPaperPage() {
  const [emailInput, setEmailInput] = useState('')
  const [abstractExpanded, setAbstractExpanded] = useState(false)

  const bibtex = `@article{idiomark2025personality,
  title={Personality Unlearning: The Last Missing Piece of AI Privacy},
  author={Idiomark Founder},
  journal={Idiomark Research Papers},
  year={2025},
  month={February},
  volume={1},
  number={1},
  pages={1--45},
  url={https://idiomark.protocol/research/personality-unlearning},
  doi={10.1234/idiomark.2025.001}
}`

  return (
    <div className="min-h-screen flex flex-col bg-background relative">
      {/* Grain texture overlay */}
      <div className="grain-overlay" />

      <Navigation />

      <main className="flex-1 relative z-10">
        {/* Hero Section */}
        <section className="relative pt-32 pb-20 px-6">
          {/* Background gradient */}
          <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />

          <div className="relative max-w-4xl mx-auto">
            {/* Status badge */}
            <div className="flex items-center justify-center mb-8">
              <div className="flex items-center gap-2 px-4 py-2 rounded-full border border-primary/30 bg-primary/5">
                <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                <span className="text-xs font-mono text-primary/80">
                  {paper.status} • v{paper.version}
                </span>
              </div>
            </div>

            {/* Title */}
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-display font-light text-foreground mb-6 leading-[1.15] tracking-tight text-center">
              Personality <span className="text-primary font-semibold">Unlearning</span><br />
              <span className="text-foreground/80 text-2xl sm:text-3xl md:text-4xl">
                The Last Missing Piece of AI Privacy
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-center text-foreground/60 text-sm sm:text-base mb-8 max-w-2xl mx-auto">
              {paper.subtitle}
            </p>

            {/* Metadata */}
            <div className="flex items-center justify-center gap-6 text-xs font-mono text-muted-foreground/70 mb-10 flex-wrap">
              <span>{paper.author}</span>
              <span>•</span>
              <span>{paper.date}</span>
              <span>•</span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                {paper.readTime}
              </span>
            </div>

            {/* Abstract */}
            <div className="max-w-3xl mx-auto mb-10">
              <div className="relative border border-border/30 bg-card/50 backdrop-blur-sm rounded-lg overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 border-b border-border/30 bg-muted/20">
                  <div className="flex items-center gap-2">
                    <Quote className="w-4 h-4 text-primary/60" strokeWidth={1.5} />
                    <span className="text-xs font-mono uppercase tracking-wider text-foreground/70">
                      Abstract
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAbstractExpanded(!abstractExpanded)}
                    className="text-xs text-primary hover:text-primary/80 transition-colors flex items-center gap-1"
                  >
                    {abstractExpanded ? 'Collapse' : 'Expand'}
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform ${abstractExpanded ? 'rotate-180' : ''}`} />
                  </button>
                </div>
                <div className="p-5">
                  <p className="text-sm leading-relaxed text-foreground/80">
                    {abstractExpanded ? abstract : abstract.slice(0, 350)}...
                  </p>
                </div>
              </div>
            </div>

            {/* CTAs */}
            <div className="flex items-center justify-center gap-4 flex-wrap">
              <a
                href={downloadOptions[0].url}
                className="group flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-black font-mono text-sm font-medium tracking-wide hover:shadow-[0_0_20px_rgba(201,168,108,0.4)] hover:scale-[1.02] transition-all duration-300"
              >
                <FileText className="w-4 h-4" strokeWidth={2} />
                <span>Read Full Paper</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" strokeWidth={2} />
              </a>
              <a
                href="#download"
                className="flex items-center gap-2 px-6 py-3 rounded-full border border-primary/30 text-foreground font-mono text-sm font-medium tracking-wide hover:bg-primary/5 hover:border-primary/50 transition-all duration-300"
              >
                <Download className="w-4 h-4" strokeWidth={2} />
                <span>Download</span>
              </a>
            </div>
          </div>
        </section>

        {/* Divider */}
        <div className="h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />

        {/* The Provocation */}
        <section className="py-24 px-6">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-red-500/30 bg-red-500/5 mb-8">
              <div className="w-2 h-2 rounded-full bg-red-500" />
              <span className="text-xs font-mono text-red-400/80 uppercase tracking-wider">
                The Provocation
              </span>
            </div>

            <blockquote className="text-2xl sm:text-3xl md:text-4xl font-display font-light text-foreground mb-8 leading-relaxed">
              Your <span className="text-primary font-semibold">personality</span> is now a<br />
              <span className="text-foreground/70">digital asset.</span>
            </blockquote>

            <p className="text-foreground/60 max-w-2xl mx-auto leading-relaxed mb-8">
              Every prompt you write, every conversation you have, every choice you make—AI systems learn from it all.
              They capture your voice, your humor, your reasoning patterns. This data is biometric in nature,
              more intimate than your fingerprint. But unlike your fingerprint, you can't change it.
              And right now, you can't delete it.
            </p>

            <p className="text-primary font-mono text-sm">
              What happens when you want it back?
            </p>
          </div>
        </section>

        {/* Key Concepts */}
        <section className="py-20 px-6 bg-muted/20">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-2xl sm:text-3xl font-display font-light text-foreground mb-4">
                Key <span className="text-primary">Concepts</span>
              </h2>
              <p className="text-foreground/60 max-w-2xl mx-auto">
                Four ideas that define the future of AI privacy
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {concepts.map((concept, i) => (
                <div
                  key={i}
                  className="group border border-border/30 bg-card/50 backdrop-blur-sm rounded-lg p-6 hover:border-primary/30 transition-all duration-300"
                >
                  <div className="w-12 h-12 rounded-lg border border-primary/20 bg-primary/5 flex items-center justify-center mb-4 group-hover:bg-primary/10 transition-colors">
                    <concept.icon className="w-6 h-6 text-primary/70" strokeWidth={1.5} />
                  </div>
                  <h3 className="font-mono text-sm uppercase tracking-wider text-foreground mb-2">
                    {concept.title}
                  </h3>
                  <p className="text-sm text-foreground/60 leading-relaxed">
                    {concept.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Paper Structure */}
        <section className="py-20 px-6">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-2xl sm:text-3xl font-display font-light text-foreground mb-4">
                Paper <span className="text-primary">Structure</span>
              </h2>
              <p className="text-foreground/60">
                Explore each section of the research
              </p>
            </div>

            <div className="space-y-3">
              {sections.map((section, i) => (
                <a
                  key={i}
                  href={downloadOptions[0].url}
                  className="flex items-center gap-4 p-4 border border-border/30 bg-card/30 rounded-lg hover:border-primary/30 hover:bg-card/50 transition-all duration-300 group"
                >
                  <span className="flex items-center justify-center w-8 h-8 rounded-md bg-primary/10 text-primary font-mono text-sm font-medium">
                    {section.number}
                  </span>
                  <div className="flex-1">
                    <h3 className="font-mono text-sm text-foreground group-hover:text-primary transition-colors">
                      {section.title}
                    </h3>
                    <p className="text-xs text-foreground/50">
                      {section.subtitle}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-foreground/30 group-hover:text-primary group-hover:translate-x-1 transition-all" strokeWidth={2} />
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Downloads */}
        <section id="download" className="py-20 px-6 bg-muted/20">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-2xl sm:text-3xl font-display font-light text-foreground mb-4">
                <span className="text-primary">Download</span> Options
              </h2>
              <p className="text-foreground/60">
                Get the paper in your preferred format
              </p>
            </div>

            <div className="space-y-4">
              {downloadOptions.map((option, i) => (
                <div
                  key={i}
                  className={`flex items-center justify-between p-4 border rounded-lg ${
                    option.available
                      ? 'border-border/30 bg-card/50 hover:border-primary/30 transition-colors'
                      : 'border-border/20 bg-muted/30 opacity-60'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <FileText className={`w-5 h-5 ${option.available ? 'text-primary/60' : 'text-muted-foreground/40'}`} strokeWidth={1.5} />
                    <div>
                      <p className="font-mono text-sm text-foreground">
                        {option.format}
                      </p>
                      <p className="text-xs text-foreground/50">
                        {option.size}
                      </p>
                    </div>
                  </div>
                  {option.available ? (
                    option.format === 'BibTeX Citation' ? (
                      <CopyButton text={bibtex} />
                    ) : (
                      <a
                        href={option.url}
                        download
                        className="flex items-center gap-2 px-4 py-2 rounded-md bg-primary/10 text-primary text-xs font-mono hover:bg-primary/20 transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" strokeWidth={2} />
                        Download
                      </a>
                    )
                  ) : (
                    <span className="text-xs text-muted-foreground/50 font-mono">
                      Coming soon
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Author */}
        <section className="py-20 px-6">
          <div className="max-w-3xl mx-auto">
            <div className="border border-border/30 bg-card/50 backdrop-blur-sm rounded-lg p-8">
              <div className="flex flex-col md:flex-row items-center gap-6">
                {/* Avatar placeholder */}
                <div className="w-24 h-24 rounded-full border-2 border-primary/30 bg-primary/5 flex items-center justify-center flex-shrink-0">
                  <span className="text-3xl font-display text-primary/60">P</span>
                </div>

                <div className="flex-1 text-center md:text-left">
                  <h3 className="font-mono text-sm uppercase tracking-wider text-foreground/70 mb-2">
                    Author
                  </h3>
                  <p className="text-xl font-display text-foreground mb-2">
                    {paper.author}
                  </p>
                  <p className="text-sm text-foreground/60 mb-4">
                    Founder, Idiomark
                  </p>
                  <p className="text-sm text-muted-foreground/80 italic">
                    "Building the trustless identification layer of the universe. One forgotten personality at a time."
                  </p>
                </div>

                {/* Social links */}
                <div className="flex items-center gap-3">
                  <a
                    href="https://github.com/idiomark/idiomarkengine"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-full border border-border/30 flex items-center justify-center text-foreground/60 hover:text-primary hover:border-primary/50 transition-colors"
                  >
                    <Github className="w-4 h-4" strokeWidth={1.5} />
                  </a>
                  <a
                    href="https://twitter.com/idiomark_protocol"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-full border border-border/30 flex items-center justify-center text-foreground/60 hover:text-primary hover:border-primary/50 transition-colors"
                  >
                    <Twitter className="w-4 h-4" strokeWidth={1.5} />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Email Capture */}
        <section className="py-20 px-6 bg-muted/20">
          <div className="max-w-xl mx-auto text-center">
            <Mail className="w-10 h-10 text-primary/60 mx-auto mb-6" strokeWidth={1.5} />
            <h2 className="text-2xl font-display font-light text-foreground mb-4">
              Stay <span className="text-primary">Updated</span>
            </h2>
            <p className="text-foreground/60 mb-8">
              Get notified of paper updates, related research, and Idiomark protocol developments.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                // TODO: Implement email capture
                alert('Thank you for your interest! Email capture coming soon.')
              }}
              className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
            >
              <input
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="your@email.com"
                required
                className="flex-1 px-4 py-3 rounded-lg border border-border/30 bg-background text-foreground placeholder:text-foreground/40 focus:outline-none focus:border-primary/50 transition-colors"
              />
              <button
                type="submit"
                className="px-6 py-3 rounded-lg bg-primary text-black font-mono text-sm font-medium hover:shadow-[0_0_15px_rgba(201,168,108,0.3)] transition-all duration-300 whitespace-nowrap"
              >
                Subscribe
              </button>
            </form>

            <p className="text-xs text-foreground/40 mt-4">
              No spam. Unsubscribe anytime. Research updates only.
            </p>
          </div>
        </section>

        {/* Back to main site */}
        <section className="py-12 px-6 border-t border-border/30">
          <div className="max-w-3xl mx-auto text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
            >
              <ArrowRight className="w-4 h-4 rotate-180" strokeWidth={2} />
              Back to Idiomark
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
