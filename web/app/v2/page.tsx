'use client'

import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { Footer } from '@/components/footer'
import { Navigation } from "@/components/navigation"
import { FileJson, Copy, Check } from 'lucide-react'
import Link from 'next/link'

// Syntax-highlighted JSON component
function HighlightedJSON() {
  return (
    <pre className="font-mono text-[13px] p-5 overflow-x-auto leading-relaxed">
      <span className="text-muted-foreground/50">{"{"}</span>
      {'\n  '}
      <span className="text-accent">"pcp"</span>
      <span className="text-muted-foreground/70">: </span>
      <span className="text-primary">"1.0.0"</span>
      <span className="text-muted-foreground/70">,</span>
      {'\n  '}
      <span className="text-accent">"id"</span>
      <span className="text-muted-foreground/70">: </span>
      <span className="text-primary">"pcp_entity_001"</span>
      <span className="text-muted-foreground/70">,</span>
      {'\n  '}
      <span className="text-accent">"signature"</span>
      <span className="text-muted-foreground/70">: </span>
      <span className="text-primary">"0x1a2b3c..."</span>
      <span className="text-muted-foreground/70">,</span>
      {'\n  '}
      <span className="text-accent">"personality"</span>
      <span className="text-muted-foreground/70">: </span>
      <span className="text-muted-foreground/50">{"{"}</span>
      {'\n    '}
      <span className="text-accent">"voice"</span>
      <span className="text-muted-foreground/70">: </span>
      <span className="text-muted-foreground/50">{"{"}</span>
      {'\n      '}
      <span className="text-accent">"tone"</span>
      <span className="text-muted-foreground/70">: </span>
      <span className="text-primary">"casual-technical"</span>
      <span className="text-muted-foreground/70">,</span>
      {'\n      '}
      <span className="text-accent">"formality"</span>
      <span className="text-muted-foreground/70">: </span>
      <span className="text-chart-1">0.35</span>
      <span className="text-muted-foreground/70">,</span>
      {'\n      '}
      <span className="text-accent">"humor"</span>
      <span className="text-muted-foreground/70">: </span>
      <span className="text-chart-1">0.6</span>
      {'\n    '}
      <span className="text-muted-foreground/50">{"}"}</span>
      <span className="text-muted-foreground/70">,</span>
      {'\n    '}
      <span className="text-accent">"domains"</span>
      <span className="text-muted-foreground/70">: </span>
      <span className="text-muted-foreground/50">[</span>
      {'\n      '}
      <span className="text-muted-foreground/50">{"{ "}</span>
      <span className="text-accent">"name"</span>
      <span className="text-muted-foreground/70">: </span>
      <span className="text-primary">"TypeScript"</span>
      <span className="text-muted-foreground/70">, </span>
      <span className="text-accent">"confidence"</span>
      <span className="text-muted-foreground/70">: </span>
      <span className="text-chart-1">0.92</span>
      <span className="text-muted-foreground/50">{" }"}</span>
      <span className="text-muted-foreground/70">,</span>
      {'\n      '}
      <span className="text-muted-foreground/50">{"{ "}</span>
      <span className="text-accent">"name"</span>
      <span className="text-muted-foreground/70">: </span>
      <span className="text-primary">"System Design"</span>
      <span className="text-muted-foreground/70">, </span>
      <span className="text-accent">"confidence"</span>
      <span className="text-muted-foreground/70">: </span>
      <span className="text-chart-1">0.87</span>
      <span className="text-muted-foreground/50">{" }"}</span>
      {'\n    '}
      <span className="text-muted-foreground/50">]</span>
      {'\n  '}
      <span className="text-muted-foreground/50">{"}"}</span>
      {'\n'}
      <span className="text-muted-foreground/50">{"}"}</span>
    </pre>
  )
}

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
      onClick={handleCopy}
      className="group flex items-center gap-2 px-5 py-3 bg-primary/10 hover:bg-primary/20 border border-primary/30 transition-all duration-300"
    >
      {copied ? (
        <>
          <Check className="w-4 h-4 text-primary" strokeWidth={1.5} />
          <span className="font-mono text-sm text-primary">Copied</span>
        </>
      ) : (
        <>
          <Copy className="w-4 h-4 text-primary/60 group-hover:text-primary transition-colors" strokeWidth={1.5} />
          <span className="font-mono text-sm text-primary/60 group-hover:text-primary transition-colors">Copy</span>
        </>
      )}
    </button>
  )
}

