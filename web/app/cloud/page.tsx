'use client'

/**
 * Idiomark Cloud Dashboard Page
 * Matches main site's "Digital Archaeology" aesthetic
 *
 * Integrates with browser extension for:
 * - Identity transfer via postMessage
 * - Profile sync with Cabinet API
 * - Cross-device authentication
 */

import { useState, useEffect, useCallback } from 'react'
import { cn } from '@/lib/utils'
import {
  Github,
  Twitter,
  MessageCircle,
  Youtube,
  Linkedin,
  Loader2,
  ArrowRight,
  Shield,
  CheckCircle2,
  AlertCircle,
  Download
} from 'lucide-react'

// API base URL from environment
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3002'

// Extension status interface
interface ExtensionStatus {
  installed: boolean
  authenticated: boolean
  hasIdentity: boolean
  identity?: {
    publicKey: string
    userId?: string
    provider?: string
  } | null
}

// Adapter configuration
const adapters = [
  { id: 'github', name: 'GitHub', icon: Github },
  { id: 'twitter', name: 'X', icon: Twitter },
  { id: 'reddit', name: 'Reddit', icon: MessageCircle },
  { id: 'discord', name: 'Discord', icon: MessageCircle },
  { id: 'youtube', name: 'YouTube', icon: Youtube },
  { id: 'bluesky', name: 'Bluesky', icon: Twitter },
  { id: 'mastodon', name: 'Mastodon', icon: MessageCircle },
  { id: 'linkedin', name: 'LinkedIn', icon: Linkedin },
] as const

type AdapterId = typeof adapters[number]['id']

// Custom icons
function RedditIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 0 1 4.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 0 1 .14-.197.35.35 0 0 1 .238-.042l2.906.617a1.214 1.214 0 0 1 1.108-.701zM9.25 12C8.561 12 8 12.562 8 13.25c0 .687.561 1.248 1.25 1.248.687 0 1.248-.561 1.248-1.249 0-.688-.561-1.249-1.249-1.249zm5.5 0c-.687 0-1.248.561-1.248 1.25 0 .687.561 1.248 1.249 1.248.688 0 1.249-.561 1.249-1.249 0-.687-.562-1.249-1.25-1.249zm-5.466 3.99a.327.327 0 0 0-.231.094.33.33 0 0 0 0 .463c.842.842 2.484.913 2.961.913.477 0 2.105-.056 2.961-.913a.361.361 0 0 0 .029-.463.33.33 0 0 0-.464 0c-.547.533-1.684.73-2.512.73-.828 0-1.979-.196-2.512-.73a.326.326 0 0 0-.232-.095z"/>
    </svg>
  )
}

function DiscordIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z"/>
    </svg>
  )
}

function BlueskyIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 10.8c-1.087-2.114-4.046-6.053-6.798-7.995C2.566.944 1.561 1.266.902 1.565.139 1.908 0 3.08 0 3.768c0 .69.378 5.65.624 6.479.815 2.736 3.713 3.66 6.383 3.364.136-.02.275-.039.415-.056-.138.022-.276.04-.415.056-3.912.58-7.387 2.005-2.83 7.078 5.013 5.19 6.87-1.113 7.823-4.308.953 3.195 2.05 9.271 7.733 4.308 4.267-4.308 1.172-6.498-2.74-7.078a8.741 8.741 0 0 1-.415-.056c.14.017.279.036.415.056 2.67.297 5.568-.628 6.383-3.364.246-.828.624-5.79.624-6.478 0-.69-.139-1.861-.902-2.206-.659-.298-1.664-.62-4.3 1.24C16.046 4.748 13.087 8.687 12 10.8Z"/>
    </svg>
  )
}

function MastodonIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M23.268 5.313c-.35-2.578-2.617-4.61-5.304-5.004C17.51.242 15.792 0 11.813 0h-.03c-3.98 0-4.835.242-5.288.309C3.882.692 1.496 2.518.917 5.127.64 6.412.61 7.837.661 9.143c.074 1.874.088 3.745.26 5.611.118 1.24.325 2.47.62 3.68.55 2.237 2.777 4.098 4.96 4.857 2.336.792 4.849.923 7.256.38.265-.061.527-.132.786-.213.585-.184 1.27-.39 1.774-.753a.057.057 0 0 0 .023-.043v-1.809a.052.052 0 0 0-.02-.041.053.053 0 0 0-.046-.01 20.282 20.282 0 0 1-4.709.545c-2.73 0-3.463-1.284-3.674-1.818a5.593 5.593 0 0 1-.319-1.433.053.053 0 0 1 .066-.054c1.517.363 3.072.546 4.632.546.376 0 .75 0 1.125-.01 1.57-.044 3.224-.124 4.768-.422.038-.008.077-.015.11-.024 2.435-.464 4.753-1.92 4.989-5.604.008-.145.03-1.52.03-1.67.002-.512.167-3.63-.024-5.545zm-3.748 9.195h-2.561V8.29c0-1.309-.55-1.976-1.67-1.976-1.23 0-1.846.79-1.846 2.35v3.403h-2.546V8.663c0-1.56-.617-2.35-1.848-2.35-1.112 0-1.668.668-1.668 1.977v6.218H4.822V8.102c0-1.31.337-2.35 1.011-3.12.696-.77 1.608-1.164 2.74-1.164 1.311 0 2.302.5 2.962 1.498l.638 1.06.638-1.06c.66-.999 1.65-1.498 2.96-1.498 1.13 0 2.043.395 2.74 1.164.675.77 1.012 1.81 1.012 3.12z"/>
    </svg>
  )
}

function getAdapterIcon(adapterId: AdapterId, className?: string) {
  switch (adapterId) {
    case 'reddit': return <RedditIcon className={className} />
    case 'discord': return <DiscordIcon className={className} />
    case 'bluesky': return <BlueskyIcon className={className} />
    case 'mastodon': return <MastodonIcon className={className} />
    default:
      const Icon = adapters.find(a => a.id === adapterId)?.icon
      return Icon ? <Icon className={className} /> : null
  }
}

