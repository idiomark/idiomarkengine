'use client'

/**
 * Adapter Signup Form Component
 *
 * A reusable component for displaying adapter-based signup forms.
 * Can be used on various pages that need adapter authentication.
 */

import { useState } from 'react'
import {
  Github,
  Twitter,
  Loader2
} from 'lucide-react'

// Adapter configuration
export interface AdapterConfig {
  id: string
  name: string
  icon: React.ComponentType<{ className?: string }> | null
  color: string
  available: boolean
}

// Default adapters
export const defaultAdapters: AdapterConfig[] = [
  { id: 'github', name: 'GitHub', icon: Github, color: '#6e5494', available: true },
  { id: 'twitter', name: 'Twitter', icon: Twitter, color: '#1DA1F2', available: false },
  { id: 'reddit', name: 'Reddit', icon: null, color: '#FF4500', available: false },
  { id: 'discord', name: 'Discord', icon: null, color: '#5865F2', available: false },
  { id: 'youtube', name: 'YouTube', icon: null, color: '#FF0000', available: false },
  { id: 'bluesky', name: 'Bluesky', icon: null, color: '#0285FF', available: false },
  { id: 'mastodon', name: 'Mastodon', icon: null, color: '#6364FF', available: false },
  { id: 'linkedin', name: 'LinkedIn', icon: null, color: '#0A66C2', available: false },
]

interface SignupFormProps {
  adapters?: AdapterConfig[]
  onAdapterClick?: (adapterId: string) => void
  title?: string
  subtitle?: string
  footerText?: string
  className?: string
}

// Custom icons for platforms without lucide icons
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

function YouTubeIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
    </svg>
  )
}

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
    </svg>
  )
}

// Get the icon component for an adapter
function getAdapterIcon(adapter: AdapterConfig, className?: string) {
  if (adapter.icon) {
    const Icon = adapter.icon
    return <Icon className={className} />
  }

  // Custom icons for specific adapters
  switch (adapter.id) {
    case 'reddit':
      return <RedditIcon className={className} />
    case 'discord':
      return <DiscordIcon className={className} />
    case 'bluesky':
      return <BlueskyIcon className={className} />
    case 'mastodon':
      return <MastodonIcon className={className} />
    case 'youtube':
      return <YouTubeIcon className={className} />
    case 'linkedin':
      return <LinkedInIcon className={className} />
    default:
      return null
  }
}

export function SignupForm({
  adapters = defaultAdapters,
  onAdapterClick,
  title = 'Create Your Idiomark Cloud Account',
  subtitle = 'Sign up using any supported adapter. Your personality profile will be linked to your chosen identity provider.',
  footerText = 'No password required. Your connected account IS your identity.',
  className = '',
}: SignupFormProps) {
  const [loadingAdapter, setLoadingAdapter] = useState<string | null>(null)

  const handleAdapterClick = (adapterId: string) => {
    setLoadingAdapter(adapterId)

    if (onAdapterClick) {
      onAdapterClick(adapterId)
    } else {
      // Default behavior - log to console
      console.log(`[Idiomark Cloud] Initiating ${adapterId} OAuth flow...`)
      setTimeout(() => {
        setLoadingAdapter(null)
      }, 1500)
    }
  }

  return (
    <div className={`cloud-card ${className}`}>
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="cloud-title text-3xl mb-2">
          {title.split(' ').map((word, i) =>
            word.toLowerCase().includes('cloud') || word.toLowerCase().includes('idiomark')
              ? <span key={i} className="text-[var(--cloud-primary)]">{word} </span>
              : <span key={i}>{word} </span>
          )}
        </h1>
        <p className="cloud-subtitle">{subtitle}</p>
      </div>

      {/* Adapter Grid */}
      <div className="adapter-grid">
        {adapters.map((adapter) => (
          <button
            key={adapter.id}
            data-adapter={adapter.id}
            className="adapter-button"
            onClick={() => handleAdapterClick(adapter.id)}
            disabled={loadingAdapter !== null || !adapter.available}
            style={{ opacity: adapter.available ? 1 : 0.5 }}
          >
            {loadingAdapter === adapter.id ? (
              <Loader2 className="w-6 h-6 animate-spin" />
            ) : (
              getAdapterIcon(adapter, 'w-6 h-6')
            )}
            <span>{adapter.name}</span>
            {!adapter.available && <span className="text-[0.5rem] opacity-50">Soon</span>}
          </button>
        ))}
      </div>

      {/* Footer */}
      <p className="cloud-footer-text">
        {footerText.split('\n').map((line, i) => (
          <span key={i}>
            {line.split(' ').map((word, j) =>
              word.toUpperCase() === 'IS'
                ? <strong key={j}>{word} </strong>
                : <span key={j}>{word} </span>
            )}
            {i < footerText.split('\n').length - 1 && <br />}
          </span>
        ))}
      </p>
    </div>
  )
}

export default SignupForm