export default function HomePageV2() {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const timer = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(timer)
  }, [])

  return (
    <div className="min-h-screen flex flex-col bg-background relative">
      {/* Grain texture overlay */}
      <div className="grain-overlay" />

      <Navigation />

      <main className="flex-1 pt-20 md:pt-24">
        {/* Hero Section - Grounded & Honest */}
        <section className="relative overflow-hidden">
          {/* Subtle grid background */}
          <div className="absolute inset-0 archive-grid opacity-20" />

          {/* Accent line */}
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

          <div className="relative max-w-3xl mx-auto px-6 py-24 md:py-32">
            {/* Headline */}
            <h1
              className={cn(
                "text-4xl md:text-5xl lg:text-6xl font-display font-light text-foreground mb-6 leading-[1.1] tracking-tight text-center transition-all duration-700",
                mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              )}
            >
              Your AI personality, portable.
            </h1>

            {/* Subheadline */}
            <p
              className={cn(
                "text-lg md:text-xl text-muted-foreground max-w-xl mx-auto leading-relaxed text-center mb-6 font-light transition-all duration-700 delay-100",
                mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              )}
            >
              Be yourself everywhere AI goes.
            </p>

            {/* Tagline */}
            <p
              className={cn(
                "text-base md:text-lg text-primary max-w-xl mx-auto leading-relaxed text-center mb-12 font-medium transition-all duration-700 delay-200",
                mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              )}
            >
              One file. Any AI.
            </p>

            {/* CTA - npm install */}
            <div
              className={cn(
                "flex flex-col items-center gap-4 transition-all duration-700 delay-300",
                mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              )}
            >
              <div className="flex items-stretch">
                <code className="font-mono text-base md:text-lg text-foreground bg-muted/30 px-6 py-3 border border-border/50 border-r-0">
                  npm install @pcp/cli
                </code>
                <CopyButton text="npm install @pcp/cli" />
              </div>

              <div className="flex items-center gap-4">
                <Link
                  href="/gold-paper"
                  className="font-mono text-xs text-primary/80 hover:text-primary transition-colors"
                >
                  gold paper →
                </Link>
                <Link
                  href="/extract"
                  className="font-mono text-xs text-muted-foreground/50 hover:text-primary transition-colors"
                >
                  What is this?
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Code Preview - The Solution */}
        <section className="relative">
          <div className="absolute -top-px left-1/2 -translate-x-1/2 w-32 h-px bg-gradient-to-r from-transparent via-border to-transparent" />

          <div
            className={cn(
              "max-w-5xl mx-auto px-6 py-16 md:py-24 transition-all duration-700 delay-500",
              mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            )}
          >
            <div className="grid lg:grid-cols-5 gap-8 lg:gap-12 items-start">
              {/* Left: Description - 2 cols */}
              <div className="lg:col-span-2 lg:pt-8">
                <p className="text-foreground font-medium mb-2">
                  This is what portable looks like.
                </p>
                <p className="text-muted-foreground leading-relaxed mb-6">
                  Your <code className="font-mono text-primary/80 bg-primary/5 px-1.5 py-0.5 text-sm">profile.pcp.json</code> captures
                  voice patterns, domain expertise, and communication preferences.
                  Import it into ChatGPT, Claude, or any future AI.
                </p>
                <ul className="space-y-3 text-sm text-muted-foreground/70 mb-6">
                  {[
                    'Schema-validated',
                    'Cryptographically signed',
                    'Human-readable'
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <span className="w-1 h-1 bg-primary/50 rounded-full mt-2 flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/research"
                  className="inline-flex items-center gap-2 text-sm text-muted-foreground/60 hover:text-primary transition-colors"
                >
                  <span>Read the research behind PCP →</span>
                </Link>
              </div>

              {/* Right: Code Preview - 3 cols, offset down */}
              <div className="lg:col-span-3 relative group lg:ml-4">
                <div className="absolute -inset-4 bg-gradient-to-br from-primary/5 via-transparent to-primary/5 blur-2xl group-hover:blur-3xl transition-all duration-500" />
                <div className="relative border border-primary/30 bg-card/80 backdrop-blur-sm overflow-hidden group-hover:border-primary/50 transition-colors duration-300">
                  {/* File header */}
                  <div className="flex items-center justify-between px-5 py-3 border-b border-border/50 bg-muted/30">
                    <div className="flex items-center gap-3">
                      <FileJson className="w-4 h-4 text-primary" strokeWidth={1.5} />
                      <span className="font-mono text-xs text-muted-foreground">profile.pcp.json</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-green-500/60 animate-pulse" />
                      <span className="font-mono text-[10px] text-primary/60 uppercase tracking-wider">Valid</span>
                    </div>
                  </div>
                  {/* Code content */}
                  <HighlightedJSON />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
