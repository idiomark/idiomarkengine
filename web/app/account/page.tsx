'use client'

/**
 * Account Dashboard — Signature System
 */

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/app/providers/auth-provider'
import { checkOAuthCallback } from '@/lib/auth-session'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { cn } from '@/lib/utils'
import {
  User,
  Mail,
  Shield,
  LogOut,
  Github,
  Fingerprint,
  Key,
  AlertTriangle,
} from 'lucide-react'

interface ServiceRow {
  id: string
  name: string
  status: 'active' | 'available' | 'coming-soon'
  description: string
  href?: string
  external?: boolean
}

export default function AccountDashboard() {
  const router = useRouter()
  const { user, isAuthenticated, isLoading } = useAuth()
  const [mounted, setMounted] = useState(false)
  const [showLogout, setShowLogout] = useState(false)

  const services: ServiceRow[] = [
    { id: 'identity', name: 'Identity', status: 'available', description: 'Your mark, derived from your file', href: '/identity' },
    { id: 'cloud', name: 'Cloud', status: 'available', description: 'Profiles synced and served', href: '/cloud' },
    { id: 'teams', name: 'Teams', status: 'available', description: 'Shared voice for orgs', href: '/teams' },
    { id: 'marketplace', name: 'Marketplace', status: 'available', description: 'Profiles and adapters', href: '/marketplace' },
    { id: 'certification', name: 'Certification', status: 'available', description: 'Conformance-verified clients', href: '/certification' },
    { id: 'github', name: 'GitHub', status: 'active', description: 'Source repositories', href: 'https://github.com/idiomark/idiomarkengine', external: true },
    { id: 'docs', name: 'Docs', status: 'available', description: 'Guides on idiomark.org', href: 'https://idiomark.org/intro', external: true },
    { id: 'enterprise', name: 'Enterprise', status: 'coming-soon', description: 'Organization SSO' },
  ]

  useEffect(() => {
    const wasOAuthCallback = checkOAuthCallback()
    if (wasOAuthCallback) return
    if (!isLoading && !isAuthenticated) router.push('/login')
  }, [isLoading, isAuthenticated, router])

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleLogout = useCallback(async () => {
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3002'}/api/v1/auth/oauth/github/logout`, {
        method: 'POST',
        credentials: 'include',
      })
      router.push('/')
    } catch (error) {
      console.error('Logout failed:', error)
    }
  }, [router])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-6 h-6 border-2 border-sepia border-t-transparent rounded-full animate-spin" />
          <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground">Loading</span>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) return null

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="mx-auto max-w-[1152px] px-6 pt-32 pb-24">
        {/* Header */}
        <header className="mb-14">
          <div className="flex items-center justify-between mb-8">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground before:content-['—_'] before:text-sepia-deep dark:before:text-sepia">
              Account
            </p>
            <button
              onClick={() => setShowLogout(true)}
              className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground hover:text-danger transition-colors inline-flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign out
            </button>
          </div>

          {/* Identity */}
          <div className="flex flex-col md:flex-row gap-8 items-start border-t border-border pt-8">
            {/* Avatar */}
            <div className="relative">
              <div className="w-20 h-20 md:w-24 md:h-24 border border-border bg-card overflow-hidden">
                {user?.avatarUrl ? (
                  <img src={user.avatarUrl} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <User className="w-8 h-8 text-muted-foreground" />
                  </div>
                )}
              </div>
              <div className="absolute -bottom-1.5 -right-1.5 w-6 h-6 bg-card border border-border flex items-center justify-center">
                <Github className="w-3 h-3 text-foreground" />
              </div>
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <h1 className="font-display font-medium text-3xl tracking-tight">
                {user?.displayName || 'User'}
              </h1>
              <div className="mt-1.5 flex items-center gap-2 text-muted-foreground">
                <Mail className="w-3.5 h-3.5" />
                <span className="font-mono text-[12.5px]">{user?.email}</span>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-success text-success font-mono text-[10px] uppercase tracking-[0.12em]">
                  <Shield className="w-3 h-3" />
                  Verified
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-border text-muted-foreground font-mono text-[10px] uppercase tracking-[0.12em]">
                  <Github className="w-3 h-3" />
                  GitHub connected
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-border text-muted-foreground font-mono text-[10px] uppercase tracking-[0.12em]">
                  <Fingerprint className="w-3 h-3" />
                  Session secured
                </span>
              </div>
            </div>

            {/* Session facts */}
            <div className="hidden md:block font-mono text-[12px]">
              <div className="flex justify-between gap-10 border-b border-border py-2">
                <span className="text-muted-foreground">Session</span>
                <span className="text-success">Active</span>
              </div>
              <div className="flex justify-between gap-10 border-b border-border py-2">
                <span className="text-muted-foreground">Expires</span>
                <span className="text-foreground">In 7 days</span>
              </div>
              <div className="flex justify-between gap-10 py-2">
                <span className="text-muted-foreground">Session ID</span>
                <span className="text-muted-foreground">{user?.id?.slice(0, 8)}…</span>
              </div>
            </div>
          </div>
        </header>

        {/* Services — hairline index */}
        <section className="mb-14">
          <div className="flex items-center justify-between mb-2">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground before:content-['—_'] before:text-sepia-deep dark:before:text-sepia">
              Services
            </p>
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
              {services.filter(s => s.status === 'active').length} active
            </span>
          </div>

          <div className="divide-y divide-border border-b border-border">
            {services.map((service) => {
              const disabled = service.status === 'coming-soon' || !service.href
              const inner = (
                <>
                  <span className="font-display text-[16px] font-medium">{service.name}</span>
                  <span className="text-[13.5px] text-muted-foreground hidden md:inline">{service.description}</span>
                  <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
                    {service.status === 'active' && <span className="text-sepia-deep dark:text-sepia">● </span>}
                    {service.status === 'coming-soon' ? 'Soon' : service.status === 'active' ? 'Active' : 'Open ↗'}
                  </span>
                </>
              )
              const rowClass = cn(
                "grid grid-cols-[10rem_1fr_auto] md:grid-cols-[10rem_1fr_auto] items-baseline gap-4 py-4 px-2 -mx-2 transition-colors",
                disabled ? "opacity-40" : "hover:bg-card"
              )
              if (disabled) return <div key={service.id} className={rowClass}>{inner}</div>
              if (service.external) {
                return (
                  <a key={service.id} href={service.href} target="_blank" rel="noopener noreferrer" className={rowClass}>{inner}</a>
                )
              }
              return <Link key={service.id} href={service.href!} className={rowClass}>{inner}</Link>
            })}
          </div>
        </section>

        {/* Recent activity */}
        <section>
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground before:content-['—_'] before:text-sepia-deep dark:before:text-sepia mb-2">
            Recent activity
          </p>
          <div className="divide-y divide-border border-b border-border">
            {[
              { label: 'Session authenticated', sub: 'Via GitHub OAuth', time: 'Just now' },
              { label: 'GitHub account linked', sub: 'Repository access confirmed', time: '2m ago' },
              { label: 'Profile created', sub: 'Identity record established', time: '5m ago' },
            ].map((item, i) => (
              <div key={i} className="flex items-baseline justify-between gap-4 py-3">
                <div>
                  <p className="text-[14px] text-foreground">{item.label}</p>
                  <p className="text-[11.5px] text-muted-foreground">{item.sub}</p>
                </div>
                <span className="font-mono text-[10px] text-muted-foreground flex-none">{item.time}</span>
              </div>
            ))}
          </div>

          {/* API access pointer */}
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
            <div className="flex items-center gap-3">
              <Key className="w-4 h-4 text-muted-foreground" />
              <div>
                <p className="text-[14px] text-foreground">API access</p>
                <p className="text-[12px] text-muted-foreground">Service tokens for the idiomark engine</p>
              </div>
            </div>
            <a
              href="https://idiomark.org/intro"
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground hover:text-sepia-deep transition-colors"
            >
              Read the API docs ↗
            </a>
          </div>
        </section>
      </main>

      {/* Logout Modal */}
      {showLogout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
          <div className="bg-card border border-border p-6 max-w-sm w-full">
            <div className="flex items-center gap-3 mb-2">
              <AlertTriangle className="w-4 h-4 text-danger" />
              <h3 className="font-display text-lg font-medium">End session?</h3>
            </div>
            <p className="text-[13px] text-muted-foreground">You&apos;ll need to sign in again.</p>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowLogout(false)}
                className="flex-1 py-2 border border-border font-mono text-[10.5px] uppercase tracking-[0.14em] hover:bg-card transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleLogout}
                className="flex-1 py-2 bg-danger text-primary-foreground font-mono text-[10.5px] uppercase tracking-[0.14em] hover:opacity-90 transition-opacity"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  )
}
