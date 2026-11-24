'use client'

/**
 * Developer Hub Page (/dev)
 *
 * Minimal, refined developer hub for Idiomark.
 * Features: Hero, Activity Feed, Metrics, Contributor Spotlight.
 * Matches the "Digital Archaeology" aesthetic of the homepage.
 */

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import {
  Trophy,
  Sparkles,
  GitBranch,
  Star,
  Activity,
  BookOpen,
  Terminal,
  ArrowRight,
} from 'lucide-react'

// GitHub icon SVG
function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
    </svg>
  )
}

// Types for API data
interface Metrics {
  profilesCreated: number
  adaptersBuilt: number
  contributors: number
  forumPosts: number
}

interface ActivityItem {
  id: string
  type: 'bounty_claimed' | 'idiomark_created' | 'pep_proposed' | 'hall_of_fame' | 'forum_post'
  user: string
  title: string
  points: number
  time: string
}

interface Spotlight {
  username: string
  bountiesCompleted: number
  adaptersBuilt: number
  quote: string
}

// Fallback mock data (used when API fails)
const fallbackMetrics: Metrics = {
  profilesCreated: 2847,
  adaptersBuilt: 59,
  contributors: 142,
  forumPosts: 12450,
}

const fallbackActivity: ActivityItem[] = [
  { id: '1', type: 'bounty_claimed', user: 'devuser', title: 'Completed bounty #42 - Discord Adapter', points: 50, time: '5 min ago' },
  { id: '2', type: 'idiomark_created', user: 'alice', title: 'Created a .idiomark profile from Twitter', points: 10, time: '12 min ago' },
  { id: '3', type: 'pep_proposed', user: 'bob', title: 'PEP-007: "Binary Format V2" proposed', points: 25, time: '1 hr ago' },
  { id: '4', type: 'hall_of_fame', user: 'charlie', title: 'Added to Hall of Fame', points: 100, time: '2 hrs ago' },
  { id: '5', type: 'forum_post', user: 'diana', title: '"Best practices for gaming profiles?"', points: 5, time: '3 hrs ago' },
]

const fallbackSpotlight: Spotlight = {
  username: 'tophacker',
  bountiesCompleted: 23,
  adaptersBuilt: 5,
  quote: 'Building the future of identity, one adapter at a time.',
}

