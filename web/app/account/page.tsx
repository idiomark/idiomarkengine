'use client'

/**
 * Account Dashboard
 *
 * Matches existing site aesthetic:
 * - Dark mode with gold/amber accents
 * - Digital archaeology theme (modern, not craft)
 * - Clean, minimal, tech-forward
 * - Lucide icons + monospace labels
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
  Activity,
  LogOut,
  Github,
  MessageCircle,
  Trophy,
  Sparkles,
  Key,
  ChevronRight,
  Fingerprint,
  Zap,
  Globe,
  Cpu,
  ExternalLink,
  AlertTriangle,
  Bug,
} from 'lucide-react'

interface ServiceCard {
  id: string
  name: string
  icon: React.ReactNode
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

  const services: ServiceCard[] = [
    { id: 'github', name: 'GitHub', icon: <Github className="w-4 h-4" />, status: 'active', description: 'Source repositories', href: 'https://github.com/idiomark/idiomarkengine', external: true },
    { id: 'forum', name: 'Community Forum', icon: <MessageCircle className="w-4 h-4" />, status: 'available', description: 'Discussions & support', href: '/community' },
    { id: 'hof', name: 'Hall of Fame', icon: <Trophy className="w-4 h-4" />, status: 'available', description: 'Achievements & reputation', href: '/hall-of-fame' },
    { id: 'bounties', name: 'Bounties', icon: <Bug className="w-4 h-4" />, status: 'available', description: 'Open bounties', href: '/bounties' },
    { id: 'fun', name: 'Idiomark Fun', icon: <Sparkles className="w-4 h-4" />, status: 'available', description: 'Experimental features', href: '/fun' },
    { id: 'api', name: 'API Access', icon: <Key className="w-4 h-4" />, status: 'available', description: 'Service tokens', href: '/dev' },
    { id: 'enterprise', name: 'Enterprise', icon: <Globe className="w-4 h-4" />, status: 'coming-soon', description: 'Organization SSO' },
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
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <span className="font-mono text-xs text-muted-foreground uppercase tracking-wider">Loading</span>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) return null

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="relative max-w-6xl mx-auto px-4 md:px-6 lg:px-8 pt-24 pb-16">
        {/* Header */}
        <header className={cn(
          'mb-12 transition-all duration-700',
          mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        )}>
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
              <span className="font-mono text-[10px] text-primary uppercase tracking-[0.2em]">Session Active</span>
            </div>
            <button
              onClick={() => setShowLogout(true)}
              className="flex items-center gap-2 px-3 py-1.5 font-mono text-xs text-muted-foreground hover:text-primary transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>

          {/* Main identity section */}
          <div className="flex flex-col md:flex-row gap-8 items-start">
            {/* Avatar */}
            <div className="relative group">
              <div className="w-24 h-24 md:w-28 md:h-28 rounded archive-border overflow-hidden bg-card">
                {user?.avatarUrl ? (
                  <img src={user.avatarUrl} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <User className="w-10 h-10 text-muted-foreground" />
                  </div>
                )}
              </div>
              {/* Status badge */}
              <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-card rounded-full archive-border flex items-center justify-center">
                <Github className="w-3.5 h-3.5 text-primary" />
              </div>
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl md:text-3xl font-light tracking-tight text-foreground mb-1">
                {user?.displayName || 'User'}
              </h1>
              <div className="flex items-center gap-2 text-muted-foreground mb-4">
                <Mail className="w-3.5 h-3.5" />
                <span className="font-mono text-sm">{user?.email}</span>
              </div>

              {/* Badges */}
              <div className="flex flex-wrap gap-2">
                <div className="flex items-center gap-1.5 px-2.5 py-1 bg-primary/10 border border-primary/20 rounded text-xs font-mono text-primary">
                  <Shield className="w-3 h-3" />
                  <span>Verified</span>
                </div>
                <div className="flex items-center gap-1.5 px-2.5 py-1 bg-card border border-border rounded text-xs font-mono text-muted-foreground">
                  <Github className="w-3 h-3" />
                  <span>GitHub Connected</span>
                </div>
                <div className="flex items-center gap-1.5 px-2.5 py-1 bg-card border border-border rounded text-xs font-mono text-muted-foreground">
                  <Fingerprint className="w-3 h-3" />
                  <span>Session Secured</span>
                </div>
              </div>
            </div>

            {/* Quick stats */}
            <div className="hidden lg:flex gap-3">
              <div className="w-24 p-4 bg-card border border-border rounded text-center">
                <div className="text-2xl font-light text-primary">0</div>
                <div className="text-[9px] font-mono text-muted-foreground uppercase tracking-wider mt-1">Profiles</div>
              </div>
              <div className="w-24 p-4 bg-card border border-border rounded text-center">
                <div className="text-2xl font-light text-primary">7</div>
                <div className="text-[9px] font-mono text-muted-foreground uppercase tracking-wider mt-1">Days Left</div>
              </div>
            </div>
          </div>
        </header>

        {/* Services Grid */}
        <section className={cn(
          'mb-12 transition-all duration-700 delay-100',
          mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        )}>
          <div className="flex items-center justify-between mb-6">
            <h2 className="flex items-center gap-2 text-lg font-light">
              <Cpu className="w-4 h-4 text-primary" />
              <span>Connected Services</span>
            </h2>
            <span className="font-mono text-[10px] text-muted-foreground uppercase tracking-wider">
              {services.filter(s => s.status === 'active').length} Active
            </span>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {services.map((service, index) => {
              const cardContent = (
                <>
                  <div className="flex items-start justify-between mb-3">
                    <div className={cn(
                      'p-2 rounded',
                      service.status === 'active' ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
                    )}>
                      {service.icon}
                    </div>
                    {service.status === 'active' && (
                      <div className="flex items-center gap-1 text-[9px] font-mono text-primary uppercase tracking-wider">
                        <div className="w-1.5 h-1.5 bg-primary rounded-full" />
                        Active
                      </div>
                    )}
                    {service.status === 'coming-soon' && (
                      <span className="text-[9px] font-mono text-muted-foreground uppercase tracking-wider">
                        Soon
                      </span>
                    )}
                  </div>

                  <h3 className="font-medium text-sm mb-0.5">{service.name}</h3>
                  <p className="text-xs text-muted-foreground">{service.description}</p>

                  {service.status !== 'coming-soon' && (
                    <div className="flex items-center gap-1 mt-3 text-[10px] font-mono text-muted-foreground group-hover:text-primary transition-colors">
                      <span>Open</span>
                      <ChevronRight className="w-3 h-3" />
                    </div>
                  )}
                </>
              )

              if (service.status === 'coming-soon' || !service.href) {
                return (
                  <div
                    key={service.id}
                    className="p-4 bg-card border border-border rounded opacity-40"
                  >
                    {cardContent}
                  </div>
                )
              }

              if (service.external) {
                return (
                  <a
                    key={service.id}
                    href={service.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group p-4 bg-card border border-border rounded transition-all duration-300 hover:border-primary/40 hover:bg-card/80 block"
                  >
                    {cardContent}
                  </a>
                )
              }

              return (
                <Link
                  key={service.id}
                  href={service.href}
                  className="group p-4 bg-card border border-border rounded transition-all duration-300 hover:border-primary/40 hover:bg-card/80 block"
                >
                  {cardContent}
                </Link>
              )
            })}
          </div>
        </section>

        {/* Activity + Security */}
        <div className={cn(
          'grid lg:grid-cols-5 gap-6 mb-12 transition-all duration-700 delay-200',
          mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        )}>
          {/* Activity */}
          <div className="lg:col-span-3 bg-card border border-border rounded p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="flex items-center gap-2 text-sm font-light">
                <Activity className="w-4 h-4 text-primary" />
                <span>Recent Activity</span>
              </h3>
              <span className="text-[10px] font-mono text-muted-foreground">View All</span>
            </div>

            <div className="space-y-2">
              <ActivityItem
                icon={<Shield className="w-3.5 h-3.5" />}
                label="Session authenticated"
                sub="Via GitHub OAuth"
                time="Just now"
              />
              <ActivityItem
                icon={<Github className="w-3.5 h-3.5" />}
                label="GitHub account linked"
                sub="Repository access confirmed"
                time="2m ago"
              />
              <ActivityItem
                icon={<User className="w-3.5 h-3.5" />}
                label="Profile created"
                sub="Identity record established"
                time="5m ago"
              />
            </div>
          </div>

          {/* Session Security */}
          <div className="lg:col-span-2 bg-card border border-border rounded p-5">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 bg-primary/10 rounded">
                <Fingerprint className="w-4 h-4 text-primary" />
              </div>
              <div>
                <h3 className="text-sm font-light">Session Security</h3>
                <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">Encrypted</p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between text-xs">
                <span className="font-mono text-muted-foreground">Method</span>
                <span>GitHub OAuth 2.0</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="font-mono text-muted-foreground">Expires</span>
                <span className="text-primary">In 7 days</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="font-mono text-muted-foreground">Session ID</span>
                <span className="font-mono text-muted-foreground">
                  {user?.id?.slice(0, 8)}...
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Developer CTA */}
        <div className={cn(
          'transition-all duration-700 delay-300',
          mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        )}>
          <Link
            href="/dev"
            className="p-6 bg-gradient-to-r from-card to-card/50 border border-border rounded flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:border-primary/30 transition-colors block"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary/10 rounded">
                <Zap className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-light">Developer Access</h3>
                <p className="text-sm text-muted-foreground">
                  Generate API keys and service tokens
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground font-mono text-xs uppercase tracking-wider rounded hover:bg-primary/90 transition-colors group">
              <Key className="w-3.5 h-3.5" />
              Open Dev Hub
              <ExternalLink className="w-3 h-3 opacity-0 -ml-1 group-hover:opacity-100 group-hover:ml-0 transition-all" />
            </div>
          </Link>
        </div>
      </main>

      {/* Logout Modal */}
      {showLogout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
          <div className="bg-card border border-border rounded-lg p-6 max-w-sm w-full">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-destructive/10 rounded">
                <AlertTriangle className="w-5 h-5 text-destructive" />
              </div>
              <div>
                <h3 className="font-light">End Session?</h3>
                <p className="text-xs text-muted-foreground">You'll need to sign in again</p>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowLogout(false)}
                className="flex-1 py-2 border border-border text-sm font-mono hover:bg-muted transition-colors rounded"
              >
                Cancel
              </button>
              <button
                onClick={handleLogout}
                className="flex-1 py-2 bg-destructive text-destructive-foreground text-sm font-mono hover:bg-destructive/90 transition-colors rounded"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  )
}

function ActivityItem({ icon, label, sub, time }: {
  icon: React.ReactNode
  label: string
  sub: string
  time: string
}) {
  return (
    <div className="flex items-center gap-3 p-2 -mx-2 rounded hover:bg-muted/30 transition-colors">
      <div className="p-1.5 bg-muted rounded text-muted-foreground">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm">{label}</p>
        <p className="text-[11px] text-muted-foreground">{sub}</p>
      </div>
      <span className="text-[10px] font-mono text-muted-foreground">{time}</span>
    </div>
  )
}
