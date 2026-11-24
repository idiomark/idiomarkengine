'use client'

import { useState, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { Sparkles, Check, ArrowRight, Users } from "lucide-react"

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
      <div className="relative overflow-hidden rounded-lg bg-gradient-to-br from-[#1A1D23] to-[#15181E] border border-[#4A4538]">
        <div className="p-6 md:p-8 animate-pulse">
          <div className="h-8 w-3/4 bg-[#2F343D] rounded mb-4" />
          <div className="h-10 w-full bg-[#2F343D] rounded" />
        </div>
      </div>
    )
  }

  return (
    <div className="relative overflow-hidden">
      {/* Decorative corner elements - archival stamp aesthetic */}
      <div className="absolute top-0 right-0 w-32 h-32 pointer-events-none opacity-20">
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <circle cx="100" cy="0" r="80" stroke="currentColor" strokeWidth="0.5" fill="none" className="text-[#C9A86C]" />
          <circle cx="100" cy="0" r="60" stroke="currentColor" strokeWidth="0.3" fill="none" className="text-[#C9A86C]" />
        </svg>
      </div>

      {/* Main card */}
      <div className="relative rounded-lg bg-gradient-to-br from-[#1A1D23] via-[#1E2126] to-[#1A1D23] border border-[#4A4538] overflow-hidden">
        {/* Top accent line - gold foil effect */}
        <div className="h-[2px] bg-gradient-to-r from-transparent via-[#C9A86C] to-transparent" />

        <div className="p-6 md:p-8">
          {/* Badge + Counter Row */}
          <div className="flex flex-wrap items-center gap-3 mb-6">
            {/* Early Access Badge */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-sm bg-[#C9A86C]/10 border border-[#C9A86C]/30">
              <Sparkles className="w-3.5 h-3.5 text-[#C9A86C]" />
              <span className="text-xs font-medium tracking-wider uppercase text-[#C9A86C]">
                Early Access
              </span>
            </div>

            {/* Counter with FOMO */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-sm bg-[#2F343D]/50 border border-[#4A4538]/50">
              <Users className="w-3.5 h-3.5 text-[#8B919A]" />
              <span className="text-xs text-[#8B919A]">
                <span className="font-semibold text-[#D4A574]">{waitlistCount.toLocaleString()}</span>
                {' '}on the list
              </span>
            </div>
          </div>

          {/* Headline */}
          <h3 className="text-xl md:text-2xl font-semibold text-[#F5F1E8] mb-3">
            {headline}
          </h3>

          {/* Benefits */}
          <ul className="space-y-2 mb-6">
            {benefits.map((benefit, i) => (
              <li key={i} className="flex items-center gap-2.5 text-sm text-[#8B919A]">
                <span className="flex-shrink-0 w-4 h-4 rounded-full bg-[#C9A86C]/10 flex items-center justify-center">
                  <Check className="w-2.5 h-2.5 text-[#C9A86C]" />
                </span>
                {benefit}
              </li>
            ))}
          </ul>

          {/* Form or Success State */}
          {submitted ? (
            <div className="flex items-center gap-3 p-4 rounded-md bg-[#C9A86C]/10 border border-[#C9A86C]/30">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-[#C9A86C] flex items-center justify-center">
                <Check className="w-5 h-5 text-[#1A1D23]" />
              </div>
              <div>
                <p className="font-medium text-[#F5F1E8]">You&apos;re on the list!</p>
                <p className="text-sm text-[#8B919A]">We&apos;ll notify you when {featureLabels[feature]} launches.</p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="h-12 bg-[#15181E] border-[#4A4538] text-[#F5F1E8] placeholder:text-[#5C6370] focus:border-[#C9A86C] focus:ring-1 focus:ring-[#C9A86C] rounded-md"
                />
              </div>
              <Button
                type="submit"
                className="h-12 px-6 bg-[#C9A86C] hover:bg-[#D4A574] text-[#1A1D23] font-semibold rounded-md transition-all duration-200 hover:shadow-lg hover:shadow-[#C9A86C]/20 group"
              >
                Reserve My Spot
                <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </form>
          )}

          {/* Bottom note */}
          {!submitted && (
            <p className="mt-4 text-xs text-[#5C6370]">
              No spam. Unsubscribe anytime. We respect your inbox.
            </p>
          )}
        </div>

        {/* Decorative bottom border */}
        <div className="h-px bg-gradient-to-r from-transparent via-[#4A4538] to-transparent" />
      </div>
    </div>
  )
}
