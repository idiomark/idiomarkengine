'use client'

/**
 * Developer Hub Page (/dev)
 *
 * React.dev-inspired developer hub for PCP Protocol.
 * Features: Hero, Activity Feed, Metrics, Contributor Spotlight.
 * Separate from main homepage to allow incremental development.
 */

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { Button } from '@/components/ui/button'
import {
  Zap,
  Users,
  Code2,
  MessageSquare,
  Trophy,
  ArrowRight,
  Sparkles,
  GitBranch,
  Star,
  Activity,
  BookOpen,
  Rocket,
  Terminal,
} from 'lucide-react'

// Mock data for the hub (will be replaced with real API calls)
const mockMetrics = {
  profilesCreated: 2847,
  adaptersBuilt: 59,
  contributors: 142,
  forumPosts: 12450,
}

const mockActivity = [
  {
    id: '1',
    type: 'bounty_claimed',
    user: 'devuser',
    title: 'Completed bounty #42 - Discord Adapter',
    points: 50,
    time: '5 minutes ago',
  },
  {
    id: '2',
    type: 'pcp_created',
    user: 'alice',
    title: 'Created a .pcp profile from Twitter',
    points: 10,
    time: '12 minutes ago',
  },
  {
    id: '3',
    type: 'pep_proposed',
    user: 'bob',
    title: 'NEW PEP-007: "Binary Format V2" proposed',
    points: 25,
    time: '1 hour ago',
  },
  {
    id: '4',
    type: 'hall_of_fame',
    user: 'charlie',
    title: 'Added to Hall of Fame (10 bounties completed)',
    points: 100,
    time: '2 hours ago',
  },
  {
    id: '5',
    type: 'forum_post',
    user: 'diana',
    title: 'Forum: "Best practices for gaming profiles?"',
    points: 5,
    time: '3 hours ago',
  },
]

const mockSpotlight = {
  username: 'tophacker',
  avatar: null,
  bountiesCompleted: 23,
  adaptersBuilt: 5,
  quote: 'Building the future of identity, one adapter at a time.',
}

