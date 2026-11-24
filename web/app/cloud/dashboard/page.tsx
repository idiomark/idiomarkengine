'use client'

/**
 * Cloud Dashboard Page
 *
 * Handles OAuth callback and displays user dashboard.
 * The Fastify OAuth callback redirects here with session data in URL fragment:
 * #session={"user": {...}, "sessionToken": "..."}
 */

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
  Key,
  Github,
  ExternalLink,
  Copy,
  Check,
  AlertCircle
} from 'lucide-react'

// API base URL from environment
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3002'

interface SessionData {
  user: {
    id: string
    email: string
    displayName: string
    avatarUrl: string
  }
  sessionToken: string
}

interface UserProfile {
  id: string
  email: string
  displayName: string
  avatarUrl: string
  oauthProvider: string
  identity?: {
    publicKey: string
    privateKey?: string
    method: string
  }
  createdAt: string
}

export default function DashboardPage() {
  const router = useRouter()
  const [mounted, setMounted] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [copiedKey, setCopiedKey] = useState(false)

  useEffect(() => {
    const timer = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(timer)
  }, [])

  useEffect(() => {
    async function initDashboard() {
      // Check for OAuth callback data in URL fragment
      const hash = window.location.hash
      if (hash.startsWith('#session=')) {
        try {
          const sessionJson = decodeURIComponent(hash.substring('#session='.length))
          const sessionData: SessionData = JSON.parse(sessionJson)

          // Store session token
          localStorage.setItem('idiomark_session_token', sessionData.sessionToken)
          localStorage.setItem('idiomark_user', JSON.stringify(sessionData.user))

          // Clear the URL fragment
          window.history.replaceState({}, '', window.location.pathname)

          // Set profile from session data
          setProfile({
            id: sessionData.user.id,
            email: sessionData.user.email,
            displayName: sessionData.user.displayName,
            avatarUrl: sessionData.user.avatarUrl,
            oauthProvider: 'github',
            createdAt: new Date().toISOString(),
          })

          setLoading(false)
          return
        } catch (err) {
          console.error('[Dashboard] Failed to parse session data:', err)
          setError('Failed to process login. Please try again.')
          setLoading(false)
          return
        }
      }

      // No fragment - check for existing session
      const existingToken = localStorage.getItem('idiomark_session_token')
      if (!existingToken) {
        // No session - redirect to cloud signup
        router.push('/cloud')
        return
      }

      // Verify session with API
      try {
        const response = await fetch(`${API_URL}/api/v1/auth/me`, {
          credentials: 'include',
          headers: {
            'Authorization': `Bearer ${existingToken}`,
          },
        })

        if (response.ok) {
          const data = await response.json()
          if (data.success && data.data?.user) {
            setProfile({
              id: data.data.user.id,
              email: data.data.user.email,
              displayName: data.data.user.displayName || data.data.user.email?.split('@')[0],
              avatarUrl: data.data.user.avatarUrl,
              oauthProvider: data.data.user.oauthProvider || 'github',
              identity: data.data.user.identity,
              createdAt: data.data.user.createdAt || new Date().toISOString(),
            })
          } else {
            // Invalid session
            localStorage.removeItem('idiomark_session_token')
            localStorage.removeItem('idiomark_user')
            router.push('/cloud')
            return
          }
        } else {
          // Session invalid or expired
          localStorage.removeItem('idiomark_session_token')
          localStorage.removeItem('idiomark_user')
          router.push('/cloud')
          return
        }
      } catch (err) {
        console.error('[Dashboard] Failed to verify session:', err)
        setError('Failed to verify session. Please try again.')
      }

      setLoading(false)
    }

    initDashboard()
  }, [router])

  const copyPublicKey = async () => {
    if (profile?.identity?.publicKey) {
      await navigator.clipboard.writeText(profile.identity.publicKey)
      setCopiedKey(true)
      setTimeout(() => setCopiedKey(false), 2000)
    }
  }

  const handleLogout = async () => {
    try {
      const token = localStorage.getItem('idiomark_session_token')
      if (token) {
        await fetch(`${API_URL}/api/v1/auth/oauth/github/logout`, {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        })
      }
    } catch (err) {
      console.error('[Dashboard] Logout error:', err)
    }

    // Clear local storage
    localStorage.removeItem('idiomark_session_token')
    localStorage.removeItem('idiomark_user')

    // Redirect to cloud page
    router.push('/cloud')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-pulse font-mono text-sm text-muted-foreground mb-2">
            Loading...
          </div>
          <div className="w-8 h-px bg-primary/50 mx-auto animate-pulse" />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="relative">
        <div className="absolute inset-0 archive-grid opacity-30" />
        <div className="relative max-w-6xl mx-auto px-4 md:px-6 lg:px-8 py-24">
          <div className={cn(
            "max-w-2xl transition-all duration-700",
            mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          )}>
            <div className="flex items-center gap-3 mb-4 text-destructive">
              <AlertCircle className="w-5 h-5" />
              <span className="font-mono text-sm">Error</span>
            </div>
            <h1 className="text-2xl font-display font-light text-foreground mb-4">
              Something went wrong
            </h1>
            <p className="text-muted-foreground mb-8">{error}</p>
            <a
              href="/cloud"
              className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-mono text-sm uppercase tracking-wider px-6 py-3 hover:bg-primary/90 transition-colors"
            >
              Try Again
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    )
  }

  if (!profile) {
    return null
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
                Welcome Back
              </span>
            </div>
            <div className="flex items-center gap-4 mb-4">
              {profile.avatarUrl && (
                <img
                  src={profile.avatarUrl}
                  alt={profile.displayName}
                  className="w-12 h-12 rounded-full border border-border/50"
                />
              )}
              <div>
                <h1 className="text-3xl md:text-4xl font-display font-light text-foreground">
                  {profile.displayName}
                </h1>
                <p className="font-mono text-sm text-muted-foreground">{profile.email}</p>
              </div>
            </div>
          </div>

          {/* Identity Section */}
          {profile.identity && (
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
                    <p className="font-mono text-sm mt-2">{profile.id}</p>
                  </div>
                  <div>
                    <span className="font-mono text-[10px] tracking-[0.15em] uppercase text-muted-foreground/60">
                      Provider
                    </span>
                    <div className="flex items-center gap-2 mt-2">
                      <Github className="w-4 h-4" />
                      <span className="font-mono text-sm capitalize">{profile.oauthProvider}</span>
                    </div>
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-[10px] tracking-[0.15em] uppercase text-muted-foreground/60">
                      Public Key
                    </span>
                    <button
                      type="button"
                      onClick={copyPublicKey}
                      className="flex items-center gap-1 font-mono text-[10px] text-primary hover:underline"
                    >
                      {copiedKey ? (
                        <>
                          <Check className="w-3 h-3" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                  <p className="font-mono text-xs text-muted-foreground break-all font-normal">
                    {profile.identity.publicKey}
                  </p>
                </div>

                {/* Private Key Warning - only shown if present (new users) */}
                {profile.identity.privateKey && (
                  <div className="mt-6 p-4 border border-amber-500/30 bg-amber-500/5">
                    <div className="flex items-center gap-2 mb-2 text-amber-500">
                      <AlertCircle className="w-4 h-4" />
                      <span className="font-mono text-xs uppercase tracking-wider">
                        Save Your Private Key
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mb-3">
                      This is the only time you will see your private key. Save it securely.
                    </p>
                    <div className="bg-background p-3 border border-border/50">
                      <p className="font-mono text-xs break-all font-normal">
                        {profile.identity.privateKey}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Quick Actions */}
          <section className="mb-12">
            <div className="flex items-center gap-3 mb-6">
              <span className="font-mono text-[11px] tracking-[0.15em] uppercase text-primary/60">
                Quick Actions
              </span>
              <div className="flex-1 h-px bg-border/50" />
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <a
                href="/cloud/account"
                className="flex items-center gap-3 p-4 border border-border/50 bg-card/50 hover:border-primary/50 hover:bg-card transition-colors"
              >
                <ExternalLink className="w-4 h-4 text-primary/60" />
                <span className="font-mono text-sm">Manage Account</span>
              </a>
              <a
                href="/cloud/profile"
                className="flex items-center gap-3 p-4 border border-border/50 bg-card/50 hover:border-primary/50 hover:bg-card transition-colors"
              >
                <ExternalLink className="w-4 h-4 text-primary/60" />
                <span className="font-mono text-sm">Edit Profile</span>
              </a>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-3 p-4 border border-border/50 bg-card/50 hover:border-destructive/50 hover:bg-destructive/5 transition-colors text-left"
              >
                <ExternalLink className="w-4 h-4 text-muted-foreground" />
                <span className="font-mono text-sm">Sign Out</span>
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
