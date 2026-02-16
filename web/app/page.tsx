'use client'

import { Button } from "@/components/ui/button"
import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { Scroll, ArrowRight } from "lucide-react"
import Link from "next/link"

export default function HomePage() {
  const pcpExample = `{
  "$schema": "https://pcp.sh/schema/v1",
  "identity": {
    "name": "Your Name",
    "platforms": ["twitter", "github", "discord"]
  },
  "voice": {
    "tone": "casual-technical",
    "formality": 0.3,
    "humor": 0.6,
    "vocabulary": ["specific", "words", "you", "use"]
  },
  "traits": {
    "openness": 0.85,
    "conscientiousness": 0.72,
    "extraversion": 0.45
  }
}`

  const cliExample = `# Extract your personality from any platform
pcp extract --twitter --github --discord -o me.pcp.json

# Chat with your own profile
pcp chat me.pcp.json

# Or use the SDK
import { PCP } from '@pcp/core'`

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navigation />

      <main className="flex-1 pt-20 md:pt-24">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">

          {/* Hero - Two Column Layout */}
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-center mb-16">

            {/* Left: Clear Value Prop */}
            <div className="animate-entry">
              {/* Tags */}
              <div className="flex items-center gap-3 mb-6">
                <span className="text-xs font-mono text-primary bg-primary/10 px-3 py-1 border border-primary/20">
                  v1.0 Stable
                </span>
                <span className="text-primary/40">·</span>
                <span className="text-xs font-mono text-primary bg-primary/10 px-3 py-1 border border-primary/20">
                  MIT License
                </span>
              </div>

              {/* Headline */}
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-medium text-foreground mb-6 tracking-tight leading-[1.05]">
                Intelligent
                <br />
                <span className="text-primary">Interoperability</span>
              </h1>

              <p className="text-lg text-muted-foreground max-w-lg mb-8 leading-relaxed">
                The reference implementation for AI systems to exchange, interpret, and act on personality data
                across platforms. Extract <strong>you</strong> from any source into a single <code className="text-primary font-mono bg-primary/5 px-2 py-0.5 text-sm">.pcp</code> file
                that works everywhere—no lock-in.
              </p>

              {/* CTA - Documentation only */}
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="http://localhost:3001" target="_blank">
                  <Button className="bg-primary hover:bg-primary/90 text-primary-foreground font-display text-base px-6 h-12 group">
                    <Scroll className="w-4 h-4 mr-2" />
                    Documentation
                    <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
              </div>
            </div>

            {/* Right: The Artifact - Code as Hero */}
            <div className="relative animate-entry" style={{ animationDelay: '0.15s' }}>
              <div className="border border-border bg-card shadow-2xl relative overflow-hidden">
                {/* Header bar */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-secondary/30">
                  <div className="flex items-center gap-3">
                    <div className="flex gap-1.5">
                      <div className="w-3 h-3 rounded-full bg-destructive/60"></div>
                      <div className="w-3 h-3 rounded-full bg-primary/60"></div>
                      <div className="w-3 h-3 rounded-full bg-green-500/60"></div>
                    </div>
                    <span className="font-mono text-xs text-primary bg-primary/10 px-2 py-0.5">me.pcp.json</span>
                  </div>
                  <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">
                    ARTIFACT
                  </span>
                </div>

                {/* Code preview */}
                <div className="p-5 bg-background/50">
                  <pre className="font-mono text-sm text-muted-foreground overflow-x-auto leading-relaxed">
                    <code>{pcpExample}</code>
                  </pre>
                </div>

                {/* Footer stamp */}
                <div className="px-4 py-2 border-t border-border bg-primary/5 text-center">
                  <span className="text-[10px] font-mono text-primary/60 uppercase tracking-[0.2em]">
                    ◆ Archive Class: SOUL_PATTERN
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* CLI Strip */}
          <div className="border border-border bg-card/50 mb-20 overflow-hidden">
            <div className="flex items-start gap-4 p-4">
              <div className="flex-shrink-0">
                <span className="font-mono text-sm text-primary">$</span>
              </div>
              <pre className="font-mono text-sm text-muted-foreground overflow-x-auto leading-relaxed flex-1">
                <code>{cliExample}</code>
              </pre>
            </div>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  )
}
