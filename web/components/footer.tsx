'use client'

import Link from 'next/link'
import { Mark } from '@/components/mark'

const ORG = 'https://idiomark.org'

export function Footer() {
  return (
    <footer className="mt-24 border-t border-border">
      <div className="mx-auto max-w-[1152px] px-6 py-12">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-10">
          {/* Mark + kicker */}
          <div>
            <Link href="/" className="flex items-center gap-2.5">
              <Mark className="w-6 h-6 text-foreground" />
              <span className="font-display text-base tracking-tight">idiomark</span>
            </Link>
            <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
              signed, not generated
            </p>
          </div>

          {/* Link columns */}
          <div className="flex flex-wrap gap-12 md:gap-16">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-3">Tools</div>
              <ul className="space-y-2">
                {[
                  ['/playground', 'Playground'],
                  ['/extract', 'Extract'],
                  ['/validate', 'Validate'],
                  ['/extension', 'Extension'],
                  ['/download', 'Download'],
                ].map(([href, label]) => (
                  <li key={href}>
                    <Link href={href} className="text-sm text-foreground/70 hover:text-primary transition-colors">{label}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-3">Platform</div>
              <ul className="space-y-2">
                {[
                  ['/identity', 'Identity'],
                  ['/cloud', 'Cloud'],
                  ['/teams', 'Teams'],
                  ['/marketplace', 'Marketplace'],
                  ['/certification', 'Certification'],
                ].map(([href, label]) => (
                  <li key={href}>
                    <Link href={href} className="text-sm text-foreground/70 hover:text-primary transition-colors">{label}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-3">idiomark.org ↗</div>
              <ul className="space-y-2">
                {[
                  [`${ORG}/intro`, 'Docs'],
                  [`${ORG}/spec`, 'Spec'],
                  [`${ORG}/blog`, 'Blog'],
                  ['https://github.com/idiomark/idiomark', 'GitHub'],
                  ['https://www.npmjs.com/org/idiomark', 'npm'],
                ].map(([href, label]) => (
                  <li key={href}>
                    <a href={href} target="_blank" rel="noopener noreferrer" className="text-sm text-foreground/70 hover:text-primary transition-colors">{label}</a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="font-mono text-[11px] text-muted-foreground">© 2026 Idiomark · MIT</p>
          <div className="flex items-center gap-5">
            <a href="https://github.com/idiomark/idiomark" target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground hover:text-foreground transition-colors">GitHub</a>
            <a href="https://www.npmjs.com/org/idiomark" target="_blank" rel="noopener noreferrer" aria-label="npm" className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground hover:text-foreground transition-colors">npm</a>
            <a href="https://x.com/idiomark" target="_blank" rel="noopener noreferrer" aria-label="X" className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground hover:text-foreground transition-colors">X</a>
            <Link href="/privacy" className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground hover:text-foreground transition-colors">Privacy</Link>
            <Link href="/terms" className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground hover:text-foreground transition-colors">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
