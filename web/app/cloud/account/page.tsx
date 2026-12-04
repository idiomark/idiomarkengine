'use client'

/**
 * Cloud Account Page
 * Manage your identity and connected adapters
 */

import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { Github, Twitter, Trash2, ExternalLink } from 'lucide-react'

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

function SectionKicker({ children, danger }: { children: React.ReactNode; danger?: boolean }) {
  return (
    <p className={cn(
      "font-mono text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground before:content-['—_']",
      danger
        ? "before:text-danger text-danger"
        : "before:text-sepia-deep dark:before:text-sepia"
    )}>
      {children}
    </p>
  )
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
        <p className="font-mono text-[11px] uppercase tracking-[0.15em] text-muted-foreground animate-pulse">Loading</p>
      </div>
    )
  }

  if (!identity) {
    return (
      <div className="mx-auto max-w-[1152px] px-6 py-24">
        <div className={cn(
          "max-w-2xl transition-all duration-700",
          mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
        )}>
          <SectionKicker>Not connected</SectionKicker>
          <h1 className="mt-3 font-display font-medium text-4xl tracking-tight">No identity found</h1>
          <p className="mt-5 text-[15px] leading-[1.62] text-muted-foreground">
            Connect an adapter to create your self-sovereign identity.
          </p>
          <a
            href="/cloud"
            className="mt-8 inline-flex items-center gap-2 font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-foreground border-b border-sepia pb-[5px] hover:text-sepia-deep transition-colors"
          >
            Go to signup ↗
          </a>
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
        <div className="mb-14">
          <SectionKicker>Cloud account</SectionKicker>
          <h1 className="mt-3 font-display font-medium text-4xl tracking-tight">Account</h1>
          <p className="mt-5 max-w-xl text-[15px] leading-[1.62] text-foreground/80">
            Manage your self-sovereign identity and connected adapters.
          </p>
        </div>

        {/* Identity Section */}
        <section className="mb-14">
          <SectionKicker>Your identity</SectionKicker>

          <div className="mt-6 border border-border bg-card p-6 font-mono text-[12.5px]">
            <div className="grid md:grid-cols-2 gap-6 pb-5 border-b border-border">
              <div>
                <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">User ID</span>
                <p className="mt-2 text-foreground">{identity.userId || 'N/A'}</p>
              </div>
              <div>
                <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">Created</span>
                <p className="mt-2 text-foreground">
                  {new Date(identity.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
            <div className="pt-5">
              <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">Public key</span>
              <p className="mt-2 font-mono text-[11px] text-muted-foreground break-all">
                {identity.publicKey}
              </p>
            </div>
          </div>
        </section>

        {/* Adapters Section */}
        <section className="mb-14">
          <SectionKicker>Connected adapters</SectionKicker>

          <div className="mt-6 divide-y divide-border border-y border-border">
            {adapters.map((adapter) => (
              <div
                key={adapter.id}
                className="flex items-center justify-between py-4 hover:bg-card transition-colors px-2 -mx-2"
              >
                <div className="flex items-center gap-3">
                  {adapter.id === 'github' && <Github className="w-4 h-4 text-muted-foreground" />}
                  {adapter.id === 'twitter' && <Twitter className="w-4 h-4 text-muted-foreground" />}
                  <span className="font-mono text-[12.5px] text-foreground">{adapter.name}</span>
                </div>
                <div className="flex items-center gap-4">
                  {adapter.connected ? (
                    <>
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-success">● Connected</span>
                      <button
                        type="button"
                        title="Disconnect"
                        onClick={() => setShowDeleteConfirm(true)}
                        className="text-muted-foreground hover:text-danger transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="font-mono text-[10px] uppercase tracking-[0.14em] text-sepia-deep dark:text-sepia hover:underline"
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
        <section className="border-t border-border pt-12">
          <SectionKicker danger>Danger zone</SectionKicker>

          <div className="mt-6 border border-danger p-6">
            <h3 className="font-display text-lg font-medium mb-2">Delete identity</h3>
            <p className="text-[13.5px] text-muted-foreground mb-5 max-w-md leading-[1.6]">
              This will permanently delete your identity and all associated data.
              This action cannot be undone.
            </p>
            {!showDeleteConfirm ? (
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(true)}
                className="font-mono text-[10.5px] uppercase tracking-[0.14em] px-4 py-2 border border-danger text-danger hover:bg-sepia-tint transition-colors"
              >
                Delete identity
              </button>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground mb-2">
                    Type <span className="text-danger">{DELETE_CONFIRM_STRING}</span> to confirm:
                  </label>
                  <input
                    type="text"
                    value={deleteConfirmText}
                    onChange={(e) => setDeleteConfirmText(e.target.value)}
                    className="w-full max-w-xs font-mono text-sm px-3 py-2 bg-transparent border border-border focus:border-danger focus:outline-none"
                    placeholder={DELETE_CONFIRM_STRING}
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    type="button"
                    disabled={!canDelete}
                    onClick={() => {
                      console.log('Deleting identity...')
                    }}
                    className={cn(
                      "font-mono text-[10.5px] uppercase tracking-[0.14em] px-4 py-2 transition-colors",
                      canDelete
                        ? "bg-danger text-primary-foreground"
                        : "bg-card text-muted-foreground cursor-not-allowed"
                    )}
                  >
                    Delete forever
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowDeleteConfirm(false)
                      setDeleteConfirmText('')
                    }}
                    className="font-mono text-[10.5px] uppercase tracking-[0.14em] px-4 py-2 border border-border hover:bg-card transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>

          <p className="mt-6 font-mono text-[10px] text-muted-foreground">
            Questions? <a href="https://idiomark.org/intro" target="_blank" rel="noopener noreferrer" className="text-sepia-deep dark:text-sepia hover:underline inline-flex items-center gap-1">idiomark.org docs <ExternalLink className="w-3 h-3" /></a>
          </p>
        </section>
      </div>
    </div>
  )
}
