'use client'

/**
 * Cloud Profile Page
 * View and edit your Idiomark personality profile
 */

import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { FileJson, Download, Upload, Share2, Sparkles } from 'lucide-react'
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
        <p className="font-mono text-sm text-muted-foreground">Loading...</p>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="relative">
        <div className="absolute inset-0 archive-grid opacity-30" />
        <div className="relative max-w-6xl mx-auto px-4 md:px-6 lg:px-8 py-24">
          <div className={cn(
            "max-w-2xl transition-all duration-700",
            mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          )}>
            <div className="inline-flex items-center gap-3 mb-8">
              <div className="h-px w-8 bg-primary/40" />
              <span className="font-mono text-[11px] tracking-[0.2em] uppercase text-muted-foreground">
                No Profile
              </span>
            </div>
            <h1 className="text-3xl md:text-4xl font-display font-light text-foreground mb-4">
              No profile found
            </h1>
            <p className="text-muted-foreground leading-relaxed mb-8">
              Create a profile by running the extract tool or uploading an existing profile.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                href="/extract"
                className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-mono text-sm uppercase tracking-wider px-6 py-3 hover:bg-primary/90 transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                Create Profile
              </Link>
              <button type="button" className="inline-flex items-center gap-2 border border-border bg-card/50 font-mono text-sm uppercase tracking-wider px-6 py-3 hover:bg-card transition-colors">
                <Upload className="w-4 h-4" />
                Upload Profile
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="relative">
      <div className="absolute inset-0 archive-grid opacity-30" />

      <div className="relative max-w-6xl mx-auto px-4 md:px-6 lg:px-8 py-16 md:py-24">
        <div className={cn(
          "transition-all duration-700",
          mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
        )}>
          {/* Header */}
          <div className="flex items-start justify-between mb-12">
            <div>
              <div className="inline-flex items-center gap-3 mb-4">
                <div className="h-px w-8 bg-primary/40" />
                <span className="font-mono text-[11px] tracking-[0.2em] uppercase text-primary/70">
                  Active Profile
                </span>
              </div>
              <h1 className="text-3xl md:text-4xl font-display font-light text-foreground">
                {profile.name}
              </h1>
            </div>
            <div className="flex gap-2">
              <button className="p-3 border border-border/50 bg-card/50 hover:border-primary/50 transition-colors">
                <Share2 className="w-4 h-4 text-muted-foreground" />
              </button>
              <button className="p-3 border border-border/50 bg-card/50 hover:border-primary/50 transition-colors">
                <Download className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>
          </div>

          {/* Voice Section */}
          {profile.personality.voice && (
            <section className="mb-12">
              <div className="flex items-center gap-3 mb-6">
                <span className="font-mono text-[11px] tracking-[0.15em] uppercase text-primary/60">
                  Voice
                </span>
                <div className="flex-1 h-px bg-border/50" />
              </div>
              <div className="grid md:grid-cols-3 gap-px bg-border/50">
                {[
                  { label: 'Tone', value: profile.personality.voice.tone },
                  { label: 'Formality', value: `${(profile.personality.voice.formality * 100).toFixed(0)}%` },
                  { label: 'Humor', value: `${(profile.personality.voice.humor * 100).toFixed(0)}%` },
                ].map(({ label, value }) => (
                  <div key={label} className="bg-background p-6">
                    <span className="font-mono text-[10px] tracking-[0.15em] uppercase text-muted-foreground/60">
                      {label}
                    </span>
                    <p className="font-mono text-base mt-2">{value}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Domains Section */}
          {profile.personality.domains && profile.personality.domains.length > 0 && (
            <section className="mb-12">
              <div className="flex items-center gap-3 mb-6">
                <span className="font-mono text-[11px] tracking-[0.15em] uppercase text-primary/60">
                  Domains
                </span>
                <div className="flex-1 h-px bg-border/50" />
              </div>
              <div className="space-y-px bg-border/50">
                {profile.personality.domains.map((domain) => (
                  <div key={domain.name} className="flex items-center justify-between p-4 bg-background group hover:bg-muted/10 transition-colors">
                    <span className="font-mono text-sm">{domain.name}</span>
                    <span className="font-mono text-xs text-primary">
                      {(domain.confidence * 100).toFixed(0)}%
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Values Section */}
          {profile.personality.values && profile.personality.values.length > 0 && (
            <section className="mb-12">
              <div className="flex items-center gap-3 mb-6">
                <span className="font-mono text-[11px] tracking-[0.15em] uppercase text-primary/60">
                  Values
                </span>
                <div className="flex-1 h-px bg-border/50" />
              </div>
              <div className="flex flex-wrap gap-2">
                {profile.personality.values.map((value) => (
                  <span
                    key={value.name}
                    className="font-mono text-xs px-4 py-2 border"
                    style={{
                      borderColor: value.sentiment === 'positive' ? 'var(--primary)' : 'var(--border)',
                      color: value.sentiment === 'positive' ? 'var(--primary)' : 'var(--muted-foreground)'
                    }}
                  >
                    {value.name}
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* JSON Preview - Hidden by default */}
          <section>
            <div className="flex items-center gap-3 mb-6">
              <FileJson className="w-4 h-4 text-primary/60" strokeWidth={1.5} />
              <span className="font-mono text-[11px] tracking-[0.15em] uppercase text-primary/60">
                Raw JSON
              </span>
              <div className="flex-1 h-px bg-border/50" />
              <button
                type="button"
                onClick={() => setShowRawJson(!showRawJson)}
                className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground hover:text-primary transition-colors"
              >
                {showRawJson ? 'Hide' : 'Show'}
              </button>
            </div>
            {showRawJson && (
              <div className="border border-border/50 bg-card/50 overflow-hidden">
                <pre className="font-mono text-xs p-6 overflow-x-auto text-muted-foreground leading-relaxed">
                  {JSON.stringify(profile, null, 2)}
                </pre>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
