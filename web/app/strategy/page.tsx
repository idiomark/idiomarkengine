'use client'

import { cn } from '@/lib/utils'
import { Navigation } from "@/components/navigation"
import { GridFade } from "@/components/grid-fade"
import { Shield, Lock, Users, TrendingUp, AlertTriangle, Check, X, ArrowRight } from 'lucide-react'
import Link from 'next/link'

// Competitor data
const majorPlayers = [
  { company: 'OpenAI', product: 'Custom GPTs', users: '100M+', model: 'Subscription + API', canBuild: false },
  { company: 'Anthropic', product: 'Claude Projects', users: '20M+', model: 'Subscription', canBuild: false },
  { company: 'Character.AI', product: 'Characters', users: '20M+', model: 'Subscription', canBuild: false },
  { company: 'Google', product: 'Gemini', users: '50M+', model: 'Ads + Cloud', canBuild: false },
  { company: 'Meta', product: 'AI Studio', users: '100M+', model: 'Ads + Engagement', canBuild: false },
  { company: 'Replika', product: 'Companions', users: '2M+', model: 'Subscription', canBuild: false },
]

const openSource = [
  { project: 'Silly Tavern', format: 'JSON-based', portable: 'Partial', interoperable: false },
  { project: 'TavernAI', format: 'JSON-based', portable: 'Partial', interoperable: false },
  { project: 'Oobabooga', format: 'Various', portable: 'No', interoperable: false },
  { project: 'KoboldAI', format: 'JSON-based', portable: 'Partial', interoperable: false },
]

const whyCantBuild = [
  {
    title: 'The Revenue Problem',
    icon: TrendingUp,
    description: 'Portability increases churn 5x. No rational company cuts revenue 70-80%.',
  },
  {
    title: 'The Network Effect Problem',
    icon: Users,
    description: 'Lock-in reinforces revenue. Portability breaks the loop.',
  },
  {
    title: "The Prisoner's Dilemma",
    icon: Shield,
    description: 'If one builds, they lose. If both build, both lose. Status quo wins.',
  },
  {
    title: "The Innovator's Dilemma",
    icon: Lock,
    description: 'Incumbents protect $10B+ valuations. They can\'t cannibalize themselves.',
  },
]

const historicalPrecedent = [
  { industry: 'Email', incumbent: 'AOL walled garden', solution: 'SMTP/open standards', outcome: 'AOL died' },
  { industry: 'Social', incumbent: 'Facebook walled garden', solution: 'ActivityPub', outcome: 'Growing alternative' },
  { industry: 'Messaging', incumbent: 'Carrier lock-in', solution: 'WhatsApp/Signal', outcome: 'Carriers lost' },
  { industry: 'Maps', incumbent: 'Garmin/TomTom paid', solution: 'Google/OSM free', outcome: 'Paid died' },
  { industry: 'AI Personality', incumbent: 'OpenAI/Character.AI', solution: 'Idiomark', outcome: '???' },
]

