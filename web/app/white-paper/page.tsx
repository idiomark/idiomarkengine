'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { 
  Download, 
  ArrowLeft, 
  Type,
  ShieldCheck,
  Zap,
  Globe
} from 'lucide-react'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'

export default function WhitePaperPage() {
  const router = useRouter()
  const [mounted, setMounted] = useState(false)
  const [fontSize, setFontSize] = useState<'sm' | 'base' | 'lg'>('base')
  const [theme, setTheme] = useState<'paper' | 'dark' | 'clean'>('paper')

  useEffect(() => {
    // Delay to satisfy "no synchronous setState in effect" lint
    const timer = setTimeout(() => setMounted(true), 0)
    return () => clearTimeout(timer)
  }, [])

  if (!mounted) return null

  return (
    <div className={cn(
      "min-h-screen transition-colors duration-500 pb-20",
      theme === 'paper' && "bg-[#F5F2EA] text-[#2C2C2C]",
      theme === 'dark' && "bg-[#0A0A0A] text-[#E0E0E0]",
      theme === 'clean' && "bg-white text-black"
    )}>
      <Navigation />

      {/* Reader Controls Bar - positioned below nav ticker (28px) + nav (80px) = ~108px */}
      <div className="fixed top-28 left-0 right-0 z-30 flex justify-center px-4 pointer-events-none md:top-32">
        <div className="bg-background/80 backdrop-blur-md border border-border/50 rounded-full px-4 py-2 flex items-center gap-4 shadow-xl pointer-events-auto animate-in fade-in slide-in-from-top-4 duration-500">
          <Button variant="ghost" size="sm" onClick={() => router.push('/research')} className="hover:bg-primary/10">
            <ArrowLeft className="w-4 h-4 mr-2" />
            <span className="font-mono-display text-[10px] tracking-wider uppercase">Archive</span>
          </Button>
          <div className="w-px h-4 bg-border/50"></div>
          
          <div className="flex items-center gap-1">
            <Button 
              variant="ghost" 
              size="icon" 
              className={cn("w-8 h-8 rounded-full", fontSize === 'sm' && "bg-primary/20")}
              onClick={() => setFontSize('sm')}
            >
              <Type className="w-3 h-3" />
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              className={cn("w-8 h-8 rounded-full", fontSize === 'base' && "bg-primary/20")}
              onClick={() => setFontSize('base')}
            >
              <Type className="w-4 h-4" />
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              className={cn("w-8 h-8 rounded-full", fontSize === 'lg' && "bg-primary/20")}
              onClick={() => setFontSize('lg')}
            >
              <Type className="w-5 h-5" />
            </Button>
          </div>

          <div className="w-px h-4 bg-border/50"></div>

          <div className="flex items-center gap-1">
            <button 
              onClick={() => setTheme('paper')}
              className={cn("w-4 h-4 rounded-full bg-[#F5F2EA] border border-black/10 transition-transform", theme === 'paper' && "scale-125 ring-2 ring-primary")}
            />
            <button 
              onClick={() => setTheme('dark')}
              className={cn("w-4 h-4 rounded-full bg-[#0A0A0A] border border-white/10 transition-transform", theme === 'dark' && "scale-125 ring-2 ring-primary")}
            />
            <button 
              onClick={() => setTheme('clean')}
              className={cn("w-4 h-4 rounded-full bg-white border border-black/10 transition-transform", theme === 'clean' && "scale-125 ring-2 ring-primary")}
            />
          </div>

          <div className="w-px h-4 bg-border/50"></div>

          <Button variant="ghost" size="icon" className="w-8 h-8 rounded-full hover:bg-primary/10">
            <Download className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <main className="max-w-4xl mx-auto px-6 pt-48 md:pt-56 pb-32">
        <article className={cn(
          "transition-all duration-300",
          fontSize === 'sm' && "prose-sm",
          fontSize === 'base' && "prose-base",
          fontSize === 'lg' && "prose-lg md:prose-xl",
          "prose prose-p:font-serif prose-headings:font-display prose-headings:font-light"
        )}>
          {/* Cover Page */}
          <div className="border-b-2 border-primary/20 pb-16 mb-20">
            <div className="flex flex-col items-center text-center">
              <div className="inline-flex items-center gap-2 mb-8 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                <span className="font-mono-display text-xs uppercase tracking-[0.3em] text-primary">V1.0 PROTOCOL WHITE PAPER</span>
              </div>
              
              <h1 className={cn(
                 "font-display font-light mb-8 leading-tight tracking-tight",
                 theme === 'dark' ? "text-white" : "text-black"
              )}>
                Personality<br />
                <span className="text-primary italic">Characterization</span><br />
                Protocol
              </h1>

              <div className="flex flex-wrap items-center justify-center gap-8 font-mono-display text-xs text-muted-foreground uppercase tracking-widest">
                <div className="flex flex-col items-center gap-1">
                  <span className="opacity-50">Version</span>
                  <span className="text-primary">1.0.0-Archival</span>
                </div>
                <div className="w-px h-8 bg-border/50"></div>
                <div className="flex flex-col items-center gap-1">
                  <span className="opacity-50">Published</span>
                  <span className="text-primary">Feb 2026</span>
                </div>
                <div className="w-px h-8 bg-border/50"></div>
                <div className="flex flex-col items-center gap-1">
                  <span className="opacity-50">Status</span>
                  <span className="text-accent">Production Ready</span>
                </div>
              </div>
            </div>
          </div>

          {/* Table of Contents Placeholder */}
          <div className="mb-20 font-serif italic text-lg opacity-80 max-w-2xl">
            &quot;This document outlines the standard for digital entity preservation, 
            defining the transition from static data streams to portable, sovereign personality models.&quot;
          </div>

          {/* Content Sections */}
          <h2 className={cn(theme === 'dark' ? "text-white" : "text-black")}>I. Executive Summary</h2>
          <p>
            The Personality Characterization Protocol (PCP) is an open-standard framework designed to address the critical 
            gap in the modern AI ecosystem: the lack of a standardized, portable layer for human personality and 
            communication traits. As Large Language Models (LLMs) move from generic reasoning to personalized assistance, 
            the need for a sovereign &quot;Personality Identity&quot; becomes paramount.
          </p>
          <p>
            PCP V1 provides the foundational JSON infrastructure to extract, validate, and preserve these traits, 
            ensuring that the digital representation of an individual remains independent of any specific platform or model.
          </p>

          <h2 className={cn(theme === 'dark' ? "text-white" : "text-black")}>II. The Archival Layer</h2>
          <p>
            Current digital footprints are scattered across walled gardens—social media, code repositories, and 
            communication platforms. PCP V1 introduces the concept of the <strong>Archival Specimen</strong>.
          </p>
          <div className="grid md:grid-cols-3 gap-6 my-12 not-prose">
            <div className="p-6 border border-primary/20 rounded-lg bg-card/10">
              <ShieldCheck className="w-8 h-8 text-primary mb-4" />
              <h4 className="font-display font-medium text-sm mb-2">Sovereignty</h4>
              <p className="font-mono-display text-[10px] leading-relaxed text-muted-foreground">Encryption-at-rest and local processing ensure users maintain absolute ownership.</p>
            </div>
            <div className="p-6 border border-primary/20 rounded-lg bg-card/10">
              <Zap className="w-8 h-8 text-primary mb-4" />
              <h4 className="font-display font-medium text-sm mb-2">Efficiency</h4>
              <p className="font-mono-display text-[10px] leading-relaxed text-muted-foreground">Optimized JSON structures for post-inference injection and personality training.</p>
            </div>
            <div className="p-6 border border-primary/20 rounded-lg bg-card/10">
              <Globe className="w-8 h-8 text-primary mb-4" />
              <h4 className="font-display font-medium text-sm mb-2">Portability</h4>
              <p className="font-mono-display text-[10px] leading-relaxed text-muted-foreground">Zero-dependency format designed for cross-platform interoperability.</p>
            </div>
          </div>

          <h2 className={cn(theme === 'dark' ? "text-white" : "text-black")}>III. Technical Specification</h2>
          <p>
            The protocol defines five core distinct layers of a personality model:
          </p>
          <ul>
            <li><strong>Voice & Tone:</strong> Formal/Informal gradients, humor index, and sarcasm detection.</li>
            <li><strong>Communication Patterns:</strong> Sentence structure, punctuation frequency, and emoji signatures.</li>
            <li><strong>Domain Expertise:</strong> Confidence-weighted knowledge maps.</li>
            <li><strong>Value Sets:</strong> Sentiment-mapped belief systems and ethical frameworks.</li>
            <li><strong>Knowledge Base:</strong> Explicit entities and frequent relationship maps.</li>
          </ul>

          <h2 className={cn(theme === 'dark' ? "text-white" : "text-black")}>IV. Road to V2</h2>
          <p>
            While V1 optimizes for JSON-based archival and LLM prompting, V2 will introduce the 
            <strong>Advanced Format</strong>—a dynamic, self-improving personality engine that moves 
            beyond static snapshots into real-time identity evolution.
          </p>

          {/* Document Footer */}
          <div className="mt-32 pt-16 border-t border-primary/20 font-mono-display text-[10px] uppercase tracking-[0.4em] opacity-40 text-center">
            [ END OF DOCUMENT • PREPARED BY PCP PROTOCOL RESEARCH TEAM ]
          </div>
        </article>
      </main>

      <Footer />
    </div>
  )
}
