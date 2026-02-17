'use client'

import { useState, useEffect, useRef } from 'react'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { ShieldCheck, Zap, Globe, FileText, BookOpen, ExternalLink, Quote, Scale, Microscope, ChevronDown, ChevronUp } from 'lucide-react'
import { cn } from '@/lib/utils'
import { academicCitations, standardsReferences } from '@/lib/research-data'

export default function WhitePaperPage() {
  const [mounted, setMounted] = useState(false)
  const [readingProgress, setReadingProgress] = useState(0)
  const [showCitations, setShowCitations] = useState(false)
  const [showStandards, setShowStandards] = useState(false)
  const contentRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const timer = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(timer)
  }, [])

  useEffect(() => {
    const handleScroll = () => {
      if (!contentRef.current) return
      const article = contentRef.current
      const rect = article.getBoundingClientRect()
      const windowHeight = window.innerHeight
      const docHeight = article.scrollHeight
      const scrolled = Math.max(0, -rect.top + windowHeight * 0.3)
      const progress = Math.min(100, (scrolled / docHeight) * 100)
      setReadingProgress(progress)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <div className="min-h-screen bg-[#0A0808] text-[#E8E4DC] overflow-x-hidden">
      <Navigation />

      {/* Reading progress bar */}
      <div className="fixed top-0 left-0 right-0 h-0.5 bg-[#1A1815] z-50">
        <div
          className="h-full bg-[#C9A86C] transition-all duration-150"
          style={{ width: `${readingProgress}%` }}
        />
      </div>

      {/* Dark room atmosphere */}
      <div className="fixed inset-0 pointer-events-none bg-gradient-to-b from-[#0D0A0A] to-[#050404]" />

      {/* Main content area */}
      <main className="relative z-10 pt-28 pb-24 px-4 md:px-8">
        <div className={cn(
          "max-w-3xl mx-auto transition-all duration-700 delay-100",
          mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
        )}>
          <div className="relative">
            {/* Paper stack effect */}
            <div className="absolute inset-0 bg-[#F5F2EA] translate-x-1.5 translate-y-1.5 rounded-sm shadow-lg" />
            <div className="absolute inset-0 bg-[#F0EDE6] translate-x-0.5 translate-y-0.5 rounded-sm shadow-md" />
            <div className="absolute inset-0 bg-black/30 translate-x-2 translate-y-2 rounded-sm blur-xl" />

            {/* The actual paper */}
            <article
              ref={contentRef}
              className="relative bg-[#FAF8F3] text-[#2A2825] rounded-sm overflow-hidden"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
                backgroundBlendMode: 'overlay',
              }}
            >
              <div className="absolute inset-0 pointer-events-none z-10"
                style={{
                  background: 'radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.05) 100%)',
                }}
              />
              <div className="absolute inset-0 pointer-events-none border border-[#E8E4DC]" />
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/60 to-transparent" />

              <div className="relative px-8 md:px-12 lg:px-16 py-12 md:py-16">
                {/* Document header */}
                <div className="flex items-center justify-center gap-2 mb-12">
                  <div className="flex items-center gap-2 px-4 py-1.5 bg-[#2A2825] text-[#FAF8F3] rounded-full">
                    <FileText className="w-3 h-3" />
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em]">White Paper</span>
                  </div>
                </div>

                {/* Title block */}
                <header className="text-center mb-16 pb-12 border-b border-[#2A2825]/10">
                  <h1 className="font-serif text-3xl md:text-4xl lg:text-5xl font-light mb-6 leading-tight tracking-tight text-[#1A1815]">
                    Personality<br />
                    <span className="italic text-[#666]">Characterization</span><br />
                    Protocol
                  </h1>

                  <div className="flex flex-wrap items-center justify-center gap-6 font-mono text-[10px] uppercase tracking-widest text-[#666]">
                    <div className="flex flex-col items-center gap-1">
                      <span className="opacity-60">Version</span>
                      <span className="font-medium text-[#333]">1.0.0-Archival</span>
                    </div>
                    <div className="w-px h-6 bg-[#2A2825]/10" />
                    <div className="flex flex-col items-center gap-1">
                      <span className="opacity-60">Published</span>
                      <span className="font-medium text-[#333]">Feb 2026</span>
                    </div>
                    <div className="w-px h-6 bg-[#2A2825]/10" />
                    <div className="flex flex-col items-center gap-1">
                      <span className="opacity-60">Status</span>
                      <span className="font-medium text-[#4A7C4A]">Production</span>
                    </div>
                  </div>
                </header>

                {/* Opening quote */}
                <blockquote className="font-serif text-lg md:text-xl italic text-[#666] text-center max-w-xl mx-auto mb-16 leading-relaxed">
                  "This document outlines the standard for digital entity preservation, defining the transition from static data streams to portable, sovereign personality models."
                </blockquote>

                {/* === ACADEMIC RIGOR SIDEBAR === */}
                <aside className="mb-16 p-6 bg-[#F8F6F1] border border-[#2A2825]/10 rounded">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-[#2A2825] text-[#FAF8F3] rounded">
                      <BookOpen className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-serif text-lg font-medium text-[#1A1815]">Academic Foundation</h3>
                      <p className="font-mono text-[9px] text-[#666] uppercase tracking-wider">Validated Methodology &amp; Citations</p>
                    </div>
                  </div>

                  <p className="font-serif text-sm text-[#3A3835] mb-4 leading-relaxed">
                    PCP Protocol builds on established psychological and linguistic research. Our methodology incorporates validated instruments with known reliability coefficients.
                  </p>

                  {/* Citations toggle */}
                  <button
                    type="button"
                    onClick={() => setShowCitations(!showCitations)}
                    className="w-full flex items-center justify-between p-3 bg-[#FAF8F3] border border-[#2A2825]/10 text-left hover:bg-[#F5F2EA] transition-colors"
                  >
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#666]">Key Citations ({academicCitations.length})</span>
                    {showCitations ? <ChevronUp className="w-4 h-4 text-[#666]" /> : <ChevronDown className="w-4 h-4 text-[#666]" />}
                  </button>

                  {showCitations && (
                    <div className="mt-2 space-y-3 p-4 bg-[#FAF8F3] border border-[#2A2825]/10">
                      {academicCitations.map((citation) => (
                        <div key={citation.id} className="border-l-2 border-[#C9A86C] pl-3">
                          <p className="font-serif text-xs text-[#3A3835] leading-relaxed">{citation.citation}</p>
                          <p className="font-mono text-[9px] text-[#666] mt-1">Used for: {citation.usage}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </aside>

                {/* Main content */}
                <div className="relative space-y-12">
                  {/* Section I */}
                  <section id="executive-summary" className="scroll-mt-24">
                    <h2 className="font-serif text-xl font-light text-[#1A1815] tracking-tight mb-4">I. Executive Summary</h2>
                    <p className="font-serif text-[#3A3835] leading-relaxed mb-4">
                      The Personality Characterization Protocol (PCP) is an open-standard framework designed to address the critical gap in the modern AI ecosystem: the lack of a standardized, portable layer for human personality and communication traits. As Large Language Models (LLMs) move from generic reasoning to personalized assistance, the need for a sovereign "Personality Identity" becomes paramount.
                    </p>
                    <p className="font-serif text-[#3A3835] leading-relaxed">
                      PCP V1 provides the foundational JSON infrastructure to extract, validate, and preserve these traits, ensuring that the digital representation of an individual remains independent of any specific platform or model.
                    </p>
                  </section>

                  {/* Section II */}
                  <section id="archival-layer" className="scroll-mt-24">
                    <h2 className="font-serif text-xl font-light text-[#1A1815] tracking-tight mb-4">II. The Archival Layer</h2>
                    <p className="font-serif text-[#3A3835] leading-relaxed mb-6">
                      Current digital footprints are scattered across walled gardens—social media, code repositories, and communication platforms. PCP V1 introduces the concept of the <strong className="text-[#2A2825] font-semibold">Archival Specimen</strong>.
                    </p>

                    <div className="grid md:grid-cols-3 gap-3">
                      {[
                        { icon: ShieldCheck, title: 'Sovereignty', desc: 'Encryption-at-rest and local processing.' },
                        { icon: Zap, title: 'Efficiency', desc: 'Optimized JSON structures.' },
                        { icon: Globe, title: 'Portability', desc: 'Zero-dependency format.' },
                      ].map(({ icon: Icon, title, desc }) => (
                        <div key={title} className="p-4 border border-[#2A2825]/10 bg-[#F8F6F1]">
                          <Icon className="w-5 h-5 text-[#555] mb-2" strokeWidth={1.5} />
                          <h4 className="font-serif font-medium text-sm text-[#1A1815] mb-1">{title}</h4>
                          <p className="font-mono text-[9px] leading-relaxed text-[#666]">{desc}</p>
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* Section III */}
                  <section id="technical-spec" className="scroll-mt-24">
                    <h2 className="font-serif text-xl font-light text-[#1A1815] tracking-tight mb-4">III. Technical Specification</h2>
                    <p className="font-serif text-[#3A3835] leading-relaxed mb-4">
                      The protocol defines five core distinct layers of a personality model:
                    </p>
                    <ul className="font-serif text-[#3A3835] space-y-2 ml-4">
                      <li><strong className="text-[#2A2825] font-semibold">Voice &amp; Tone:</strong> Formal/Informal gradients, humor index, and sarcasm detection.</li>
                      <li><strong className="text-[#2A2825] font-semibold">Communication Patterns:</strong> Sentence structure, punctuation frequency, and emoji signatures.</li>
                      <li><strong className="text-[#2A2825] font-semibold">Domain Expertise:</strong> Confidence-weighted knowledge maps.</li>
                      <li><strong className="text-[#2A2825] font-semibold">Value Sets:</strong> Sentiment-mapped belief systems and ethical frameworks.</li>
                      <li><strong className="text-[#2A2825] font-semibold">Knowledge Base:</strong> Explicit entities and frequent relationship maps.</li>
                    </ul>
                  </section>

                  {/* === FRAMEWORK COMPARISON === */}
                  <section id="framework-comparison" className="scroll-mt-24">
                    <h2 className="font-serif text-xl font-light text-[#1A1815] tracking-tight mb-4">IV. Comparison to Existing Frameworks</h2>
                    <p className="font-serif text-[#3A3835] leading-relaxed mb-6">
                      PCP differs from traditional personality frameworks in key ways:
                    </p>

                    <div className="overflow-x-auto">
                      <table className="w-full font-serif text-sm text-[#3A3835]">
                        <thead>
                          <tr className="border-b border-[#2A2825]/20">
                            <th className="text-left py-3 px-2 font-medium text-[#1A1815]">Framework</th>
                            <th className="text-left py-3 px-2 font-medium text-[#1A1815]">Method</th>
                            <th className="text-left py-3 px-2 font-medium text-[#1A1815]">Portability</th>
                            <th className="text-left py-3 px-2 font-medium text-[#1A1815]">AI-Ready</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr className="border-b border-[#2A2825]/10">
                            <td className="py-3 px-2 font-medium">PCP Protocol</td>
                            <td className="py-3 px-2">Behavioral extraction</td>
                            <td className="py-3 px-2 text-[#4A7C4A]">✓ Full</td>
                            <td className="py-3 px-2 text-[#4A7C4A]">✓ Native</td>
                          </tr>
                          <tr className="border-b border-[#2A2825]/10">
                            <td className="py-3 px-2">Big Five (OCEAN)</td>
                            <td className="py-3 px-2">Self-report survey</td>
                            <td className="py-3 px-2 text-[#666]">Limited</td>
                            <td className="py-3 px-2 text-[#666]">Adapted</td>
                          </tr>
                          <tr className="border-b border-[#2A2825]/10">
                            <td className="py-3 px-2">MBTI</td>
                            <td className="py-3 px-2">Self-report survey</td>
                            <td className="py-3 px-2 text-[#666]">Limited</td>
                            <td className="py-3 px-2 text-[#666]">Adapted</td>
                          </tr>
                          <tr className="border-b border-[#2A2825]/10">
                            <td className="py-3 px-2">DISC</td>
                            <td className="py-3 px-2">Self-report survey</td>
                            <td className="py-3 px-2 text-[#666]">Limited</td>
                            <td className="py-3 px-2 text-[#666]">Adapted</td>
                          </tr>
                          <tr>
                            <td className="py-3 px-2">Enneagram</td>
                            <td className="py-3 px-2">Self-report survey</td>
                            <td className="py-3 px-2 text-[#666]">Limited</td>
                            <td className="py-3 px-2 text-[#666]">Adapted</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    <p className="font-serif text-[#3A3835] leading-relaxed mt-4 text-sm italic">
                      Note: While PCP is informed by established frameworks like Big Five (Costa &amp; McCrae, 1992), it is designed from the ground up for computational extraction and AI integration, not self-report surveys.
                    </p>
                  </section>

                  {/* === STANDARDS COMPLIANCE === */}
                  <section id="standards" className="scroll-mt-24">
                    <h2 className="font-serif text-xl font-light text-[#1A1815] tracking-tight mb-4">V. Open Standards Compliance</h2>
                    <p className="font-serif text-[#3A3835] leading-relaxed mb-4">
                      PCP is designed to integrate with emerging digital identity standards:
                    </p>

                    <button
                      type="button"
                      onClick={() => setShowStandards(!showStandards)}
                      className="w-full flex items-center justify-between p-4 bg-[#F8F6F1] border border-[#2A2825]/10 text-left hover:bg-[#F5F2EA] transition-colors mb-4"
                    >
                      <div className="flex items-center gap-3">
                        <Scale className="w-4 h-4 text-[#666]" />
                        <span className="font-mono text-[10px] uppercase tracking-wider text-[#666]">Standards Body References</span>
                      </div>
                      {showStandards ? <ChevronUp className="w-4 h-4 text-[#666]" /> : <ChevronDown className="w-4 h-4 text-[#666]" />}
                    </button>

                    {showStandards && (
                      <div className="space-y-3 p-4 bg-[#F8F6F1] border border-[#2A2825]/10">
                        {standardsReferences.map((ref) => (
                          <a
                            key={ref.id}
                            href={ref.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-start gap-3 p-3 bg-[#FAF8F3] border border-[#2A2825]/10 hover:border-[#C9A86C]/50 transition-colors group"
                          >
                            <ExternalLink className="w-4 h-4 text-[#666] mt-0.5 group-hover:text-[#C9A86C]" />
                            <div>
                              <p className="font-serif text-sm text-[#1A1815] font-medium">{ref.name}</p>
                              <p className="font-mono text-[9px] text-[#666]">{ref.relevance}</p>
                            </div>
                          </a>
                        ))}
                      </div>
                    )}
                  </section>

                  {/* Section VI - Road to V2 */}
                  <section id="road-to-v2" className="scroll-mt-24">
                    <h2 className="font-serif text-xl font-light text-[#1A1815] tracking-tight mb-4">VI. Road to V2</h2>
                    <p className="font-serif text-[#3A3835] leading-relaxed">
                      While V1 optimizes for JSON-based archival and LLM prompting, V2 will introduce the <strong className="text-[#2A2825] font-semibold">Advanced Format</strong>—a dynamic, self-improving personality engine that moves beyond static snapshots into real-time identity evolution.
                    </p>
                  </section>
                </div>

                {/* === RESEARCH METHODOLOGY FOOTER === */}
                <div className="mt-16 pt-8 border-t border-[#2A2825]/10">
                  <div className="flex items-center gap-3 mb-4">
                    <Microscope className="w-4 h-4 text-[#666]" />
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#666]">Research Methodology</span>
                  </div>
                  <p className="font-serif text-sm text-[#3A3835] leading-relaxed mb-4">
                    The extraction methodology is validated through IRB-approved research (Protocol PCP-AUTH-2026-001). Our cognitive assessment battery incorporates established instruments including the Big Five Inventory (α = 0.85), Cognitive Reflection Test (α = 0.78), and Need for Cognition Scale (α = 0.90).
                  </p>
                  <a
                    href="/research"
                    className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-[#C9A86C] hover:text-[#1A1815] transition-colors"
                  >
                    View Full Research Archive
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                {/* Document footer */}
                <footer className="mt-16 pt-8 border-t border-[#2A2825]/10">
                  <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#999] text-center">
                    [ END OF DOCUMENT ]
                  </p>
                </footer>
              </div>

              {/* Paper corner fold */}
              <div className="absolute bottom-0 right-0 w-10 h-10 overflow-hidden">
                <div className="absolute bottom-0 right-0 w-0 h-0 border-b-[40px] border-l-[40px] border-b-[#E8E4DC] border-l-transparent" />
              </div>
            </article>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
