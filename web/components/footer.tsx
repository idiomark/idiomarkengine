'use client'

import Link from 'next/link'
import { Github, Youtube, Twitter } from 'lucide-react'

interface FooterLink {
  name: string
  href: string
  external?: boolean
  icon?: React.ComponentType<{ className?: string }>
}

const footerLinks: Record<string, FooterLink[]> = {
  platform: [
    { name: 'Extract', href: '/extract' },
    { name: 'Train', href: '/train' },
    { name: 'Validate', href: '/validate' },
    { name: 'Playground', href: '/playground' },
    { name: 'Marketplace', href: '/marketplace' },
    { name: 'Fun', href: '/fun' },
    { name: 'PCPD', href: '/pcpd' },
    { name: 'Lab', href: '/lab' },
  ],
  standards: [
    { name: 'Documentation', href: 'https://github.com/pcp-protocol/pcp-protocol/blob/main/docs/QUICKSTART.md', external: true },
    { name: 'Versions', href: '/versions' },
  ],
  ecosystem: [
    { name: 'Bounties', href: '/bounties' },
    { name: 'Hall of Fame', href: '/hall-of-fame' },
  ],
  enterprise: [
    { name: 'Teams', href: '/teams' },
    { name: 'Identity', href: '/identity' },
    { name: 'Storage', href: '/storage' },
    { name: 'Sync', href: '/sync' },
    { name: 'Account', href: '/account' },
    { name: 'Sign Up', href: '/signup' },
  ],
  protocol: [
    { name: 'News', href: '/news' },
    { name: 'Press', href: '/press' },
    { name: 'Research', href: '/research' },
    { name: 'White Paper', href: '/white-paper' },
  ],
}

// Social icons for Brand column only
const socialLinks: FooterLink[] = [
  { name: 'GitHub', href: 'https://github.com/pcp-protocol/pcp-protocol', external: true, icon: Github },
  { name: 'Twitter', href: 'https://twitter.com/pcp_protocol', external: true, icon: Twitter },
  { name: 'YouTube', href: 'https://youtube.com/@pcp-protocol', external: true, icon: Youtube },
]

