'use client'

import { useState, useEffect } from 'react'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import {
  MapPin, Clock, ChevronRight, Briefcase, Users, Globe,
  Heart, Coffee, DollarSign, Home, Zap, ArrowUpRight
} from 'lucide-react'

const openRoles = [
  {
    id: 'founding-engineer',
    title: 'Founding Engineer',
    department: 'Engineering',
    location: 'Remote',
    type: 'Full-time',
    description: 'Join as an early engineer shaping the core protocol and infrastructure.',
    tags: ['TypeScript', 'Rust', 'Protocol Design'],
  },
  {
    id: 'developer-advocate',
    title: 'Developer Advocate',
    department: 'Community',
    location: 'Remote',
    type: 'Full-time',
    description: 'Build relationships with developers and create educational content.',
    tags: ['Content', 'Community', 'Events'],
  },
  {
    id: 'protocol-researcher',
    title: 'Protocol Researcher',
    department: 'Research',
    location: 'Remote',
    type: 'Full-time',
    description: 'Research personality modeling techniques and validation methodologies.',
    tags: ['ML', 'Psychology', 'Research'],
  },
  {
    id: 'frontend-engineer',
    title: 'Frontend Engineer',
    department: 'Engineering',
    location: 'Remote',
    type: 'Full-time',
    description: 'Build beautiful, performant interfaces for the Idiomark ecosystem.',
    tags: ['React', 'Next.js', 'TypeScript'],
  },
]

const benefits = [
  { icon: DollarSign, title: 'Competitive Pay', desc: 'Top-of-market compensation' },
  { icon: Globe, title: 'Remote First', desc: 'Work from anywhere' },
  { icon: Heart, title: 'Health', desc: 'Medical, dental, vision' },
  { icon: Home, title: 'Home Office', desc: '$2,000 setup stipend' },
  { icon: Coffee, title: 'Unlimited PTO', desc: 'Take what you need' },
  { icon: Zap, title: 'Equity', desc: 'Meaningful ownership' },
]

const values = [
  {
    title: 'Open by Default',
    desc: 'We build in public. Our protocol is open source, our process is transparent, and we share our thinking openly.',
  },
  {
    title: 'Substance Over Hype',
    desc: 'We care about real utility, not marketing fluff. Every feature ships because it solves a real problem.',
  },
  {
    title: 'Thoughtful Speed',
    desc: 'We move fast but think deeply. Rushed code creates debt; deliberate code compounds value.',
  },
  {
    title: 'Elegant Simplicity',
    desc: 'The best solutions are simple. We iterate until things feel obvious, not until they feel complete.',
  },
]

export default function CareersPage() {
  const [mounted, setMounted] = useState(false)
  const [selectedDept, setSelectedDept] = useState<string>('all')

  useEffect(() => {
    setMounted(true)
  }, [])

  const departments = ['all', ...new Set(openRoles.map(r => r.department))]
  const filteredRoles = selectedDept === 'all'
    ? openRoles
    : openRoles.filter(r => r.department === selectedDept)

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="max-w-5xl mx-auto px-4 md:px-6 lg:px-8 pt-24 pb-16">
        {/* Header */}
        <header className={cn(
          'mb-16 transition-all duration-700',
          mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        )}>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
            <span className="font-mono text-[10px] text-primary uppercase tracking-[0.2em]">Careers</span>
          </div>

          <h1 className="text-3xl md:text-5xl font-display font-light text-foreground mb-6 tracking-tight">
            Build the future of<br />
            <span className="text-primary">digital identity</span>
          </h1>

          <p className="text-lg text-muted-foreground max-w-xl leading-relaxed">
            We're creating the open standard for portable AI personality. Join a small team with a big mission.
          </p>
        </header>

        {/* Stats */}
        <div className={cn(
          'flex flex-wrap gap-8 mb-16 pb-16 border-b border-border transition-all duration-700 delay-100',
          mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        )}>
          <div>
            <div className="text-3xl font-display text-foreground">12</div>
            <div className="font-mono text-xs text-muted-foreground mt-1">Team members</div>
          </div>
          <div>
            <div className="text-3xl font-display text-foreground">15+</div>
            <div className="font-mono text-xs text-muted-foreground mt-1">Countries</div>
          </div>
          <div>
            <div className="text-3xl font-display text-foreground">100%</div>
            <div className="font-mono text-xs text-muted-foreground mt-1">Remote</div>
          </div>
          <div>
            <div className="text-3xl font-display text-foreground">{openRoles.length}</div>
            <div className="font-mono text-xs text-muted-foreground mt-1">Open roles</div>
          </div>
        </div>

        {/* Open Roles */}
        <section className={cn(
          'mb-20 transition-all duration-700 delay-200',
          mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        )}>
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-display font-light">Open Positions</h2>
            <div className="flex gap-2">
              {departments.map(dept => (
                <button
                  key={dept}
                  type="button"
                  onClick={() => setSelectedDept(dept)}
                  className={cn(
                    'px-3 py-1.5 rounded-full font-mono text-xs capitalize transition-all',
                    selectedDept === dept
                      ? 'bg-primary/20 border border-primary/40 text-primary'
                      : 'bg-card border border-border text-muted-foreground hover:border-primary/30'
                  )}
                >
                  {dept}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {filteredRoles.map((role, index) => (
              <div
                key={role.id}
                className={cn(
                  'group p-5 bg-card border border-border rounded-xl transition-all hover:border-primary/30',
                  mounted && 'animate-fade-in'
                )}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-medium">{role.title}</h3>
                      <span className="px-2 py-0.5 bg-primary/10 text-primary text-[10px] font-mono rounded">
                        {role.department}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">{role.description}</p>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {role.location}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {role.type}
                      </span>
                      <div className="flex gap-2">
                        {role.tags.map(tag => (
                          <span key={tag} className="text-[10px] bg-muted px-2 py-0.5 rounded">{tag}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <Link
                    href={`mailto:careers@docs.idiomark.org?subject=Application: ${role.title}`}
                    className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground font-mono text-xs rounded-full hover:bg-primary/90 transition-colors whitespace-nowrap"
                  >
                    Apply
                    <ChevronRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Values */}
        <section className={cn(
          'mb-20 transition-all duration-700 delay-300',
          mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        )}>
          <h2 className="text-xl font-display font-light mb-8">How we work</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {values.map((value, index) => (
              <div
                key={value.title}
                className="p-6 bg-card border border-border rounded-xl"
              >
                <h3 className="font-medium mb-2">{value.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{value.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Benefits */}
        <section className={cn(
          'mb-20 transition-all duration-700 delay-400',
          mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        )}>
          <h2 className="text-xl font-display font-light mb-8">Benefits</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {benefits.map((benefit) => (
              <div
                key={benefit.title}
                className="p-5 bg-card border border-border rounded-xl hover:border-primary/30 transition-colors"
              >
                <benefit.icon className="w-5 h-5 text-primary mb-3" strokeWidth={1.5} />
                <h3 className="font-medium text-sm mb-1">{benefit.title}</h3>
                <p className="text-xs text-muted-foreground">{benefit.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <div className={cn(
          'text-center transition-all duration-700 delay-500',
          mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        )}>
          <p className="text-muted-foreground mb-6">
            Don't see a role that fits? Reach out anyway.
          </p>
          <a
            href="mailto:careers@docs.idiomark.org"
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground font-mono text-sm rounded-full hover:bg-primary/90 transition-colors"
          >
            <Briefcase className="w-4 h-4" />
            careers@docs.idiomark.org
          </a>
        </div>
      </main>

      <Footer />
    </div>
  )
}