export default function DevHubPage() {
  const [activity] = useState(mockActivity)
  const [metrics] = useState(mockMetrics)
  const [spotlight] = useState(mockSpotlight)

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'bounty_claimed':
        return <Trophy className="w-4 h-4 text-accent" />
      case 'pcp_created':
        return <Sparkles className="w-4 h-4 text-primary" />
      case 'pep_proposed':
        return <GitBranch className="w-4 h-4 text-blue-400" />
      case 'hall_of_fame':
        return <Star className="w-4 h-4 text-yellow-400" />
      case 'forum_post':
        return <MessageSquare className="w-4 h-4 text-green-400" />
      default:
        return <Activity className="w-4 h-4 text-muted-foreground" />
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main>
        {/* Hero Section */}
        <section className="relative py-24 px-4 overflow-hidden">
          {/* Background gradient */}
          <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />

          <div className="relative max-w-5xl mx-auto text-center">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 border border-primary/20 rounded-full mb-8">
              <Sparkles className="w-4 h-4 text-primary" />
              <span className="font-mono-display text-xs uppercase tracking-wider text-primary">
                Developer Preview
              </span>
            </div>

            {/* Title */}
            <h1 className="font-display text-5xl md:text-7xl font-light mb-6">
              Build the Future of{' '}
              <span className="italic text-primary">Identity</span>
            </h1>

            {/* Subtitle */}
            <p className="font-display text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
              Standardized personality profiles that AI can use to personalize responses.
              Open source. Privacy-first. Community-driven.
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap justify-center gap-4">
              <Button
                asChild
                className="bg-primary text-background hover:bg-accent font-mono-display text-sm px-8 py-6 rounded-lg archive-border hover-lift transition-all"
              >
                <Link href="/dev/learn">
                  <BookOpen className="w-5 h-5 mr-2" />
                  Start Learning
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="border-border/50 hover:bg-card/50 font-mono-display text-sm px-8 py-6 rounded-lg transition-all"
              >
                <Link href="/playground">
                  <Rocket className="w-5 h-5 mr-2" />
                  Try PCP Fun
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="border-border/50 hover:bg-card/50 font-mono-display text-sm px-8 py-6 rounded-lg transition-all"
              >
                <Link href="https://github.com/pcp-protocol" target="_blank">
                  <GitBranch className="w-5 h-5 mr-2" />
                  View on GitHub
                </Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Project Metrics */}
        <section className="py-12 px-4 border-y border-border/50 bg-card/30">
          <div className="max-w-5xl mx-auto">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <MetricCard
                value={metrics.profilesCreated.toLocaleString()}
                label="Profiles Created"
                icon={<Users className="w-6 h-6 text-primary" />}
              />
              <MetricCard
                value={metrics.adaptersBuilt.toString()}
                label="Adapters Built"
                icon={<Code2 className="w-6 h-6 text-accent" />}
              />
              <MetricCard
                value={metrics.contributors.toString()}
                label="Contributors"
                icon={<Zap className="w-6 h-6 text-yellow-400" />}
              />
              <MetricCard
                value={metrics.forumPosts.toLocaleString()}
                label="Forum Posts"
                icon={<MessageSquare className="w-6 h-6 text-green-400" />}
              />
            </div>
          </div>
        </section>

        {/* Main Content Grid */}
        <section className="py-16 px-4">
          <div className="max-w-5xl mx-auto">
            <div className="grid md:grid-cols-3 gap-8">
              {/* Activity Feed (2 cols) */}
              <div className="md:col-span-2">
                <div className="p-6 border-2 border-border/50 rounded-lg bg-card/30 aged-paper">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-primary/10 archive-border flex items-center justify-center">
                        <Activity className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <h2 className="font-display text-lg font-light">Live Activity</h2>
                        <p className="font-mono-display text-[10px] text-muted-foreground uppercase tracking-wider">
                          COMMUNITY_FEED
                        </p>
                      </div>
                    </div>
                    <Link
                      href="/community"
                      className="text-sm text-muted-foreground hover:text-primary transition-colors font-mono-display"
                    >
                      View All
                    </Link>
                  </div>

                  <div className="space-y-3">
                    {activity.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-start gap-3 p-3 bg-background/50 rounded-md border border-border/30 hover:border-primary/30 transition-colors"
                      >
                        <div className="mt-0.5">{getActivityIcon(item.type)}</div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm">
                            <span className="font-medium text-primary">@{item.user}</span>{' '}
                            <span className="text-muted-foreground">{item.title}</span>
                          </p>
                          <p className="font-mono-display text-[10px] text-muted-foreground mt-1">
                            {item.time}
                          </p>
                        </div>
                        {item.points > 0 && (
                          <span className="font-mono-display text-xs text-accent">
                            +{item.points}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                {/* Contributor Spotlight */}
                <div className="p-6 border-2 border-primary/30 rounded-lg bg-primary/5 aged-paper">
                  <div className="flex items-center gap-3 mb-4">
                    <Trophy className="w-5 h-5 text-yellow-400" />
                    <span className="font-mono-display text-xs uppercase tracking-wider text-muted-foreground">
                      Spotlight
                    </span>
                  </div>

                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-primary/20 archive-border flex items-center justify-center">
                      <span className="font-display text-xl text-primary">
                        {spotlight.username[0].toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="font-display text-lg">@{spotlight.username}</p>
                      <p className="font-mono-display text-[10px] text-muted-foreground">
                        This Week
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-4 mb-4">
                    <div>
                      <p className="font-display text-2xl text-primary">
                        {spotlight.bountiesCompleted}
                      </p>
                      <p className="font-mono-display text-[10px] text-muted-foreground uppercase">
                        Bounties
                      </p>
                    </div>
                    <div>
                      <p className="font-display text-2xl text-accent">
                        {spotlight.adaptersBuilt}
                      </p>
                      <p className="font-mono-display text-[10px] text-muted-foreground uppercase">
                        Adapters
                      </p>
                    </div>
                  </div>

                  <p className="text-sm text-muted-foreground italic">
                    "{spotlight.quote}"
                  </p>

                  <Link
                    href="/hall-of-fame"
                    className="block mt-4 text-center text-sm text-primary hover:underline font-mono-display"
                  >
                    View Hall of Fame
                  </Link>
                </div>

                {/* Quick Links */}
                <div className="p-6 border-2 border-border/50 rounded-lg bg-card/30">
                  <h3 className="font-display text-base mb-4">Quick Start</h3>
                  <div className="space-y-3">
                    <QuickLink
                      icon={<Terminal className="w-4 h-4" />}
                      label="CLI Quickstart"
                      href="/docs/cli"
                    />
                    <QuickLink
                      icon={<Code2 className="w-4 h-4" />}
                      label="Build an Adapter"
                      href="/docs/adapters"
                    />
                    <QuickLink
                      icon={<BookOpen className="w-4 h-4" />}
                      label="PCP Format Spec"
                      href="/docs/spec"
                    />
                    <QuickLink
                      icon={<MessageSquare className="w-4 h-4" />}
                      label="Join Discussion"
                      href="/community"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Learn Section Preview */}
        <section className="py-16 px-4 border-t border-border/50 bg-card/20">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-10">
              <h2 className="font-display text-3xl md:text-4xl font-light mb-4">
                Start <span className="italic text-primary">Building</span>
              </h2>
              <p className="font-display text-muted-foreground">
                Learn how to create, manage, and use PCP profiles
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              <LearnCard
                title="Create Your First .pcp File"
                description="Interactive guide to generating your personality profile from social media."
                difficulty="Beginner"
                duration="10 min"
                href="/dev/learn/first-pcp"
              />
              <LearnCard
                title="Understanding Personality Dimensions"
                description="Deep dive into the 5 core dimensions that make up a PCP profile."
                difficulty="Beginner"
                duration="15 min"
                href="/dev/learn/dimensions"
              />
              <LearnCard
                title="Build an Adapter"
                description="Create a custom adapter to extract personality from any platform."
                difficulty="Advanced"
                duration="45 min"
                href="/dev/learn/adapters"
              />
            </div>

            <div className="text-center mt-8">
              <Button
                asChild
                variant="outline"
                className="border-border/50 hover:bg-card/50 font-mono-display text-sm px-8 py-4 rounded-lg"
              >
                <Link href="/dev/learn">
                  View All Tutorials
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}

// Component: Metric Card
function MetricCard({
  value,
  label,
  icon,
}: {
  value: string
  label: string
  icon: React.ReactNode
}) {
  return (
    <div className="text-center">
      <div className="flex justify-center mb-2">{icon}</div>
      <p className="font-display text-3xl md:text-4xl font-light text-primary mb-1">
        {value}
      </p>
      <p className="font-mono-display text-[10px] text-muted-foreground uppercase tracking-wider">
        {label}
      </p>
    </div>
  )
}

// Component: Quick Link
function QuickLink({
  icon,
  label,
  href,
}: {
  icon: React.ReactNode
  label: string
  href: string
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 p-2 rounded-md hover:bg-primary/10 transition-colors group"
    >
      <span className="text-muted-foreground group-hover:text-primary transition-colors">
        {icon}
      </span>
      <span className="text-sm group-hover:text-primary transition-colors">{label}</span>
    </Link>
  )
}

// Component: Learn Card
function LearnCard({
  title,
  description,
  difficulty,
  duration,
  href,
}: {
  title: string
  description: string
  difficulty: string
  duration: string
  href: string
}) {
  const difficultyColor =
    difficulty === 'Beginner'
      ? 'text-green-400 bg-green-400/10'
      : 'text-accent bg-accent/10'

  return (
    <Link
      href={href}
      className="block p-6 border-2 border-border/50 rounded-lg bg-card/30 hover:border-primary/30 transition-all group"
    >
      <div className="flex items-center gap-2 mb-3">
        <span className={`font-mono-display text-[10px] uppercase tracking-wider px-2 py-1 rounded ${difficultyColor}`}>
          {difficulty}
        </span>
        <span className="font-mono-display text-[10px] text-muted-foreground">
          {duration}
        </span>
      </div>
      <h3 className="font-display text-lg mb-2 group-hover:text-primary transition-colors">
        {title}
      </h3>
      <p className="text-sm text-muted-foreground">{description}</p>
    </Link>
  )
}
