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
  Github,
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

function SectionKicker({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-mono text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground before:content-['—_'] before:text-sepia-deep dark:before:text-sepia">
      {children}
    </p>
  )
}

// Avatar URLs arrive from user-controllable sources (OAuth callback URL fragment,
// API responses) and reach <img src>. Only allow well-formed http(s) URLs.
function sanitizeAvatarUrl(value: string): string {
  try {
    const url = new URL(value)
    if (url.protocol === 'http:' || url.protocol === 'https:') {
      return url.toString()
    }
    return ''
  } catch {
    return ''
  }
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
            avatarUrl: sanitizeAvatarUrl(sessionData.user.avatarUrl),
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
              avatarUrl: sanitizeAvatarUrl(data.data.user.avatarUrl),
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
          <div className="animate-pulse font-mono text-[11px] uppercase tracking-[0.15em] text-muted-foreground">
            Loading
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="mx-auto max-w-[1152px] px-6 py-24">
        <div className={cn(
          "max-w-2xl transition-all duration-700",
          mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
        )}>
          <div className="flex items-center gap-3 mb-4 text-danger">
            <AlertCircle className="w-5 h-5" />
            <span className="font-mono text-[11px] uppercase tracking-[0.14em]">Error</span>
          </div>
          <h1 className="font-display font-medium text-3xl tracking-tight">Something went wrong</h1>
          <p className="mt-4 text-[15px] text-muted-foreground">{error}</p>
          <a
            href="/cloud"
            className="mt-8 inline-flex items-center gap-2 font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-foreground border-b border-sepia pb-[5px] hover:text-sepia-deep transition-colors"
          >
            Try again ↗
          </a>
        </div>
      </div>
    )
  }

  if (!profile) {
    return null
  }

  return (
    <div className="mx-auto max-w-[1152px] px-6 pt-32 pb-24">
      <div className={cn(
        "transition-all duration-700",
        mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
      )}>
        {/* Header */}
        <div className="mb-14">
          <SectionKicker>Cloud dashboard</SectionKicker>
          <div className="mt-4 flex items-center gap-4">
            {profile.avatarUrl && (
              <img
                src={profile.avatarUrl}
                alt={profile.displayName}
                className="w-12 h-12 rounded-full border border-border"
              />
            )}
            <div>
              <h1 className="font-display font-medium text-3xl tracking-tight">
                {profile.displayName}
              </h1>
              <p className="font-mono text-[12.5px] text-muted-foreground">{profile.email}</p>
            </div>
          </div>
        </div>

        {/* Identity Section */}
        {profile.identity && (
          <section className="mb-14">
            <SectionKicker>Your identity</SectionKicker>

            <div className="mt-6 border border-border bg-card p-6">
              <div className="grid md:grid-cols-2 gap-6 font-mono text-[12.5px]">
                <div>
                  <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                    User ID
                  </span>
                  <p className="mt-2 text-foreground">{profile.id}</p>
                </div>
                <div>
                  <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                    Provider
                  </span>
                  <div className="flex items-center gap-2 mt-2 text-foreground">
                    <Github className="w-4 h-4" />
                    <span className="capitalize">{profile.oauthProvider}</span>
                  </div>
                </div>
              </div>
              <div className="mt-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                    Public key
                  </span>
                  <button
                    type="button"
                    onClick={copyPublicKey}
                    className="flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.12em] text-sepia-deep dark:text-sepia hover:underline"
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
                <p className="font-mono text-[11px] text-muted-foreground break-all">
                  {profile.identity.publicKey}
                </p>
              </div>

              {/* Private Key Warning - only shown if present (new users) */}
              {profile.identity.privateKey && (
                <div className="mt-6 border border-warning p-4">
                  <div className="flex items-center gap-2 mb-2 text-warning">
                    <AlertCircle className="w-4 h-4" />
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em]">
                      Save your private key
                    </span>
                  </div>
                  <p className="text-[12.5px] text-muted-foreground mb-3">
                    This is the only time you will see your private key. Save it securely.
                  </p>
                  <div className="bg-background p-3 border border-border">
                    <p className="font-mono text-[11px] break-all text-foreground">
                      {profile.identity.privateKey}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Quick Actions */}
        <section>
          <SectionKicker>Quick actions</SectionKicker>

          <div className="mt-6 grid md:grid-cols-3 gap-px bg-border border border-border">
            <a
              href="/cloud/account"
              className="flex items-center gap-3 px-4 py-3.5 bg-background hover:bg-card transition-colors font-mono text-[11px] uppercase tracking-[0.14em] text-foreground"
            >
              Manage account
            </a>
            <a
              href="/cloud/profile"
              className="flex items-center gap-3 px-4 py-3.5 bg-background hover:bg-card transition-colors font-mono text-[11px] uppercase tracking-[0.14em] text-foreground"
            >
              Edit profile
            </a>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-3 px-4 py-3.5 bg-background hover:bg-card transition-colors text-left font-mono text-[11px] uppercase tracking-[0.14em] text-danger"
            >
              Sign out
            </button>
          </div>
        </section>
      </div>
    </div>
  )
}
