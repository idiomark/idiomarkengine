'use client'

/**
 * Community Forum Page
 *
 * Matches the "Digital Archaeology" aesthetic of the homepage.
 * Serves as a fallback when the forum service isn't running.
 */

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { MessageCircle, ExternalLink, Construction } from 'lucide-react'

// GitHub icon SVG
function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
    </svg>
  )
}

const features = [
  { label: 'Personality-based matchmaking', desc: 'Find people who think like you' },
  { label: 'Topic channels', desc: 'Aligned with Idiomark domains' },
  { label: 'Reputation system', desc: 'Earn achievements for contributions' },
  { label: 'Real-time chat', desc: 'WebSocket-powered discussions' },
]

export default function CommunityPage() {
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
        {/* Hero Section */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 archive-grid opacity-20" />
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

          <div className="relative max-w-4xl mx-auto px-6 py-20 md:py-32">
            {/* Icon */}
            <div
              className={cn(
                "flex justify-center mb-8 transition-all duration-700",
                mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              )}
            >
              <div className="w-16 h-16 border border-primary/40 flex items-center justify-center">
                <MessageCircle className="w-7 h-7 text-primary" strokeWidth={1.5} />
              </div>
            </div>

            {/* Headline */}
            <h1
              className={cn(
                "text-4xl md:text-5xl lg:text-6xl font-display font-light text-foreground mb-4 leading-[1.05] tracking-tight text-center transition-all duration-700 delay-100",
                mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              )}
            >
              Community
              <span className="text-primary italic"> Forum</span>
            </h1>

            {/* Status */}
            <div
              className={cn(
                "flex items-center justify-center gap-2 mb-6 transition-all duration-700 delay-200",
                mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              )}
            >
              <Construction className="w-4 h-4 text-muted-foreground" strokeWidth={1.5} />
              <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground">Coming Soon</span>
            </div>

            {/* Description */}
            <p
              className={cn(
                "text-base md:text-lg text-muted-foreground max-w-lg mx-auto leading-relaxed text-center mb-10 font-light transition-all duration-700 delay-300",
                mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              )}
            >
              The Idiomark Community Forum is in development.
              Connect with us on GitHub for updates and discussions.
            </p>

            {/* CTAs */}
            <div
              className={cn(
                "flex flex-wrap justify-center gap-3 transition-all duration-700 delay-400",
                mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              )}
            >
              <a
                href="https://github.com/idiomark/idiomarkengine/discussions"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground font-mono text-xs uppercase tracking-wider hover:bg-accent transition-colors"
              >
                <GitHubIcon className="w-4 h-4" />
                GitHub Discussions
                <ExternalLink className="w-3 h-3" strokeWidth={1.5} />
              </a>

              <Link
                href="/dev"
                className="inline-flex items-center gap-2 px-5 py-2.5 border border-border text-muted-foreground font-mono text-xs uppercase tracking-wider hover:border-primary/40 hover:text-foreground transition-colors"
              >
                Developer Hub
              </Link>
            </div>
          </div>
        </section>

        {/* Features Preview */}
        <section
          className={cn(
            "border-t border-border/50 transition-all duration-700 delay-500",
            mounted ? "opacity-100" : "opacity-0"
          )}
        >
          <div className="max-w-4xl mx-auto px-6 py-12 md:py-16">
            <div className="mb-8">
              <h2 className="font-mono text-[10px] text-muted-foreground uppercase tracking-wider mb-2">What to Expect</h2>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {features.map((feature) => (
                <div
                  key={feature.label}
                  className="flex items-start gap-4 p-4 bg-muted/20 border border-border/30 hover:border-primary/20 transition-colors"
                >
                  <span className="w-1 h-1 bg-primary rounded-full mt-2 flex-shrink-0" />
                  <div>
                    <p className="text-sm text-foreground mb-1">{feature.label}</p>
                    <p className="text-xs text-muted-foreground">{feature.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
