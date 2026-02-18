'use client'

/**
 * Cloud Account Page
 * Manage your identity and connected adapters
 */

import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { Key, Github, Twitter, Trash2, AlertTriangle, ExternalLink } from 'lucide-react'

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
  const [mounted, setMounted] = useState(false)
  const [identity, setIdentity] = useState<IdentityInfo | null>(null)
  const [adapters, setAdapters] = useState<Adapter[]>([])
  const [loading, setLoading] = useState(true)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deleteConfirmText, setDeleteConfirmText] = useState('')

  const DELETE_CONFIRM_STRING = 'DELETE MY IDENTITY'
  const canDelete = deleteConfirmText === DELETE_CONFIRM_STRING

  useEffect(() => {
    const timer = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(timer)
  }, [])

  useEffect(() => {
    // TODO: Fetch from /api/v1/auth/me
    setTimeout(() => {
      setIdentity({
        publicKey: 'abc123def456ghi789jkl012mno345pqr678stu901vwx234yz',
        userId: 'user_001',
        provider: 'github',
        createdAt: Date.now() - 86400000 * 7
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
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="font-mono text-sm text-muted-foreground">Loading...</p>
      </div>
    )
  }

  if (!identity) {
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
                Not Connected
              </span>
            </div>
            <h1 className="text-3xl md:text-4xl font-display font-light text-foreground mb-4">
              No identity found
            </h1>
            <p className="text-muted-foreground leading-relaxed mb-8">
              Connect an adapter to create your self-sovereign identity.
            </p>
            <a
              href="/cloud"
              className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-mono text-sm uppercase tracking-wider px-6 py-3 hover:bg-primary/90 transition-colors"
            >
              Go to Signup
              <ExternalLink className="w-4 h-4" />
            </a>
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
          <div className="mb-12">
            <div className="inline-flex items-center gap-3 mb-4">
              <div className="h-px w-8 bg-primary/40" />
              <span className="font-mono text-[11px] tracking-[0.2em] uppercase text-primary/70">
                Identity Infrastructure
              </span>
            </div>
            <h1 className="text-3xl md:text-4xl font-display font-light text-foreground mb-4">
              Account
            </h1>
            <p className="text-muted-foreground leading-relaxed max-w-xl">
              Manage your self-sovereign identity and connected adapters.
            </p>
          </div>

          {/* Identity Section */}
          <section className="mb-12">
            <div className="flex items-center gap-3 mb-6">
              <Key className="w-4 h-4 text-primary/60" strokeWidth={1.5} />
              <span className="font-mono text-[11px] tracking-[0.15em] uppercase text-primary/60">
                Your Identity
              </span>
              <div className="flex-1 h-px bg-border/50" />
            </div>

            <div className="border border-border/50 bg-card/50 p-6">
              <div className="grid md:grid-cols-2 gap-6 mb-6">
                <div>
                  <span className="font-mono text-[10px] tracking-[0.15em] uppercase text-muted-foreground/60">
                    User ID
                  </span>
                  <p className="font-mono text-sm mt-2">{identity.userId || 'N/A'}</p>
                </div>
                <div>
                  <span className="font-mono text-[10px] tracking-[0.15em] uppercase text-muted-foreground/60">
                    Created
                  </span>
                  <p className="font-mono text-sm mt-2">
                    {new Date(identity.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <div>
                <span className="font-mono text-[10px] tracking-[0.15em] uppercase text-muted-foreground/60">
                  Public Key
                </span>
                <p className="font-mono text-xs mt-2 text-muted-foreground break-all font-normal">
                  {identity.publicKey}
                </p>
              </div>
            </div>
          </section>

          {/* Adapters Section */}
          <section className="mb-12">
            <div className="flex items-center gap-3 mb-6">
              <span className="font-mono text-[11px] tracking-[0.15em] uppercase text-primary/60">
                Connected Adapters
              </span>
              <div className="flex-1 h-px bg-border/50" />
            </div>

            <div className="space-y-px bg-border/50">
              {adapters.map((adapter) => (
                <div
                  key={adapter.id}
                  className="flex items-center justify-between p-4 bg-background group hover:bg-muted/10 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    {adapter.id === 'github' && <Github className="w-4 h-4" />}
                    {adapter.id === 'twitter' && <Twitter className="w-4 h-4" />}
                    <span className="font-mono text-sm">{adapter.name}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    {adapter.connected ? (
                      <>
                        <span className="font-mono text-xs text-primary">Connected</span>
                        <button
                          type="button"
                          title="Disconnect"
                          onClick={() => setShowDeleteConfirm(true)}
                          className="text-muted-foreground hover:text-destructive transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        className="font-mono text-xs text-primary hover:underline"
                      >
                        Connect
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Danger Zone */}
          <section className="border-t border-border/50 pt-12">
            <div className="flex items-center gap-3 mb-6">
              <AlertTriangle className="w-4 h-4 text-destructive/60" strokeWidth={1.5} />
              <span className="font-mono text-[11px] tracking-[0.15em] uppercase text-destructive/60">
                Danger Zone
              </span>
              <div className="flex-1 h-px bg-border/50" />
            </div>

            <div className="border border-destructive/30 bg-card/50 p-6">
              <h3 className="font-mono text-sm mb-2">Delete Identity</h3>
              <p className="text-xs text-muted-foreground mb-4 max-w-md">
                This will permanently delete your identity and all associated data.
                This action cannot be undone.
              </p>
              {!showDeleteConfirm ? (
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(true)}
                  className="font-mono text-xs px-4 py-2 border border-destructive/50 text-destructive hover:bg-destructive/10 transition-colors"
                >
                  Delete Identity
                </button>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-muted-foreground mb-2">
                      Type <span className="text-destructive">{DELETE_CONFIRM_STRING}</span> to confirm:
                    </label>
                    <input
                      type="text"
                      value={deleteConfirmText}
                      onChange={(e) => setDeleteConfirmText(e.target.value)}
                      className="w-full max-w-xs font-mono text-sm px-3 py-2 bg-background border border-border focus:border-destructive/50 focus:outline-none"
                      placeholder={DELETE_CONFIRM_STRING}
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={!canDelete}
                      onClick={() => {
                        console.log('Deleting identity...')
                      }}
                      className={cn(
                        "font-mono text-xs px-4 py-2 transition-colors",
                        canDelete
                          ? "bg-destructive text-destructive-foreground"
                          : "bg-muted text-muted-foreground cursor-not-allowed"
                      )}
                    >
                      Delete Forever
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowDeleteConfirm(false)
                        setDeleteConfirmText('')
                      }}
                      className="font-mono text-xs px-4 py-2 border border-border hover:bg-muted/50 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
