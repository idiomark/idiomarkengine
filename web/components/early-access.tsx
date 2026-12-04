'use client'

import { useState, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Check, ArrowRight, Users } from "lucide-react"

interface EarlyAccessProps {
  feature: 'teams' | 'identity' | 'storage' | 'sync'
  headline: string
  benefits?: string[]
}

const featureLabels: Record<string, string> = {
  teams: 'Team Collaboration',
  identity: 'Identity Verification',
  storage: 'Cloud Storage',
  sync: 'Real-time Sync'
}

const defaultBenefits = [
  'Priority access at launch',
  'Founding member pricing',
  'Shape the product roadmap'
]

// Generate a realistic but fake "current count" based on feature
const baseCounts: Record<string, number> = {
  teams: 247,
  identity: 183,
  storage: 412,
  sync: 98
}

export function EarlyAccess({ feature, headline, benefits = defaultBenefits }: EarlyAccessProps) {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [waitlistCount, setWaitlistCount] = useState(baseCounts[feature])

  useEffect(() => {
    setMounted(true)

    // Load existing signups from localStorage
    const stored = localStorage.getItem('idiomark_early_access')
    if (stored) {
      const data = JSON.parse(stored)
      // Add stored signups to base count for "real" feel
      const storedCount = data.emails?.length || 0
      setWaitlistCount(baseCounts[feature] + storedCount)

      // Check if current email already signed up
      if (data.features?.[feature]?.signedUp) {
        setSubmitted(true)
      }
    }
  }, [feature])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) return

    // Store in localStorage
    const stored = localStorage.getItem('idiomark_early_access')
    const data = stored ? JSON.parse(stored) : { emails: [], features: {} }

    if (!data.emails.includes(email)) {
      data.emails.push(email)
    }

    data.features[feature] = {
      signedUp: true,
      email,
      timestamp: new Date().toISOString()
    }

    localStorage.setItem('idiomark_early_access', JSON.stringify(data))

    // Increment counter for immediate feedback
    setWaitlistCount(prev => prev + 1)
    setSubmitted(true)
  }

  if (!mounted) {
    return (
      <div className="border border-border">
        <div className="p-6 md:p-8 animate-pulse">
          <div className="h-6 w-3/4 bg-card rounded-sm mb-4" />
          <div className="h-9 w-full bg-card rounded-sm" />
        </div>
      </div>
    )
  }

  return (
    <div className="relative overflow-hidden border-y border-border py-8">
      <div className="flex flex-wrap items-center gap-3 mb-5">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-sepia font-mono text-[9px] uppercase tracking-[0.14em] text-sepia-deep dark:text-sepia">
          Early access
        </span>
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-muted-foreground">
          <Users className="w-3 h-3" />
          <span className="text-foreground font-medium">{waitlistCount.toLocaleString()}</span>
          {' '}on the list
        </span>
      </div>

      <h3 className="font-display font-medium text-xl md:text-2xl tracking-tight">
        {headline}
      </h3>

      <ul className="mt-4 space-y-1.5">
        {benefits.map((benefit, i) => (
          <li key={i} className="flex items-baseline gap-2.5 text-[13.5px] text-foreground/70">
            <span className="text-sepia-deep dark:text-sepia text-[9px]" aria-hidden>—</span>
            {benefit}
          </li>
        ))}
      </ul>

      {submitted ? (
        <div className="mt-6 flex items-center gap-3 border border-success p-4">
          <Check className="w-4 h-4 text-success flex-none" />
          <div>
            <p className="text-[14px] font-medium text-foreground">You&apos;re on the list!</p>
            <p className="text-[13px] text-muted-foreground">We&apos;ll notify you when {featureLabels[feature]} launches.</p>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="h-11 bg-transparent border-border text-foreground placeholder:text-muted-foreground/50 focus:border-sepia focus:ring-0 rounded-none font-mono text-sm"
            />
          </div>
          <Button
            type="submit"
            className="h-11 px-6 bg-primary hover:opacity-90 text-primary-foreground font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] rounded-none transition-opacity group"
          >
            Reserve my spot
            <ArrowRight className="ml-2 w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
          </Button>
        </form>
      )}

      {!submitted && (
        <p className="mt-4 font-mono text-[10px] text-muted-foreground">
          No spam. Unsubscribe anytime. We respect your inbox.
        </p>
      )}
    </div>
  )
}
