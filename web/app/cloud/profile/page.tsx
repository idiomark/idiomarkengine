'use client'

/**
 * Cloud Profile Page
 * View and edit your Idiomark personality profile
 */

import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { Download, Upload } from 'lucide-react'
import Link from 'next/link'

interface Profile {
  id: string
  name: string
  createdAt: string
  updatedAt: string
  personality: {
    voice?: { tone: string; formality: number; humor: number }
    domains?: { name: string; confidence: number }[]
    values?: { name: string; sentiment: string }[]
  }
}

function SectionKicker({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-mono text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground before:content-['—_'] before:text-sepia-deep dark:before:text-sepia">
      {children}
    </p>
  )
}

export default function ProfilePage() {
  const [mounted, setMounted] = useState(false)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [showRawJson, setShowRawJson] = useState(false)

  useEffect(() => {
    const timer = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(timer)
  }, [])

  useEffect(() => {
    // TODO: Fetch from /api/v1/profiles
    setTimeout(() => {
      setProfile({
        id: 'profile_001',
        name: 'Default Profile',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        personality: {
          voice: { tone: 'casual-technical', formality: 0.35, humor: 0.6 },
          domains: [
            { name: 'TypeScript', confidence: 0.92 },
            { name: 'System Design', confidence: 0.87 },
            { name: 'React', confidence: 0.85 }
          ],
          values: [
            { name: 'open-source', sentiment: 'positive' },
            { name: 'complexity', sentiment: 'negative' }
          ]
        }
      })
      setLoading(false)
    }, 500)
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="font-mono text-[11px] uppercase tracking-[0.15em] text-muted-foreground animate-pulse">Loading</p>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-[1152px] px-6 py-24">
        <div className={cn(
          "max-w-2xl transition-all duration-700",
          mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
        )}>
          <SectionKicker>No profile</SectionKicker>
          <h1 className="mt-3 font-display font-medium text-4xl tracking-tight">No profile found</h1>
          <p className="mt-5 text-[15px] leading-[1.62] text-muted-foreground">
            Create a profile by running the extract tool or uploading an existing profile.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-7">
            <Link
              href="/extract"
              className="font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-foreground border-b border-sepia pb-[5px] hover:text-sepia-deep transition-colors"
            >
              Create profile ↗
            </Link>
            <button type="button" className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground hover:text-sepia-deep transition-colors inline-flex items-center gap-2">
              <Upload className="w-3.5 h-3.5" />
              Upload profile
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-[1152px] px-6 pt-32 pb-24">
      <div className={cn(
        "transition-all duration-700",
        mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
      )}>
        {/* Header */}
        <div className="flex items-start justify-between mb-14">
          <div>
            <SectionKicker>Active profile</SectionKicker>
            <h1 className="mt-3 font-display font-medium text-4xl tracking-tight">
              {profile.name}
            </h1>
          </div>
          <div className="flex gap-2">
            <button className="p-2.5 border border-border hover:border-sepia transition-colors" title="Share">
              <Download className="w-4 h-4 text-muted-foreground" />
            </button>
            <button className="p-2.5 border border-border hover:border-sepia transition-colors" title="Download">
              <Download className="w-4 h-4 text-muted-foreground" />
            </button>
          </div>
        </div>

        {/* Voice Section */}
        {profile.personality.voice && (
          <section className="mb-14">
            <SectionKicker>Voice</SectionKicker>
            <div className="mt-6 grid md:grid-cols-3 gap-px bg-border border border-border">
              {[
                { label: 'Tone', value: profile.personality.voice.tone },
                { label: 'Formality', value: `${(profile.personality.voice.formality * 100).toFixed(0)}%` },
                { label: 'Humor', value: `${(profile.personality.voice.humor * 100).toFixed(0)}%` },
              ].map(({ label, value }) => (
                <div key={label} className="bg-background p-6">
                  <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                    {label}
                  </span>
                  <p className="font-display text-2xl font-medium mt-2">{value}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Domains Section */}
        {profile.personality.domains && profile.personality.domains.length > 0 && (
          <section className="mb-14">
            <SectionKicker>Domains</SectionKicker>
            <div className="mt-6 divide-y divide-border border-y border-border">
              {profile.personality.domains.map((domain) => (
                <div key={domain.name} className="flex items-center justify-between py-3.5 hover:bg-card transition-colors px-2 -mx-2">
                  <span className="font-mono text-[12.5px] text-foreground">{domain.name}</span>
                  <span className="font-mono text-[11px] text-sepia-deep dark:text-sepia">
                    {(domain.confidence * 100).toFixed(0)}%
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Values Section */}
        {profile.personality.values && profile.personality.values.length > 0 && (
          <section className="mb-14">
            <SectionKicker>Values</SectionKicker>
            <div className="mt-6 flex flex-wrap gap-2">
              {profile.personality.values.map((value) => (
                <span
                  key={value.name}
                  className={cn(
                    "font-mono text-[10px] uppercase tracking-[0.12em] px-3 py-1.5 border",
                    value.sentiment === 'positive'
                      ? "border-sepia text-sepia-deep dark:text-sepia"
                      : "border-border text-muted-foreground"
                  )}
                >
                  {value.name}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* JSON Preview - Hidden by default */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <SectionKicker>Raw JSON</SectionKicker>
            <button
              type="button"
              onClick={() => setShowRawJson(!showRawJson)}
              className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground hover:text-foreground transition-colors"
            >
              {showRawJson ? 'Hide' : 'Show'}
            </button>
          </div>
          {showRawJson && (
            <div className="border border-border bg-card overflow-hidden">
              <div className="px-4 py-2.5 border-b border-border font-mono text-[8.5px] uppercase tracking-[0.1em] text-muted-foreground">
                {profile.id}.idiomark.json
              </div>
              <pre className="font-mono text-[11px] p-4 overflow-x-auto text-foreground/80 leading-[1.72]">
                {JSON.stringify(profile, null, 2)}
              </pre>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