export function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="border-t border-current/10 bg-inherit/30 mt-20 relative overflow-hidden">
      {/* Ambient archival effect at top */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-current/20 to-transparent"></div>

      {/* Ticker Banner - Archival catalog style, adapts to theme */}
      <div className="w-full overflow-hidden border-b border-current/10 bg-inherit/50">
        <div className="marquee whitespace-nowrap font-mono-display text-xs uppercase tracking-widest text-current opacity-50 py-3 inline-flex">
          {/* First set */}
          <span className="mx-8">★ ARCHIVE V1.0</span>
          <span className="mx-8 opacity-100">★ OPEN STANDARD</span>
          <span className="mx-8">★ NO LOCK-IN</span>
          <span className="mx-8 opacity-100">★ MIT LICENSED</span>
          <span className="mx-8">★ YOUR DATA</span>
          <span className="mx-8 opacity-100">★ FOREVER PORTABLE</span>
          {/* Second set for seamless loop */}
          <span className="mx-8">★ ARCHIVE V1.0</span>
          <span className="mx-8 opacity-100">★ OPEN STANDARD</span>
          <span className="mx-8">★ NO LOCK-IN</span>
          <span className="mx-8 opacity-100">★ MIT LICENSED</span>
          <span className="mx-8">★ YOUR DATA</span>
          <span className="mx-8 opacity-100">★ FOREVER PORTABLE</span>
        </div>
      </div>

      <div className="w-full px-4 md:px-6 lg:px-8 relative">
        {/* Main Footer Grid */}
        <div className="max-w-7xl mx-auto py-16 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-10 md:gap-8">

          {/* Brand Column - Archival identity */}
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-3 mb-6">
              <div className="relative">
                <div className="w-12 h-12 bg-primary/10 archive-border flex items-center justify-center">
                  <span className="font-display font-bold text-xl text-primary">P</span>
                </div>
                {/* Corner accent */}
                <div className="absolute -top-1 -right-1 w-3 h-3 border-t-2 border-r-2 border-primary"></div>
              </div>
              <div>
                <span className="font-mono-display text-xs uppercase tracking-widest text-muted-foreground block">
                  Protocol
                </span>
                <span className="font-display font-bold text-xl leading-none">
                  PCP
                </span>
              </div>
            </div>
            <p className="font-display text-sm text-muted-foreground leading-relaxed mb-6">
              The open standard for portable AI personality. Preserved forever.
            </p>

            {/* Archive Status */}
            <div className="inline-flex items-center gap-3 px-4 py-3 bg-primary/5 archive-border mb-6">
              <div className="relative">
                <span className="w-2 h-2 bg-accent rounded-full block"></span>
                <span className="absolute inset-0 w-2 h-2 bg-accent rounded-full animate-ping opacity-50"></span>
              </div>
              <span className="font-mono-display text-xs uppercase tracking-wider text-primary">
                Systems Operational
              </span>
            </div>
          </div>

          {/* Platform Column */}
          <div>
            <div className="flex items-center gap-2 mb-6">
              <div className="w-8 h-px bg-primary"></div>
              <span className="font-catalog text-xs text-primary tracking-[0.2em]">PLATFORM</span>
            </div>
            <ul className="space-y-3">
              {footerLinks.platform.map(link => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-2 group"
                  >
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity text-primary">→</span>
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Protocol Column */}
          <div>
            <div className="flex items-center gap-2 mb-6">
              <div className="w-8 h-px bg-primary"></div>
              <span className="font-catalog text-xs text-primary tracking-[0.2em]">PROTOCOL</span>
            </div>
            <ul className="space-y-3">
              {footerLinks.protocol.map(link => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-2 group"
                  >
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity text-primary">→</span>
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Standards Column */}
          <div>
            <div className="flex items-center gap-2 mb-6">
              <div className="w-8 h-px bg-accent"></div>
              <span className="font-catalog text-xs text-accent tracking-[0.2em]">STANDARDS</span>
            </div>
            <ul className="space-y-3">
              {footerLinks.standards.map(link => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    target={link.external ? '_blank' : undefined}
                    rel={link.external ? 'noopener noreferrer' : undefined}
                    className="text-sm text-muted-foreground hover:text-accent transition-colors inline-flex items-center gap-2 group"
                  >
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity text-accent">→</span>
                    {link.name}
                    {link.external && <span className="text-xs opacity-30 ml-1">↗</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Enterprise Column */}
          <div>
            <div className="flex items-center gap-2 mb-6">
              <div className="w-8 h-px bg-primary"></div>
              <span className="font-catalog text-xs text-primary tracking-[0.2em]">ENTERPRISE</span>
            </div>
            <ul className="space-y-3">
              {footerLinks.enterprise.map(link => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-2 group"
                  >
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity text-primary">→</span>
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Ecosystem Column */}
          <div>
            <div className="flex items-center gap-2 mb-6">
              <div className="w-8 h-px bg-primary"></div>
              <span className="font-catalog text-xs text-primary tracking-[0.2em]">ECOSYSTEM</span>
            </div>
            <ul className="space-y-3">
              {footerLinks.ecosystem.map(link => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-2 group"
                  >
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity text-primary">→</span>
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar - Archival metadata */}
        <div className="max-w-7xl mx-auto py-10 border-t border-current/10 relative">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">

            {/* Left - Copyright */}
            <div className="flex items-center gap-6">
              <span className="font-mono-display text-xs text-current opacity-60">
                © {currentYear} PCP Protocol
              </span>
              <span className="hidden md:inline w-px h-4 bg-current/20"></span>
              <span className="font-mono-display text-xs text-current opacity-60">
                MIT License
              </span>
            </div>

            {/* Center - Social Links - Absolutely centered on desktop */}
            <div className="flex items-center justify-center gap-4 md:absolute md:left-1/2 md:-translate-x-1/2 top-10 md:top-auto">
              {socialLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 archive-border flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-all duration-300 text-xs font-mono-display bg-transparent"
                  title={link.name}
                >
                  {link.icon && <link.icon className="w-4 h-4" />}
                </a>
              ))}
            </div>

            {/* Right - Legal */}
            <div className="flex items-center gap-6">
              <Link
                href="/privacy"
                className="font-mono-display text-xs text-current opacity-60 hover:opacity-100 transition-opacity"
              >
                Privacy
              </Link>
              <Link
                href="/terms"
                className="font-mono-display text-xs text-current opacity-60 hover:opacity-100 transition-opacity"
              >
                Terms
              </Link>
            </div>
          </div>
        </div>

        {/* Archival Catalog Number - Like a museum piece */}
        <div className="max-w-7xl mx-auto py-6 flex items-center justify-between border-t border-current/10">
          {/* Barcode-style decoration - left side */}
          <div className="barcode-line barcode-invert h-3 w-2/5 opacity-25">
            {Array.from({ length: 35 }).map((_, i) => (
              <div
                key={i}
                className={i % 3 === 0 || i % 7 === 0 ? 'barcode-thick' : 'barcode-thin'}
              />
            ))}
          </div>

          {/* Catalog number */}
          <div className="font-mono-display text-xs text-current opacity-40 tracking-[0.3em]">
            PCP-PROTOCOL-V1.0-STABLE
          </div>

          {/* Barcode-style decoration - right side */}
          <div className="barcode-line barcode-invert h-3 w-2/5 opacity-25">
            {Array.from({ length: 35 }).map((_, i) => (
              <div
                key={i}
                className={i % 3 === 0 || i % 7 === 0 ? 'barcode-thick' : 'barcode-thin'}
              />
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
