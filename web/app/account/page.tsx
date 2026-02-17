'use client'

/**
 * Account Dashboard - Alive Edition
 *
 * A bold, immersive experience showcasing the unified auth system
 * with dramatic animations, real-time session visualization, and
 * connected services ecosystem.
 */

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/app/providers/auth-provider'
import { checkOAuthCallback } from '@/lib/auth-session'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import {
  User,
  Mail,
  Shield,
  Activity,
  Zap,
  CheckCircle,
  Loader2,
  AlertTriangle,
  Github,
  MessageCircle,
  Trophy,
  Code2,
  Sparkles,
  Clock,
  Globe,
  Fingerprint,
  Key,
  LogOut,
  ChevronRight,
  ExternalLink,
} from 'lucide-react'

interface ConnectedService {
  id: string
  name: string
  icon: React.ReactNode
  status: 'connected' | 'available' | 'coming-soon'
  description: string
  lastSync?: string
}

interface ActivityEvent {
  id: string
  type: 'login' | 'oauth' | 'api_key' | 'profile'
  description: string
  timestamp: string
  location?: string
}

export default function AccountDashboard() {
  const router = useRouter()
  const { user, isAuthenticated, isLoading } = useAuth()
  const [mounted, setMounted] = useState(false)
  const [time, setTime] = useState(new Date())
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)

  // Connected services (will come from API)
  const services: ConnectedService[] = [
    {
      id: 'github',
      name: 'GitHub',
      icon: <Github className="w-5 h-5" />,
      status: 'connected',
      description: 'Code repositories and contributions',
      lastSync: '2 minutes ago',
    },
    {
      id: 'forum',
      name: 'Community Forum',
      icon: <MessageCircle className="w-5 h-5" />,
      status: 'available',
      description: 'Discussions and support',
    },
    {
      id: 'hall-of-fame',
      name: 'Hall of Fame',
      icon: <Trophy className="w-5 h-5" />,
      status: 'available',
      description: 'Achievements and reputation',
    },
    {
      id: 'pcp-fun',
      name: 'PCP Fun',
      icon: <Sparkles className="w-5 h-5" />,
      status: 'available',
      description: 'Experimental features',
    },
    {
      id: 'api-keys',
      name: 'API Access',
      icon: <Key className="w-5 h-5" />,
      status: 'available',
      description: 'Service tokens for integrations',
    },
    {
      id: 'enterprise',
      name: 'Enterprise SSO',
      icon: <Globe className="w-5 h-5" />,
      status: 'coming-soon',
      description: 'SAML/OIDC integration',
    },
  ]

  // Recent activity (mock - will come from API)
  const recentActivity: ActivityEvent[] = [
    {
      id: '1',
      type: 'login',
      description: 'Signed in via GitHub OAuth',
      timestamp: 'Just now',
      location: 'Localhost',
    },
    {
      id: '2',
      type: 'oauth',
      description: 'Connected GitHub account',
      timestamp: '2 minutes ago',
    },
    {
      id: '3',
      type: 'profile',
      description: 'Profile created',
      timestamp: '5 minutes ago',
    },
  ]

  // Handle OAuth callback
  useEffect(() => {
    const wasOAuthCallback = checkOAuthCallback()
    if (wasOAuthCallback) return

    if (!isLoading && !isAuthenticated) {
      router.push('/login')
    }
  }, [isLoading, isAuthenticated, router])

  // Mount animation
  useEffect(() => {
    setMounted(true)
  }, [])

  // Live clock
  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(interval)
  }, [])

  // Logout handler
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
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="relative">
          <div className="absolute inset-0 blur-xl bg-gradient-to-r from-violet-600/30 to-cyan-600/30 animate-pulse" />
          <Loader2 className="relative w-12 h-12 text-white animate-spin" />
        </div>
      </div>
    )
  }

  if (!isAuthenticated) return null

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white overflow-hidden">
      <Navigation />

      {/* Animated background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-violet-600/10 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-cyan-600/10 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-radial from-violet-900/5 to-transparent" />

        {/* Grid overlay */}
        <div
          className="absolute inset-0 opacity-[0.02]"
          style={{
            backgroundImage: `
              linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
            `,
            backgroundSize: '50px 50px',
          }}
        />
      </div>

      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-24">
        {/* Hero Section */}
        <div
          className={`transition-all duration-1000 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
        >
          {/* Session status bar */}
          <div className="flex items-center justify-between mb-12 px-1">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                <div className="absolute inset-0 w-2 h-2 bg-emerald-400 rounded-full animate-ping" />
              </div>
              <span className="text-xs font-mono text-white/40 uppercase tracking-widest">
                Session Active
              </span>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-xs font-mono text-white/30 tabular-nums">
                {time.toLocaleTimeString()}
              </div>
              <button
                onClick={() => setShowLogoutConfirm(true)}
                className="flex items-center gap-2 px-3 py-1.5 text-xs font-mono text-white/40 hover:text-white/80
                         border border-white/10 hover:border-white/20 rounded-lg transition-all
                         hover:bg-white/5"
              >
                <LogOut className="w-3.5 h-3.5" />
                End Session
              </button>
            </div>
          </div>

          {/* Main profile */}
          <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 items-start">
            {/* Avatar & identity */}
            <div className="flex-shrink-0">
              <div className="relative group">
                {/* Glow effect */}
                <div className="absolute -inset-4 bg-gradient-to-br from-violet-600/20 via-cyan-600/20 to-violet-600/20
                              rounded-3xl blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                {/* Avatar container */}
                <div className="relative w-32 h-32 lg:w-40 lg:h-40 rounded-2xl overflow-hidden
                              border-2 border-white/10 group-hover:border-white/20 transition-colors">
                  {user?.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={user.displayName || 'User'}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-violet-600 to-cyan-600 flex items-center justify-center">
                      <User className="w-16 h-16 text-white/80" />
                    </div>
                  )}

                  {/* Overlay on hover */}
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100
                                transition-opacity flex items-center justify-center">
                    <span className="text-xs font-mono text-white/80">Change</span>
                  </div>
                </div>

                {/* OAuth badge */}
                <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-[#24292e] rounded-xl
                              border-2 border-[#0a0a0a] flex items-center justify-center
                              shadow-lg shadow-black/50">
                  <Github className="w-5 h-5 text-white" />
                </div>
              </div>
            </div>

            {/* Identity info */}
            <div className="flex-1 space-y-6">
              <div>
                <h1 className="text-4xl lg:text-5xl font-bold tracking-tight mb-2">
                  <span className="bg-gradient-to-r from-white via-white to-white/60
                                 bg-clip-text text-transparent">
                    {user?.displayName || 'Anonymous'}
                  </span>
                </h1>
                <div className="flex items-center gap-3 text-white/40">
                  <Mail className="w-4 h-4" />
                  <span className="font-mono text-sm">{user?.email}</span>
                </div>
              </div>

              {/* Identity verification badges */}
              <div className="flex flex-wrap gap-3">
                <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20
                              rounded-lg backdrop-blur-sm">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-mono text-emerald-400">Email Verified</span>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 bg-violet-500/10 border border-violet-500/20
                              rounded-lg backdrop-blur-sm">
                  <Github className="w-4 h-4 text-violet-400" />
                  <span className="text-xs font-mono text-violet-400">GitHub Connected</span>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 bg-cyan-500/10 border border-cyan-500/20
                              rounded-lg backdrop-blur-sm">
                  <Shield className="w-4 h-4 text-cyan-400" />
                  <span className="text-xs font-mono text-cyan-400">Session Secured</span>
                </div>
              </div>

              {/* Quick stats */}
              <div className="grid grid-cols-3 gap-4 max-w-md">
                <div className="text-center p-4 bg-white/5 rounded-xl border border-white/5">
                  <div className="text-2xl font-bold text-white">0</div>
                  <div className="text-[10px] font-mono text-white/30 uppercase tracking-wider mt-1">Profiles</div>
                </div>
                <div className="text-center p-4 bg-white/5 rounded-xl border border-white/5">
                  <div className="text-2xl font-bold text-white">0</div>
                  <div className="text-[10px] font-mono text-white/30 uppercase tracking-wider mt-1">API Calls</div>
                </div>
                <div className="text-center p-4 bg-white/5 rounded-xl border border-white/5">
                  <div className="text-2xl font-bold text-emerald-400">Active</div>
                  <div className="text-[10px] font-mono text-white/30 uppercase tracking-wider mt-1">Status</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Divider with animation */}
        <div className="my-16 relative">
          <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
          <div className="absolute left-1/2 -translate-x-1/2 -top-3 px-4 bg-[#0a0a0a]">
            <Activity className="w-6 h-6 text-white/20" />
          </div>
        </div>

        {/* Two-column layout for services and activity */}
        <div className="grid lg:grid-cols-5 gap-8">
          {/* Connected Services - 3 cols */}
          <div className={`lg:col-span-3 space-y-6 transition-all duration-700 delay-200
                          ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold flex items-center gap-3">
                <Globe className="w-5 h-5 text-violet-400" />
                Connected Services
              </h2>
              <span className="text-xs font-mono text-white/30">
                {services.filter(s => s.status === 'connected').length} of {services.length} connected
              </span>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              {services.map((service, index) => (
                <div
                  key={service.id}
                  className={`group relative p-5 rounded-2xl border transition-all duration-300 cursor-pointer
                    ${service.status === 'connected'
                      ? 'bg-gradient-to-br from-violet-500/10 to-cyan-500/10 border-white/10 hover:border-white/20'
                      : service.status === 'available'
                      ? 'bg-white/5 border-white/5 hover:border-white/10 hover:bg-white/10'
                      : 'bg-white/[0.02] border-white/5 opacity-50'
                    }`}
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className={`p-2 rounded-xl ${
                      service.status === 'connected'
                        ? 'bg-violet-500/20 text-violet-300'
                        : 'bg-white/10 text-white/40'
                    }`}>
                      {service.icon}
                    </div>
                    {service.status === 'connected' && (
                      <div className="flex items-center gap-1.5 text-[10px] font-mono text-emerald-400">
                        <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                        Active
                      </div>
                    )}
                    {service.status === 'coming-soon' && (
                      <span className="text-[10px] font-mono text-white/20 uppercase tracking-wider">
                        Coming Soon
                      </span>
                    )}
                  </div>

                  <h3 className="font-medium text-white mb-1">{service.name}</h3>
                  <p className="text-xs text-white/40">{service.description}</p>

                  {service.lastSync && (
                    <div className="mt-3 flex items-center gap-2 text-[10px] font-mono text-white/30">
                      <Clock className="w-3 h-3" />
                      Synced {service.lastSync}
                    </div>
                  )}

                  {service.status !== 'coming-soon' && (
                    <ChevronRight className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/0
                                             group-hover:text-white/40 transition-all" />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Activity Feed - 2 cols */}
          <div className={`lg:col-span-2 space-y-6 transition-all duration-700 delay-300
                          ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold flex items-center gap-3">
                <Activity className="w-5 h-5 text-cyan-400" />
                Recent Activity
              </h2>
              <button className="text-xs font-mono text-white/30 hover:text-white/60 transition-colors">
                View All
              </button>
            </div>

            <div className="space-y-3">
              {recentActivity.map((event, index) => (
                <div
                  key={event.id}
                  className="relative pl-6 pr-4 py-4 group"
                  style={{ animationDelay: `${index * 150}ms` }}
                >
                  {/* Timeline line */}
                  {index < recentActivity.length - 1 && (
                    <div className="absolute left-[11px] top-8 bottom-0 w-px bg-white/10" />
                  )}

                  {/* Timeline dot */}
                  <div className="absolute left-0 top-5 w-6 h-6 rounded-full bg-white/5 border border-white/10
                                flex items-center justify-center group-hover:border-white/20 transition-colors">
                    <div className="w-2 h-2 rounded-full bg-cyan-400" />
                  </div>

                  <div className="bg-white/5 rounded-xl p-4 border border-white/5 group-hover:border-white/10
                                transition-colors">
                    <p className="text-sm text-white/80 mb-1">{event.description}</p>
                    <div className="flex items-center gap-3 text-[10px] font-mono text-white/30">
                      <span>{event.timestamp}</span>
                      {event.location && (
                        <>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <Fingerprint className="w-3 h-3" />
                            {event.location}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Session info card */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-violet-500/10 to-cyan-500/10
                          border border-white/10">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-xl bg-violet-500/20">
                  <Shield className="w-5 h-5 text-violet-300" />
                </div>
                <div>
                  <h3 className="font-medium text-white">Session Security</h3>
                  <p className="text-xs text-white/40">Your connection is encrypted</p>
                </div>
              </div>

              <div className="space-y-3 text-xs font-mono">
                <div className="flex justify-between text-white/40">
                  <span>Session ID</span>
                  <span className="text-white/60">{user?.id?.slice(0, 8)}...{user?.id?.slice(-4)}</span>
                </div>
                <div className="flex justify-between text-white/40">
                  <span>Auth Method</span>
                  <span className="text-white/60">GitHub OAuth 2.0</span>
                </div>
                <div className="flex justify-between text-white/40">
                  <span>Token Expires</span>
                  <span className="text-emerald-400">In 7 days</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Developer Section */}
        <div className={`mt-16 p-8 rounded-3xl border border-white/10 bg-gradient-to-br from-violet-500/5 to-cyan-500/5
                        transition-all duration-700 delay-500
                        ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-violet-500/20 to-cyan-500/20">
                <Code2 className="w-8 h-8 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-white mb-1">Developer Access</h3>
                <p className="text-sm text-white/40">
                  Generate API keys and service tokens for your integrations
                </p>
              </div>
            </div>
            <button className="flex items-center gap-2 px-6 py-3 bg-white text-black font-medium
                             rounded-xl hover:bg-white/90 transition-colors group">
              <Key className="w-4 h-4" />
              Generate API Key
              <ExternalLink className="w-4 h-4 opacity-0 -ml-2 group-hover:opacity-100 group-hover:ml-0
                                       transition-all duration-300" />
            </button>
          </div>
        </div>
      </main>

      {/* Logout confirmation modal */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4
                       bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-[#151515] border border-white/10 rounded-2xl p-6 max-w-sm w-full
                         animate-in zoom-in-95 duration-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 rounded-xl bg-red-500/10">
                <AlertTriangle className="w-6 h-6 text-red-400" />
              </div>
              <div>
                <h3 className="font-semibold text-white">End Session?</h3>
                <p className="text-sm text-white/40">You'll need to sign in again</p>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 px-4 py-2.5 text-sm font-medium text-white/60
                         border border-white/10 rounded-xl hover:bg-white/5 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleLogout}
                className="flex-1 px-4 py-2.5 text-sm font-medium text-white
                         bg-red-500 rounded-xl hover:bg-red-600 transition-colors"
              >
                Log Out
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  )
}
