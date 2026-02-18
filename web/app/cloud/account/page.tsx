'use client'

/**
 * Cloud Account Page
 * Manage your identity and connected adapters
 */

import { useState, useEffect } from 'react'
import { Key, Github, Twitter, Trash2, AlertTriangle } from 'lucide-react'

interface IdentityInfo {
  publicKey: string
  userId?: string
  provider?: string
  createdAt: number
}

interface Adapter {
  id: string
  name: string
  connected: boolean
  connectedAt?: string
}

export default function AccountPage() {
  const [identity, setIdentity] = useState<IdentityInfo | null>(null)
  const [adapters, setAdapters] = useState<Adapter[]>([])
  const [loading, setLoading] = useState(true)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  useEffect(() => {
    // TODO: Fetch from /api/v1/auth/me
    // Mock data for now
    setTimeout(() => {
      setIdentity({
        publicKey: 'abc123...xyz789',
        userId: 'user_001',
        provider: 'github',
        createdAt: Date.now() - 86400000 * 7 // 7 days ago
      })
      setAdapters([
        { id: 'github', name: 'GitHub', connected: true, connectedAt: new Date().toISOString() },
        { id: 'twitter', name: 'X', connected: false },
        { id: 'discord', name: 'Discord', connected: false },
        { id: 'bluesky', name: 'Bluesky', connected: false },
      ])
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

  if (!identity) {
    return (
      <div className="cloud-page">
        <div className="cloud-content">
          <div className="cloud-badge">Not Connected</div>
          <h1 className="cloud-title">No identity found</h1>
          <p className="cloud-subtitle">
            Connect an adapter to create your self-sovereign identity.
          </p>
          <a href="/cloud" className="cloud-adapter-link mt-4 inline-block" style={{ width: 'auto' }}>
            <span>Go to Signup</span>
          </a>
        </div>
      </div>
    )
  }

  return (
    <div className="cloud-page">
      <div className="cloud-content">
        {/* Header */}
        <div className="cloud-badge mb-4">
          <span className="cloud-badge-dot" />
          Identity Infrastructure
        </div>
        <h1 className="cloud-title">Account</h1>
        <p className="cloud-subtitle">
          Manage your self-sovereign identity and connected adapters.
        </p>

        {/* Identity Section */}
        <section className="mb-8">
          <div className="cloud-adapters-label">
            <Key className="w-3 h-3 inline mr-2" />
            Your Identity
          </div>
          <div className="border border-border bg-card/50 p-4">
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">User ID</span>
                <p className="font-mono text-sm mt-1">{identity.userId || 'N/A'}</p>
              </div>
              <div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Created</span>
                <p className="font-mono text-sm mt-1">
                  {new Date(identity.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
            <div>
              <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Public Key</span>
              <p className="font-mono text-xs mt-1 text-muted-foreground break-all">
                {identity.publicKey}
              </p>
            </div>
          </div>
        </section>

        {/* Adapters Section */}
        <section className="mb-8">
          <div className="cloud-adapters-label">Connected Adapters</div>
          <div className="space-y-2">
            {adapters.map((adapter) => (
              <div
                key={adapter.id}
                className="flex items-center justify-between p-3 border border-border bg-card/50"
              >
                <div className="flex items-center gap-3">
                  {adapter.id === 'github' && <Github className="w-4 h-4" />}
                  {adapter.id === 'twitter' && <Twitter className="w-4 h-4" />}
                  <span className="font-mono text-sm">{adapter.name}</span>
                </div>
                <div className="flex items-center gap-3">
                  {adapter.connected ? (
                    <>
                      <span className="font-mono text-xs text-primary">Connected</span>
                      <button
                        className="text-muted-foreground hover:text-destructive transition-colors"
                        onClick={() => setShowDeleteConfirm(true)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  ) : (
                    <button className="font-mono text-xs text-primary hover:underline">
                      Connect
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Danger Zone */}
        <section className="border-t border-border pt-8">
          <div className="cloud-adapters-label text-destructive">
            <AlertTriangle className="w-3 h-3 inline mr-2" />
            Danger Zone
          </div>
          <div className="border border-destructive/30 bg-card/50 p-4">
            <h3 className="font-mono text-sm mb-2">Delete Identity</h3>
            <p className="text-xs text-muted-foreground mb-4">
              This will permanently delete your identity and all associated data.
              This action cannot be undone.
            </p>
            {!showDeleteConfirm ? (
              <button
                className="font-mono text-xs px-4 py-2 border border-destructive text-destructive hover:bg-destructive/10 transition-colors"
                onClick={() => setShowDeleteConfirm(true)}
              >
                Delete Identity
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  className="font-mono text-xs px-4 py-2 bg-destructive text-destructive-foreground"
                  onClick={() => {
                    // TODO: Implement deletion
                    console.log('Deleting identity...')
                  }}
                >
                  Confirm Delete
                </button>
                <button
                  className="font-mono text-xs px-4 py-2 border border-border"
                  onClick={() => setShowDeleteConfirm(false)}
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
