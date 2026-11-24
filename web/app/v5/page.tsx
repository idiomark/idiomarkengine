'use client'

import { cn } from '@/lib/utils'
import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { FileJson, ArrowRight, Shield, Lock, Globe } from 'lucide-react'
import Link from 'next/link'

// Syntax-highlighted JSON component
function HighlightedJSON() {
  return (
    <pre className="font-mono text-[10px] p-3 overflow-x-auto leading-relaxed">
      <span className="text-muted-foreground/50">{"{"}</span>
      {'\n  '}
      <span className="text-accent">"idiomark"</span>
      <span className="text-muted-foreground/70">: </span>
      <span className="text-primary">"1.0.0"</span>
      <span className="text-muted-foreground/70">,</span>
      {'\n  '}
      <span className="text-accent">"id"</span>
      <span className="text-muted-foreground/70">: </span>
      <span className="text-primary">"idiomark_entity_001"</span>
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
      <span className="text-muted-foreground/50">[...]</span>
      {'\n  '}
      <span className="text-muted-foreground/50">{"}"}</span>
      {'\n'}
      <span className="text-muted-foreground/50">{"}"}</span>
    </pre>
  )
}

export default function V5HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-background relative">
      {/* Grain texture overlay */}
      <div className="grain-overlay" />

      {/* Grid only at bottom - fades in from under the P - scrolls with content */}
      <div
        className="absolute inset-0 archive-grid opacity-15 pointer-events-none"
        style={{
          maskImage: `
            linear-gradient(to bottom,
              transparent 0%,
              transparent 85%,
              black 95%,
              black 100%
            )
          `,
          WebkitMaskImage: `
            linear-gradient(to bottom,
              transparent 0%,
              transparent 85%,
              black 95%,
              black 100%
            )
          `
        }}
      />

      <Navigation />

      <main className="flex-1 pt-16 md:pt-20 relative z-10">
        {/* Accent line */}
        <div className="h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

        <div className="relative max-w-5xl mx-auto px-6 pt-8 md:pt-10 pb-24 md:pb-32">
          {/* Headline */}
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-light text-foreground mb-4 leading-[1.1] tracking-tight text-center">
            Your personality, portable.
          </h1>

          {/* Tagline */}
          <p className="text-base md:text-lg text-primary max-w-xl mx-auto leading-relaxed text-center mb-16 md:mb-20">
            One file. Any platform. Any future.
          </p>

          {/* CTA + Code */}
          <div className="flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-10 mb-20 md:mb-24">
            {/* Get Idiomark button */}
            <Link
              href="/download"
              className="group flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-black font-mono text-sm font-medium tracking-wide hover:shadow-[0_0_20px_rgba(201,168,108,0.4)] hover:scale-[1.02] transition-all duration-300"
            >
              <span>Get Idiomark</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" strokeWidth={2} />
            </Link>

            {/* Code preview - compact */}
            <div className="w-full max-w-md">
              <div className="border border-primary/30 bg-card/80 backdrop-blur-sm overflow-hidden">
                <div className="flex items-center justify-between px-3 py-2 border-b border-border/50 bg-muted/30">
                  <div className="flex items-center gap-2">
                    <FileJson className="w-3 h-3 text-primary" strokeWidth={1.5} />
                    <span className="font-mono text-[10px] text-muted-foreground">profile.idiomark.json</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500/60 animate-pulse" />
                    <span className="font-mono text-[8px] text-primary/60 uppercase tracking-wider">Valid</span>
                  </div>
                </div>
                <HighlightedJSON />
              </div>
            </div>
          </div>

          {/* Features */}
          <div className="grid md:grid-cols-3 gap-10 md:gap-14">
            {/* Self-sovereign */}
            <div className="text-center">
              <div className="w-12 h-12 mx-auto mb-5 flex items-center justify-center border border-primary/20 bg-primary/5">
                <Shield className="w-5 h-5 text-primary/60" strokeWidth={1.5} />
              </div>
              <h3 className="font-mono text-xs uppercase tracking-wider text-foreground mb-2">
                Self-sovereign
              </h3>
              <p className="text-sm text-muted-foreground/60 leading-relaxed">
                Your identity lives in your files, not on someone else&apos;s servers.
              </p>
            </div>

            {/* Tamper-proof */}
            <div className="text-center">
              <div className="w-12 h-12 mx-auto mb-5 flex items-center justify-center border border-primary/20 bg-primary/5">
                <Lock className="w-5 h-5 text-primary/60" strokeWidth={1.5} />
              </div>
              <h3 className="font-mono text-xs uppercase tracking-wider text-foreground mb-2">
                Tamper-proof
              </h3>
              <p className="text-sm text-muted-foreground/60 leading-relaxed">
                Cryptographically signed. Every profile is verifiable.
              </p>
            </div>

            {/* Platform-agnostic */}
            <div className="text-center">
              <div className="w-12 h-12 mx-auto mb-5 flex items-center justify-center border border-primary/20 bg-primary/5">
                <Globe className="w-5 h-5 text-primary/60" strokeWidth={1.5} />
              </div>
              <h3 className="font-mono text-xs uppercase tracking-wider text-foreground mb-2">
                Platform-agnostic
              </h3>
              <p className="text-sm text-muted-foreground/60 leading-relaxed">
                One file works across any system, present or future.
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
