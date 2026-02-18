'use client'

/**
 * Cloud Profile Page
 * View and edit your PCP personality profile
 */

import { useState, useEffect } from 'react'
import { FileJson, Download, Upload, Share2 } from 'lucide-react'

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
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // TODO: Fetch from /api/v1/profiles
    // Mock data for now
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
      <div className="cloud-page">
        <div className="cloud-content">
          <p className="font-mono text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="cloud-page">
        <div className="cloud-content">
          <div className="cloud-badge">No Profile</div>
          <h1 className="cloud-title">No profile found</h1>
          <p className="cloud-subtitle">
            Create a profile by running the extract tool or uploading an existing profile.
          </p>
          <button className="cloud-adapter-link mt-4" style={{ width: 'auto' }}>
            <Upload className="w-4 h-4" />
            <span>Upload Profile</span>
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="cloud-page">
      <div className="cloud-content">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="cloud-badge mb-2">
              <span className="cloud-badge-dot" />
              Active Profile
            </div>
            <h1 className="cloud-title">{profile.name}</h1>
          </div>
          <div className="flex gap-2">
            <button className="cloud-adapter-link" style={{ width: 'auto', padding: '0.5rem 0.75rem' }}>
              <Share2 className="w-4 h-4" />
            </button>
            <button className="cloud-adapter-link" style={{ width: 'auto', padding: '0.5rem 0.75rem' }}>
              <Download className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Voice Section */}
        {profile.personality.voice && (
          <section className="mb-8">
            <div className="cloud-adapters-label">Voice</div>
            <div className="grid grid-cols-3 gap-4">
              <div className="p-4 border border-border bg-card/50">
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Tone</span>
                <p className="font-mono text-sm mt-1">{profile.personality.voice.tone}</p>
              </div>
              <div className="p-4 border border-border bg-card/50">
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Formality</span>
                <p className="font-mono text-sm mt-1">{(profile.personality.voice.formality * 100).toFixed(0)}%</p>
              </div>
              <div className="p-4 border border-border bg-card/50">
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Humor</span>
                <p className="font-mono text-sm mt-1">{(profile.personality.voice.humor * 100).toFixed(0)}%</p>
              </div>
            </div>
          </section>
        )}

        {/* Domains Section */}
        {profile.personality.domains && profile.personality.domains.length > 0 && (
          <section className="mb-8">
            <div className="cloud-adapters-label">Domains</div>
            <div className="space-y-2">
              {profile.personality.domains.map((domain) => (
                <div key={domain.name} className="flex items-center justify-between p-3 border border-border bg-card/50">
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
          <section className="mb-8">
            <div className="cloud-adapters-label">Values</div>
            <div className="flex flex-wrap gap-2">
              {profile.personality.values.map((value) => (
                <span
                  key={value.name}
                  className="font-mono text-xs px-3 py-1.5 border border-border"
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

        {/* JSON Preview */}
        <section>
          <div className="cloud-adapters-label">
            <FileJson className="w-3 h-3 inline mr-2" />
            Raw JSON
          </div>
          <pre className="font-mono text-xs p-4 border border-border bg-card/50 overflow-x-auto text-muted-foreground">
            {JSON.stringify(profile, null, 2)}
          </pre>
        </section>
      </div>
    </div>
  )
}
