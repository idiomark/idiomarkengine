'use client'

import Link from 'next/link'
import { Github, Twitter } from 'lucide-react'

const footerLinks = {
  protocol: [
    { name: 'Documentation', href: 'http://localhost:3001', external: true },
    { name: 'PEPs', href: 'https://peps.pcp.sh', external: true },
    { name: 'White Paper', href: '/white-paper' },
    { name: 'CLI Reference', href: 'http://localhost:3001/cli', external: true },
  ],
  elements: [
    { name: 'Core', href: '/' },
    { name: 'Fun', href: '/fun' },
    { name: 'PCPD', href: '/pcpd' },
    { name: 'PCPG', href: '/pcpg' },
    { name: 'Labs', href: '/labs' },
    { name: 'All Elements', href: '/elements' },
  ],
}

const socialLinks = [
  { name: 'GitHub', href: 'https://github.com/pcp-protocol/pcp-protocol', icon: Github },
  { name: 'Twitter', href: 'https://twitter.com/pcp_protocol', icon: Twitter },
]

export function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="border-t border-border bg-card/30 mt-20">
      {/* Ticker Banner */}
      <div className="w-full overflow-hidden border-b border-border">
        <div className="marquee whitespace-nowrap font-mono text-xs uppercase tracking-widest text-muted-foreground py-3 inline-flex">
          <span className="mx-6">◆ v1.0 STABLE</span>
          <span className="mx-6">◆ OPEN STANDARD</span>
          <span className="mx-6">◆ NO LOCK-IN</span>
          <span className="mx-6">◆ MIT LICENSED</span>
          <span className="mx-6">◆ YOUR DATA</span>
          <span className="mx-6">◆ FOREVER PORTABLE</span>
          <span className="mx-6">◆ v1.0 STABLE</span>
          <span className="mx-6">◆ OPEN STANDARD</span>
          <span className="mx-6">◆ NO LOCK-IN</span>
          <span className="mx-6">◆ MIT LICENSED</span>
          <span className="mx-6">◆ YOUR DATA</span>
          <span className="mx-6">◆ FOREVER PORTABLE</span>
        </div>
      </div>

      {/* Main Footer */}
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-8 md:gap-12">

          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 bg-primary/10 border border-primary/30 flex items-center justify-center">
                <span className="font-bold text-primary">P</span>
              </div>
              <div>
                <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground block">Protocol</span>
                <span className="font-display font-bold text-lg">PCP</span>
              </div>
            </div>
            <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
              The open standard for portable AI personality.
            </p>
            {/* Status */}
            <div className="inline-flex items-center gap-2 px-3 py-2 bg-primary/5 border border-primary/20">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="font-mono text-[10px] uppercase tracking-wider text-primary">
                v1.0 Stable
              </span>
            </div>
          </div>

          {/* Protocol */}
          <div>
            <h3 className="font-mono text-[10px] uppercase tracking-widest text-primary mb-4">Protocol</h3>
            <ul className="space-y-2">
              {footerLinks.protocol.map(link => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    target={link.external ? '_blank' : undefined}
                    rel={link.external ? 'noopener noreferrer' : undefined}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-1"
                  >
                    {link.name}
                    {link.external && <span className="text-[10px] opacity-40">↗</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Elements */}
          <div>
            <h3 className="font-mono text-[10px] uppercase tracking-widest text-primary mb-4">Elements</h3>
            <ul className="space-y-2">
              {footerLinks.elements.map(link => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-12 pt-8 border-t border-border flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Copyright */}
          <div className="flex items-center gap-4 text-xs text-muted-foreground font-mono">
            <span>© {currentYear} PCP Protocol</span>
            <span className="hidden sm:inline">·</span>
            <span className="hidden sm:inline">MIT License</span>
          </div>

          {/* Social */}
          <div className="flex items-center gap-3">
            {socialLinks.map(link => (
              <a
                key={link.name}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 border border-border flex items-center justify-center hover:border-primary hover:text-primary transition-colors"
                title={link.name}
              >
                <link.icon className="w-4 h-4" />
              </a>
            ))}
          </div>

          {/* Legal */}
          <div className="flex items-center gap-4 text-xs text-muted-foreground font-mono">
            <Link href="/privacy" className="hover:text-primary transition-colors">Privacy</Link>
            <Link href="/terms" className="hover:text-primary transition-colors">Terms</Link>
          </div>
        </div>

        {/* Catalog Number */}
        <div className="mt-8 pt-6 border-t border-border text-center">
          <span className="font-mono text-[10px] text-muted-foreground/50 tracking-[0.2em]">
            PCP-PROTOCOL-V1.0-STABLE
          </span>
        </div>
      </div>
    </footer>
  )
}