export default function StrategyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background relative">
      <div className="grain-overlay" />
      <Navigation />

      <main className="flex-1 pt-20 md:pt-24">
        <GridFade position="top" />
        <div className="h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

        <div className="relative max-w-5xl mx-auto px-6 py-12 md:py-16">
          {/* Header */}
          <div className="mb-16">
            <div className="flex items-center gap-3 mb-4">
              <span className="font-mono text-xs text-amber-600 dark:text-amber-500 uppercase tracking-wider">Strategic Analysis</span>
              <span className="text-muted-foreground/30">·</span>
              <span className="font-mono text-xs text-muted-foreground/50">2026-02-18</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-display font-light text-foreground mb-6">
              Why Idiomark Wins
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl">
              Incumbents can&apos;t build this. Only an independent protocol can be the identity layer.
            </p>
          </div>

          {/* Core Thesis */}
          <section className="mb-16">
            <div className="border-l-2 border-primary/50 pl-6 py-4">
              <p className="text-xl md:text-2xl font-display font-light text-foreground leading-relaxed">
                Portability and lock-in are mutually exclusive.
              </p>
              <p className="text-lg text-muted-foreground mt-2">
                Companies built on lock-in cannot build portability without cannibalizing themselves.
              </p>
            </div>
          </section>

          {/* Major Players Table */}
          <section className="mb-16">
            <h2 className="font-mono text-xs uppercase tracking-wider text-muted-foreground mb-6">
              Major Players
            </h2>
            <div className="border border-border/50 overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border/50 bg-muted/20">
                    <th className="text-left font-mono text-xs uppercase tracking-wider text-muted-foreground px-4 py-3">Company</th>
                    <th className="text-left font-mono text-xs uppercase tracking-wider text-muted-foreground px-4 py-3">Product</th>
                    <th className="text-left font-mono text-xs uppercase tracking-wider text-muted-foreground px-4 py-3 hidden md:table-cell">Users</th>
                    <th className="text-center font-mono text-xs uppercase tracking-wider text-muted-foreground px-4 py-3">Can Build?</th>
                  </tr>
                </thead>
                <tbody>
                  {majorPlayers.map((player, i) => (
                    <tr key={player.company} className={cn(
                      "border-b border-border/30 last:border-0",
                      i % 2 === 0 ? 'bg-card/50' : 'bg-transparent'
                    )}>
                      <td className="px-4 py-3 font-medium text-foreground">{player.company}</td>
                      <td className="px-4 py-3 text-muted-foreground">{player.product}</td>
                      <td className="px-4 py-3 text-muted-foreground/60 hidden md:table-cell">{player.users}</td>
                      <td className="px-4 py-3 text-center">
                        <X className="w-4 h-4 text-red-500/60 mx-auto" strokeWidth={2} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Why They Can't Build */}
          <section className="mb-16">
            <h2 className="font-mono text-xs uppercase tracking-wider text-muted-foreground mb-6">
              Why Incumbents Can&apos;t Build This
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              {whyCantBuild.map((item) => (
                <div key={item.title} className="border border-border/50 p-6 bg-card/30">
                  <div className="flex items-center gap-3 mb-3">
                    <item.icon className="w-4 h-4 text-primary/60" strokeWidth={1.5} />
                    <h3 className="font-mono text-sm uppercase tracking-wider text-foreground">
                      {item.title}
                    </h3>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Replika Case Study */}
          <section className="mb-16">
            <h2 className="font-mono text-xs uppercase tracking-wider text-muted-foreground mb-6">
              The Replika Case Study
            </h2>
            <div className="border border-amber-600/30 bg-amber-600/5 p-6 md:p-8">
              <div className="flex items-center gap-2 mb-4">
                <AlertTriangle className="w-4 h-4 text-amber-600" strokeWidth={1.5} />
                <span className="font-mono text-xs uppercase tracking-wider text-amber-600">What Happened</span>
              </div>
              <div className="space-y-3 text-muted-foreground">
                <p>2023: Replika changes AI behavior due to Italian regulator</p>
                <p className="text-foreground font-medium">&ldquo;My friend is gone. They killed her.&rdquo;</p>
                <p>Users had 14+ months average relationship. No way to export companion.</p>
                <p className="text-muted-foreground/70">Result: Total loss, no recourse, class action.</p>
              </div>
              <div className="mt-6 pt-6 border-t border-amber-600/20">
                <p className="text-sm text-muted-foreground">
                  <span className="text-foreground font-medium">With Idiomark:</span> User exports personality → finds alternative → relationship continues.
                </p>
              </div>
            </div>
          </section>

          {/* Historical Precedent */}
          <section className="mb-16">
            <h2 className="font-mono text-xs uppercase tracking-wider text-muted-foreground mb-6">
              Historical Precedent
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border/50">
                    <th className="text-left font-mono text-xs uppercase tracking-wider text-muted-foreground px-4 py-2">Industry</th>
                    <th className="text-left font-mono text-xs uppercase tracking-wider text-muted-foreground px-4 py-2">Incumbent Refused</th>
                    <th className="text-left font-mono text-xs uppercase tracking-wider text-muted-foreground px-4 py-2">Independent Solution</th>
                    <th className="text-left font-mono text-xs uppercase tracking-wider text-muted-foreground px-4 py-2">Outcome</th>
                  </tr>
                </thead>
                <tbody>
                  {historicalPrecedent.map((row, i) => (
                    <tr key={row.industry} className={cn(
                      "border-b border-border/30 last:border-0",
                      row.industry === 'AI Personality' ? 'bg-primary/5' : (i % 2 === 0 ? 'bg-card/30' : 'bg-transparent')
                    )}>
                      <td className="px-4 py-3 text-muted-foreground">{row.industry}</td>
                      <td className="px-4 py-3 text-muted-foreground/70">{row.incumbent}</td>
                      <td className={cn(
                        "px-4 py-3",
                        row.industry === 'AI Personality' ? 'text-primary font-medium' : 'text-muted-foreground/70'
                      )}>{row.solution}</td>
                      <td className={cn(
                        "px-4 py-3",
                        row.industry === 'AI Personality' ? 'text-primary/70' : 'text-muted-foreground/50'
                      )}>{row.outcome}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* The Moat */}
          <section className="mb-16">
            <h2 className="font-mono text-xs uppercase tracking-wider text-muted-foreground mb-6">
              The Moat
            </h2>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="border border-primary/20 p-5">
                <h3 className="font-mono text-xs uppercase tracking-wider text-foreground mb-2">Business Model</h3>
                <p className="text-sm text-muted-foreground/70">Incumbents can&apos;t copy without destroying revenue.</p>
              </div>
              <div className="border border-primary/20 p-5">
                <h3 className="font-mono text-xs uppercase tracking-wider text-foreground mb-2">Network Effect</h3>
                <p className="text-sm text-muted-foreground/70">First protocol to gain adoption wins.</p>
              </div>
              <div className="border border-primary/20 p-5">
                <h3 className="font-mono text-xs uppercase tracking-wider text-foreground mb-2">Brand Position</h3>
                <p className="text-sm text-muted-foreground/70">&ldquo;The open standard&rdquo; vs &ldquo;the walled gardens.&rdquo;</p>
              </div>
            </div>
          </section>

          {/* The Pitch */}
          <section className="mb-16">
            <div className="border-l-2 border-primary/50 pl-6 py-4">
              <p className="text-lg md:text-xl font-display font-light text-foreground leading-relaxed">
                Every AI personality company is building walled gardens. They can&apos;t build bridges — it would undermine their business.
              </p>
              <p className="text-lg text-muted-foreground mt-4">
                Idiomark is the only organization that can and will build the identity layer for AI.
              </p>
            </div>
          </section>

          {/* CTA */}
          <section className="text-center">
            <Link
              href="/download"
              className="inline-flex items-center gap-3 px-8 py-4 bg-primary text-primary-foreground font-mono text-sm uppercase tracking-wider hover:bg-foreground hover:text-primary transition-all duration-300"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </Link>
          </section>
        </div>
      </main>

      {/* Visual closure */}
      <div className="h-24 relative">
        <GridFade position="bottom" />
      </div>
    </div>
  )
}