export default function CloudPage() {
  const [mounted, setMounted] = useState(false)
  const [loadingAdapter, setLoadingAdapter] = useState<AdapterId | null>(null)
  const [extensionStatus, setExtensionStatus] = useState<ExtensionStatus>({
    installed: false,
    authenticated: false,
    hasIdentity: false
  })

  // Check for extension on mount and listen for extension messages
  useEffect(() => {
    const timer = requestAnimationFrame(() => setMounted(true))

    // Listen for extension messages
    const handleExtensionMessage = (event: MessageEvent) => {
      // Only accept messages from our extension
      if (!event.data || typeof event.data.type !== 'string') return
      if (!event.data.type.startsWith('IDIOMARK_')) return

      console.log('[Idiomark Cloud] Received extension message:', event.data.type)

      switch (event.data.type) {
        case 'IDIOMARK_EXTENSION_READY':
        case 'IDIOMARK_EXTENSION_STATUS':
          setExtensionStatus({
            installed: true,
            authenticated: event.data.authenticated || false,
            hasIdentity: event.data.hasIdentity || false,
            identity: event.data.identity || null
          })
          break

        case 'IDIOMARK_IDENTITY_TRANSFER_RESULT':
          if (event.data.success) {
            console.log('[Idiomark Cloud] Identity transfer successful')
            setExtensionStatus(prev => ({
              ...prev,
              authenticated: true,
              hasIdentity: true
            }))
          } else {
            console.error('[Idiomark Cloud] Identity transfer failed:', event.data.error)
          }
          setLoadingAdapter(null)
          break

        case 'IDIOMARK_SYNC_RESULT':
          console.log('[Idiomark Cloud] Sync result:', event.data)
          break

        case 'IDIOMARK_AUTH_SUCCESS':
          setExtensionStatus(prev => ({
            ...prev,
            authenticated: true,
            hasIdentity: true,
            identity: event.data?.identity
          }))
          break
      }
    }

    window.addEventListener('message', handleExtensionMessage)

    // Check if extension is installed
    const checkExtension = () => {
      window.postMessage({ type: 'IDIOMARK_CHECK_EXTENSION' }, '*')
    }

    // Check immediately and then periodically
    checkExtension()
    const interval = setInterval(checkExtension, 2000)

    return () => {
      cancelAnimationFrame(timer)
      window.removeEventListener('message', handleExtensionMessage)
      clearInterval(interval)
    }
  }, [])

  const handleAdapterClick = (adapterId: AdapterId) => {
    setLoadingAdapter(adapterId)
    console.log(`[Idiomark Cloud] Initiating ${adapterId} OAuth flow...`)

    // If extension is installed and has identity, just trigger sync
    if (extensionStatus.installed && extensionStatus.hasIdentity && extensionStatus.authenticated) {
      window.postMessage({ type: 'IDIOMARK_REQUEST_SYNC' }, '*')
      setLoadingAdapter(null)
      return
    }

    // GitHub OAuth - real implementation
    if (adapterId === 'github') {
      // Redirect to Fastify OAuth initiation endpoint
      // This will redirect user to GitHub, then back to callback
      const redirectPath = '/cloud/dashboard'
      window.location.href = `${API_URL}/api/v1/auth/oauth/github?redirect=${encodeURIComponent(redirectPath)}`
      return
    }

    // Other adapters - placeholder for now
    setTimeout(() => {
      console.log(`[Idiomark Cloud] ${adapterId} OAuth not yet implemented`)
      setLoadingAdapter(null)
    }, 1500)
  }

  /**
   * Send identity to browser extension after OAuth callback
   * Called from dashboard page when returning from OAuth
   */
  const sendIdentityToExtension = useCallback((identityData: {
    privateKey: string
    publicKey: string
    userId: string
    provider: string
  }) => {
    if (!extensionStatus.installed) {
      console.warn('[Idiomark Cloud] Extension not installed, skipping identity transfer')
      return
    }

    window.postMessage({
      type: 'IDIOMARK_IDENTITY_TRANSFER',
      privateKey: identityData.privateKey,
      publicKey: identityData.publicKey,
      userId: identityData.userId,
      provider: identityData.provider,
      timestamp: Date.now()
    }, '*')
  }, [extensionStatus.installed])

  return (
    <>
      {/* Background */}
      <div className="absolute inset-0 archive-grid opacity-30" />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

        <div className="relative max-w-6xl mx-auto px-4 md:px-6 lg:px-8 py-24 md:py-32">
          <div className={cn(
            "max-w-3xl transition-all duration-700",
            mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          )}>
            {/* Badge */}
            <div className="inline-flex items-center gap-3 mb-8">
              <div className="h-px w-8 bg-primary/40" />
              <span className="font-mono text-[11px] tracking-[0.2em] uppercase text-primary/70">
                Identity Infrastructure
              </span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-light text-foreground mb-6 leading-[1.1] tracking-tight">
              Your identity,
              <br />
              <span className="text-primary font-normal">everywhere.</span>
            </h1>

            {/* Subheadline */}
            <p className="text-lg md:text-xl text-muted-foreground max-w-xl leading-relaxed mb-10 font-light">
              One account. Any adapter. Your personality synced across every AI.
            </p>

            {/* Adapters */}
            <div className={cn(
              "transition-all duration-700 delay-100",
              mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            )}>
              <div className="flex items-center gap-3 mb-6">
                <span className="font-mono text-[11px] tracking-[0.15em] uppercase text-primary/60">
                  Connect with
                </span>
                <div className="flex-1 h-px bg-border/50" />
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {adapters.map((adapter) => (
                  <button
                    key={adapter.id}
                    type="button"
                    onClick={() => handleAdapterClick(adapter.id)}
                    disabled={loadingAdapter !== null}
                    className={cn(
                      "flex items-center gap-3 p-4 border border-border/50 bg-card/50",
                      "font-mono text-sm text-muted-foreground",
                      "hover:border-primary/50 hover:text-foreground hover:bg-card",
                      "transition-all duration-200",
                      "disabled:opacity-50 disabled:cursor-not-allowed"
                    )}
                  >
                    {loadingAdapter === adapter.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      getAdapterIcon(adapter.id, 'w-4 h-4')
                    )}
                    <span>{adapter.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className={cn(
              "mt-12 pt-8 border-t border-border/50 transition-all duration-700 delay-200",
              mounted ? "opacity-100" : "opacity-0"
            )}>
              {/* Extension Status */}
              <div className="flex items-center gap-4 mb-4">
                {extensionStatus.installed ? (
                  <div className="flex items-center gap-2 text-sm">
                    {extensionStatus.authenticated ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-green-500" />
                        <span className="text-muted-foreground">Extension connected</span>
                        {extensionStatus.identity?.provider && (
                          <span className="text-primary/80">via {extensionStatus.identity.provider}</span>
                        )}
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-4 h-4 text-yellow-500" />
                        <span className="text-muted-foreground">Extension installed - connect an adapter to sync</span>
                      </>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Download className="w-4 h-4" />
                    <span>
                      Install the{' '}
                      <a
                        href="/download"
                        className="text-primary hover:text-primary/80 underline underline-offset-2"
                      >
                        Idiomark Browser Extension
                      </a>
                      {' '}for cross-device sync
                    </span>
                  </div>
                )}
              </div>

              <p className="font-mono text-xs text-muted-foreground/60">
                No password required. Your connected account <span className="text-primary/80">IS</span> your identity.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