export default function DevHubPage() {
  const [mounted, setMounted] = useState(false)
  const [metrics, setMetrics] = useState<Metrics>(fallbackMetrics)
  const [activity, setActivity] = useState<ActivityItem[]>(fallbackActivity)
  const [spotlight, setSpotlight] = useState<Spotlight>(fallbackSpotlight)
  const [loading, setLoading] = useState(true)

  // Fetch data from APIs on mount
  useEffect(() => {
    const timer = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(timer)
  }, [])

  useEffect(() => {
    async function fetchDevData() {
      setLoading(true)
      try {
        // Fetch all data in parallel
        const [metricsRes, activityRes, spotlightRes] = await Promise.all([
          fetch('/api/dev/metrics').catch(() => null),
          fetch('/api/dev/activity').catch(() => null),
          fetch('/api/dev/spotlight').catch(() => null),
        ])

        // Process metrics
        if (metricsRes?.ok) {
          const data = await metricsRes.json()
          setMetrics(data)
        }

        // Process activity
        if (activityRes?.ok) {
          const data = await activityRes.json()
          setActivity(data)
        }

        // Process spotlight
        if (spotlightRes?.ok) {
          const data = await spotlightRes.json()
          setSpotlight(data)
        }
      } catch (error) {
        console.error('Error fetching dev data:', error)
        // Keep fallback data on error
      } finally {
        setLoading(false)
      }
    }

    fetchDevData()
  }, [])

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'bounty_claimed': return <Trophy className="w-3.5 h-3.5 text-accent" strokeWidth={1.5} />
      case 'idiomark_created': return <Sparkles className="w-3.5 h-3.5 text-primary" strokeWidth={1.5} />
      case 'pep_proposed': return <GitBranch className="w-3.5 h-3.5 text-muted-foreground" strokeWidth={1.5} />
      case 'hall_of_fame': return <Star className="w-3.5 h-3.5 text-primary" strokeWidth={1.5} />
      case 'forum_post': return <Activity className="w-3.5 h-3.5 text-muted-foreground" strokeWidth={1.5} />
      default: return <Activity className="w-3.5 h-3.5 text-muted-foreground" strokeWidth={1.5} />
    }
  }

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

          <div className="relative max-w-4xl mx-auto px-6 py-16 md:py-24">
            {/* Badge */}
            <div
              className={cn(
                "inline-flex items-center gap-2 px-3 py-1.5 bg-primary/5 border border-primary/20 mb-8 transition-all duration-700",
                mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              )}
            >
              <Sparkles className="w-3 h-3 text-primary" strokeWidth={1.5} />
              <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-primary">Developer Preview</span>
            </div>

            {/* Headline */}
            <h1
              className={cn(
                "text-4xl md:text-5xl lg:text-6xl font-display font-light text-foreground mb-6 leading-[1.05] tracking-tight transition-all duration-700 delay-100",
                mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              )}
            >
              Build the future of
              <br />
              <span className="text-primary italic">identity</span>
            </h1>

            {/* Subheadline */}
            <p
              className={cn(
                "text-base md:text-lg text-muted-foreground max-w-xl leading-relaxed mb-10 font-light transition-all duration-700 delay-200",
                mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              )}
            >
              Standardized personality profiles for AI personalization.
              Open source. Privacy-first. Community-driven.
            </p>

            {/* CTAs */}
            <div
              className={cn(
                "flex flex-wrap gap-3 transition-all duration-700 delay-300",
                mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              )}
            >
              <Link
                href="/dev/learn"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground font-mono text-xs uppercase tracking-wider hover:bg-accent transition-colors"
              >
                <BookOpen className="w-4 h-4" strokeWidth={1.5} />
                Start Learning
              </Link>
              <a
                href="https://github.com/idiomark/idiomarkengine"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 border border-border text-muted-foreground font-mono text-xs uppercase tracking-wider hover:border-primary/40 hover:text-foreground transition-colors"
              >
                <GitHubIcon className="w-4 h-4" />
                GitHub
              </a>
            </div>
          </div>
        </section>

        {/* Metrics */}
        <section
          className={cn(
            "border-t border-border/50 transition-all duration-700 delay-400",
            mounted ? "opacity-100" : "opacity-0"
          )}
        >
          <div className="max-w-4xl mx-auto px-6 py-10">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
              <MetricCard value={metrics.profilesCreated.toLocaleString()} label="Profiles" />
              <MetricCard value={metrics.adaptersBuilt.toString()} label="Adapters" />
              <MetricCard value={metrics.contributors.toString()} label="Contributors" />
              <MetricCard value={metrics.forumPosts.toLocaleString()} label="Posts" />
            </div>
          </div>
        </section>

        {/* Main Content */}
        <section
          className={cn(
            "transition-all duration-700 delay-500",
            mounted ? "opacity-100" : "opacity-0"
          )}
        >
          <div className="absolute -top-px left-1/2 -translate-x-1/2 w-32 h-px bg-gradient-to-r from-transparent via-border to-transparent" />

          <div className="max-w-4xl mx-auto px-6 py-12 md:py-16">
            <div className="grid lg:grid-cols-5 gap-8 lg:gap-12 items-start">
              {/* Activity Feed - 3 cols */}
              <div className="lg:col-span-3">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 border border-primary/40 flex items-center justify-center">
                      <Activity className="w-3 h-3 text-primary" strokeWidth={1.5} />
                    </div>
                    <div>
                      <h2 className="font-display text-base font-light">Live Activity</h2>
                      <p className="font-mono text-[10px] text-muted-foreground uppercase tracking-wider">Community Feed</p>
                    </div>
                  </div>
                  <Link href="/community" className="font-mono text-xs text-muted-foreground hover:text-primary transition-colors">
                    View All →
                  </Link>
                </div>

                <div className="space-y-2">
                  {activity.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start gap-3 p-3 bg-muted/20 border border-border/30 hover:border-primary/20 transition-colors"
                    >
                      <div className="mt-0.5">{getActivityIcon(item.type)}</div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm">
                          <span className="text-primary">@{item.user}</span>{' '}
                          <span className="text-muted-foreground">{item.title}</span>
                        </p>
                        <p className="font-mono text-[10px] text-muted-foreground/60 mt-1">{item.time}</p>
                      </div>
                      {item.points > 0 && (
                        <span className="font-mono text-[10px] text-accent">+{item.points}</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Sidebar - 2 cols */}
              <div className="lg:col-span-2 space-y-6">
                {/* Spotlight */}
                <div className="p-5 border border-primary/30 bg-primary/5">
                  <div className="flex items-center gap-2 mb-4">
                    <Trophy className="w-4 h-4 text-primary" strokeWidth={1.5} />
                    <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Spotlight</span>
                  </div>

                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 border border-primary/40 flex items-center justify-center">
                      <span className="font-display text-lg text-primary">{spotlight.username[0].toUpperCase()}</span>
                    </div>
                    <div>
                      <p className="font-display text-base">@{spotlight.username}</p>
                      <p className="font-mono text-[10px] text-muted-foreground">This Week</p>
                    </div>
                  </div>

                  <div className="flex gap-6 mb-4">
                    <div>
                      <p className="font-display text-xl text-primary">{spotlight.bountiesCompleted}</p>
                      <p className="font-mono text-[10px] text-muted-foreground uppercase">Bounties</p>
                    </div>
                    <div>
                      <p className="font-display text-xl text-accent">{spotlight.adaptersBuilt}</p>
                      <p className="font-mono text-[10px] text-muted-foreground uppercase">Adapters</p>
                    </div>
                  </div>

                  <p className="text-sm text-muted-foreground italic mb-4">"{spotlight.quote}"</p>

                  <Link href="/hall-of-fame" className="font-mono text-xs text-primary hover:underline">
                    View Hall of Fame →
                  </Link>
                </div>

                {/* Quick Links */}
                <div className="p-5 border border-border/50">
                  <h3 className="font-display text-sm mb-4">Quick Start</h3>
                  <div className="space-y-2">
                    <QuickLink icon={<Terminal className="w-3.5 h-3.5" strokeWidth={1.5} />} label="CLI Quickstart" href="/docs/cli" />
                    <QuickLink icon={<BookOpen className="w-3.5 h-3.5" strokeWidth={1.5} />} label="Format Spec" href="/docs/spec" />
                    <QuickLink icon={<Sparkles className="w-3.5 h-3.5" strokeWidth={1.5} />} label="Build Adapter" href="/docs/adapters" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Learn Section */}
        <section
          className={cn(
            "border-t border-border/50 transition-all duration-700 delay-600",
            mounted ? "opacity-100" : "opacity-0"
          )}
        >
          <div className="max-w-4xl mx-auto px-6 py-12 md:py-16">
            <div className="mb-8">
              <h2 className="font-display text-2xl md:text-3xl font-light mb-2">
                Start <span className="text-primary italic">building</span>
              </h2>
              <p className="text-sm text-muted-foreground">Learn how to create, manage, and use Idiomark profiles</p>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <LearnCard
                title="Create Your First .idiomark"
                description="Generate your personality profile from social media."
                duration="10 min"
                href="/dev/learn/first-idiomark"
              />
              <LearnCard
                title="Personality Dimensions"
                description="Deep dive into the 5 core dimensions of a Idiomark profile."
                duration="15 min"
                href="/dev/learn/dimensions"
              />
              <LearnCard
                title="Build an Adapter"
                description="Extract personality from any platform."
                duration="45 min"
                href="/dev/learn/adapters"
              />
            </div>

            <div className="mt-8">
              <Link
                href="/dev/learn"
                className="inline-flex items-center gap-2 font-mono text-xs text-muted-foreground hover:text-primary transition-colors"
              >
                View All Tutorials
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}

// Component: Metric Card
function MetricCard({ value, label }: { value: string; label: string }) {
  return (
    <div className="text-center">
      <p className="font-display text-2xl md:text-3xl font-light text-primary mb-1">{value}</p>
      <p className="font-mono text-[10px] text-muted-foreground uppercase tracking-wider">{label}</p>
    </div>
  )
}

// Component: Quick Link
function QuickLink({ icon, label, href }: { icon: React.ReactNode; label: string; href: string }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 p-2 hover:bg-primary/5 transition-colors group"
    >
      <span className="text-muted-foreground group-hover:text-primary transition-colors">{icon}</span>
      <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">{label}</span>
    </Link>
  )
}

// Component: Learn Card
function LearnCard({ title, description, duration, href }: { title: string; description: string; duration: string; href: string }) {
  return (
    <Link
      href={href}
      className="block p-4 border border-border/50 hover:border-primary/30 transition-colors group"
    >
      <p className="font-mono text-[10px] text-muted-foreground mb-2">{duration}</p>
      <h3 className="font-display text-sm mb-1 group-hover:text-primary transition-colors">{title}</h3>
      <p className="text-xs text-muted-foreground">{description}</p>
    </Link>
  )
}
