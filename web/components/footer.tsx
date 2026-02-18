'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Heart, Cloud } from 'lucide-react'

// GitHub icon SVG
function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
    </svg>
  )
}

export function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="mt-20 py-8 relative">
      {/* Grid that fades in starting at the logo */}
      <div className="absolute inset-0 archive-grid opacity-20 [mask-image:linear-gradient(to_bottom,transparent_0%,transparent_30%,black_60%)] [-webkit-mask-image:linear-gradient(to_bottom,transparent_0%,transparent_30%,black_60%)]" />

      <div className="relative max-w-6xl mx-auto px-4 flex flex-col items-center justify-center gap-4">
        {/* Logo */}
        <div className="relative w-8 h-8">
          <Image
            src="/brand/logos/pcp.bl.gld.png"
            alt="PCP"
            fill
            className="object-contain"
          />
        </div>

        {/* Links - ghost style */}
        <div className="flex items-center gap-3 text-xs font-mono text-muted-foreground/40">
          <a
            href="https://github.com/pcp-protocol/pcp-protocol"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-primary hover:underline transition-colors"
          >
            github
          </a>
          <span className="text-muted-foreground/20">·</span>
          <Link
            href="/spec"
            className="hover:text-primary hover:underline transition-colors"
          >
            spec
          </Link>
          <span className="text-muted-foreground/20">·</span>
          <Link
            href="/gold-paper"
            className="text-primary/70 hover:text-primary hover:underline transition-colors"
          >
            gold paper
          </Link>
          <span className="text-muted-foreground/20">·</span>
          <span className="text-muted-foreground/30">v1.0.0</span>
          <span className="text-muted-foreground/20">·</span>
          <span className="text-muted-foreground/30">mit</span>
        </div>

        {/* Icons row */}
        <div className="flex items-center gap-4">
          <Link
            href="/contribute"
            className="w-6 h-6 flex items-center justify-center text-muted-foreground/40 hover:text-primary transition-colors"
            title="Contribute"
          >
            <Heart className="w-4 h-4" strokeWidth={1.5} />
          </Link>
          <span className="text-xs text-muted-foreground font-mono">
            © {currentYear} PCP Protocol
          </span>
          <Link
            href="/cloud"
            className="w-6 h-6 flex items-center justify-center text-muted-foreground/40 hover:text-primary transition-colors"
            title="PCP Cloud"
          >
            <Cloud className="w-4 h-4" strokeWidth={1.5} />
          </Link>
        </div>
      </div>
    </footer>
  )
}
