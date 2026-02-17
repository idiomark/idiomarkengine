'use client'

import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { Footer } from '@/components/footer'
import { Navigation } from "@/components/navigation"
import { FileJson, Shield, Layers, BookOpen, Github } from 'lucide-react'
import Link from 'next/link'

export default function HomePage() {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const timer = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(timer)
  }, [])

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navigation />

      <main className="flex-1 pt-20 md:pt-24">
        <div className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8">

          {/* Header */}
          <div className={cn(
            "text-center mb-16 transition-all duration-700",
            mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          )}>
            <div className="inline-flex items-center gap-3 mb-6">
              <span className="text-xs font-mono text-primary bg-primary/5 px-3 py-1.5 border border-primary/20">
                v1.0.0
              </span>
              <span className="text-primary/30">·</span>
              <span className="text-xs font-mono text-muted-foreground bg-secondary px-3 py-1.5 border border-border">
                MIT License
              </span>
            </div>

            <h1 className="text-3xl md:text-4xl font-display font-medium text-foreground mb-4 tracking-tight">
              <span className="text-primary">PCP</span>
            </h1>

            <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed mb-6">
              An open standard for portable AI personality.
            </p>

            {/* Install Commands */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <code className="font-mono text-sm bg-card border border-border px-4 py-2 text-foreground">
                npm install @pcp/cli
              </code>
              <code className="font-mono text-sm bg-card border border-border px-4 py-2 text-foreground">
                npx @pcp/cli extract
              </code>
            </div>
          </div>

          {/* The File */}
          <div className={cn(
            "max-w-3xl mx-auto mb-16 transition-all duration-700 delay-100",
            mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          )}>
            <div className="border border-border bg-card p-6 md:p-8">
              <div className="flex items-center gap-3 mb-4">
                <FileJson className="w-5 h-5 text-primary" strokeWidth={1.5} />
                <span className="font-mono text-sm text-muted-foreground">profile.pcp.json</span>
                <span className="ml-auto text-xs font-mono text-primary bg-primary/10 px-2 py-0.5">Valid</span>
              </div>
              <pre className="font-mono text-sm text-muted-foreground overflow-x-auto leading-relaxed">
{`{
  "pcp": "1.0.0",
  "id": "pcp_entity_001",
  "personality": {
    "voice": { "tone": "casual-technical", "formality": 0.35, "humor": 0.6 },
    "patterns": { "sentence_length": { "mean": 12.4 }, "emoji_usage": "medium" },
    "domains": [{ "name": "TypeScript", "confidence": 0.92 }],
    "values": [{ "name": "open-source", "sentiment": "positive" }]
  }
}`}
              </pre>
            </div>
          </div>

          {/* What It Is */}
          <div className={cn(
            "grid md:grid-cols-3 gap-6 mb-16 transition-all duration-700 delay-200",
            mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          )}>
            {[
              {
                icon: FileJson,
                title: 'File Format',
                desc: 'JSON schema for personality data.'
              },
              {
                icon: Shield,
                title: 'Sovereign',
                desc: 'Your data, no lock-in.'
              },
              {
                icon: Layers,
                title: 'Universal',
                desc: 'Works with any AI system.'
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="border border-border bg-card/50 p-6 group hover:border-primary/30 transition-colors">
                <Icon className="w-5 h-5 text-primary mb-4" strokeWidth={1.5} />
                <h3 className="font-display font-medium text-foreground mb-2">{title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>

          {/* Footer Links Hook */}
          <div className={cn(
            "text-center mb-16 transition-all duration-700 delay-300",
            mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          )}>
            <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-mono text-muted-foreground/80">
              <a
                href="https://github.com/pcp-protocol/pcp-protocol"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-primary transition-colors"
              >
                <Github className="w-3 h-3" />
                GitHub
              </a>
              <span className="text-muted-foreground/30">·</span>
              <Link
                href="/white-paper"
                className="inline-flex items-center gap-1.5 hover:text-primary transition-colors"
              >
                <BookOpen className="w-3 h-3" />
                White Paper
              </Link>
            </div>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  )
}
