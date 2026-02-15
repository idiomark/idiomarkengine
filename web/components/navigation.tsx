'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { useState, useEffect } from 'react'
import { Home, FlaskConical, Menu, X } from 'lucide-react'

interface NavigationProps {
  className?: string
}

export function Navigation({ className }: NavigationProps) {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    setMenuOpen(false)
  }, [pathname])

  return (
    <>
      {/* Header - clean, minimal */}
      <header className={cn(
        'fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50 transition-all duration-500',
        scrolled && 'shadow-lg bg-background/95'
      , className)}>
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 md:h-16">

            {/* Logo */}
            <Link href="/" className="flex items-center gap-3 group">
              <div className="relative">
                <div className="w-10 h-10 bg-primary/10 archive-border flex items-center justify-center group-hover:bg-primary group-hover:text-background transition-all duration-300">
                  <span className="font-display font-bold text-lg text-primary group-hover:text-background transition-colors">P</span>
                </div>
                <div className="absolute -top-0.5 -right-0.5 w-2 h-2 border-t-2 border-r-2 border-primary opacity-0 group-hover:opacity-100 transition-opacity"></div>
              </div>
              <div className="hidden sm:block">
                <span className="font-mono-display text-xs uppercase tracking-widest text-muted-foreground block">
                  Protocol
                </span>
                <span className="font-display font-bold text-lg leading-none">
                  PCP
                </span>
              </div>
            </Link>

            {/* Right side - Home + Lab icons */}
            <div className="flex items-center gap-2">
              <Link
                href="/"
                className={cn(
                  'w-10 h-10 archive-border flex items-center justify-center transition-all duration-300',
                  pathname === '/' ? 'bg-primary text-primary-foreground' : 'hover:bg-primary/5'
                )}
                title="Home"
              >
                <Home className="w-5 h-5" />
              </Link>
              <Link
                href="/lab"
                className={cn(
                  'w-10 h-10 archive-border flex items-center justify-center transition-all duration-300',
                  pathname?.startsWith('/lab') ? 'bg-primary text-primary-foreground' : 'hover:bg-primary/5'
                )}
                title="Laboratory"
              >
                <FlaskConical className="w-5 h-5" />
              </Link>

              {/* Mobile Menu Toggle */}
              <button
                type="button"
                aria-label="Toggle menu"
                onClick={() => setMenuOpen(!menuOpen)}
                className="md:hidden w-10 h-10 archive-border flex items-center justify-center hover:bg-primary/5 transition-all ml-2"
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setMenuOpen(false)}
          />

          {/* Menu Panel */}
          <div className="absolute right-0 top-0 bottom-0 w-72 max-w-full bg-card/95 backdrop-blur-md border-l border-primary/20 shadow-xl overflow-y-auto">
            <div className="p-5">
              {/* Header */}
              <div className="flex items-center justify-between mb-8">
                <span className="font-catalog text-xs text-primary tracking-[0.2em]">NAVIGATION</span>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close menu"
                  className="w-8 h-8 archive-border flex items-center justify-center hover:bg-primary/5 transition-all"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Main Links */}
              <div className="space-y-1 mb-6">
                <Link
                  href="/"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 py-3 px-4 font-mono-display text-sm uppercase tracking-wider text-current opacity-70 hover:opacity-100 hover:bg-primary/5 transition-all"
                >
                  <Home className="w-4 h-4" />
                  <span>Home</span>
                </Link>
                <Link
                  href="/lab"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 py-3 px-4 font-mono-display text-sm uppercase tracking-wider text-current opacity-70 hover:opacity-100 hover:bg-primary/5 transition-all"
                >
                  <FlaskConical className="w-4 h-4" />
                  <span>Laboratory</span>
                </Link>
              </div>

              <div className="border-t border-current/10 pt-6">
                <span className="font-catalog text-[10px] text-primary/60 tracking-[0.2em] uppercase">Platform</span>
              </div>
              <div className="space-y-1 mt-3">
                <Link
                  href="/extract"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 py-2.5 px-4 font-mono-display text-sm uppercase tracking-wider text-current opacity-70 hover:opacity-100 hover:bg-primary/5 transition-all"
                >
                  <span>Extract</span>
                </Link>
                <Link
                  href="/train"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 py-2.5 px-4 font-mono-display text-sm uppercase tracking-wider text-current opacity-70 hover:opacity-100 hover:bg-primary/5 transition-all"
                >
                  <span>Train</span>
                </Link>
                <Link
                  href="/validate"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 py-2.5 px-4 font-mono-display text-sm uppercase tracking-wider text-current opacity-70 hover:opacity-100 hover:bg-primary/5 transition-all"
                >
                  <span>Validate</span>
                </Link>
                <Link
                  href="/playground"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 py-2.5 px-4 font-mono-display text-sm uppercase tracking-wider text-current opacity-70 hover:opacity-100 hover:bg-primary/5 transition-all"
                >
                  <span>Playground</span>
                </Link>
                <Link
                  href="/marketplace"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 py-2.5 px-4 font-mono-display text-sm uppercase tracking-wider text-current opacity-70 hover:opacity-100 hover:bg-primary/5 transition-all"
                >
                  <span>Marketplace</span>
                </Link>
                <Link
                  href="/fun"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 py-2.5 px-4 font-mono-display text-sm uppercase tracking-wider text-current opacity-70 hover:opacity-100 hover:bg-primary/5 transition-all"
                >
                  <span>Fun</span>
                </Link>
                <Link
                  href="/pcpd"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 py-2.5 px-4 font-mono-display text-sm uppercase tracking-wider text-current opacity-70 hover:opacity-100 hover:bg-primary/5 transition-all"
                >
                  <span>PCPD</span>
                </Link>
              </div>

              <div className="border-t border-current/10 pt-6 mt-4">
                <span className="font-catalog text-[10px] text-primary/60 tracking-[0.2em] uppercase">Enterprise</span>
              </div>
              <div className="space-y-1 mt-3">
                <Link
                  href="/teams"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 py-2.5 px-4 font-mono-display text-sm uppercase tracking-wider text-current opacity-70 hover:opacity-100 hover:bg-primary/5 transition-all"
                >
                  <span>Teams</span>
                </Link>
                <Link
                  href="/identity"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 py-2.5 px-4 font-mono-display text-sm uppercase tracking-wider text-current opacity-70 hover:opacity-100 hover:bg-primary/5 transition-all"
                >
                  <span>Identity</span>
                </Link>
                <Link
                  href="/storage"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 py-2.5 px-4 font-mono-display text-sm uppercase tracking-wider text-current opacity-70 hover:opacity-100 hover:bg-primary/5 transition-all"
                >
                  <span>Storage</span>
                </Link>
                <Link
                  href="/sync"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 py-2.5 px-4 font-mono-display text-sm uppercase tracking-wider text-current opacity-70 hover:opacity-100 hover:bg-primary/5 transition-all"
                >
                  <span>Sync</span>
                </Link>
              </div>

              <div className="border-t border-current/10 pt-6 mt-4">
                <span className="font-catalog text-[10px] text-primary/60 tracking-[0.2em] uppercase">Protocol</span>
              </div>
              <div className="space-y-1 mt-3">
                <Link
                  href="/news"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 py-2.5 px-4 font-mono-display text-sm uppercase tracking-wider text-current opacity-70 hover:opacity-100 hover:bg-primary/5 transition-all"
                >
                  <span>News</span>
                </Link>
                <Link
                  href="/research"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 py-2.5 px-4 font-mono-display text-sm uppercase tracking-wider text-current opacity-70 hover:opacity-100 hover:bg-primary/5 transition-all"
                >
                  <span>Research</span>
                </Link>
                <Link
                  href="/white-paper"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 py-2.5 px-4 font-mono-display text-sm uppercase tracking-wider text-current opacity-70 hover:opacity-100 hover:bg-primary/5 transition-all"
                >
                  <span>White Paper</span>
                </Link>
              </div>

              <div className="border-t border-current/10 pt-6 mt-6">
                <div className="space-y-1">
                  <Link
                    href="http://localhost:3001"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 py-3 px-4 font-mono-display text-sm uppercase tracking-wider text-current opacity-50 hover:opacity-100 hover:text-primary transition-all"
                  >
                    Docs ↗
                  </Link>
                  <Link
                    href="https://github.com/pcp-protocol/pcp-protocol"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 py-3 px-4 font-mono-display text-sm uppercase tracking-wider text-current opacity-50 hover:opacity-100 hover:text-primary transition-all"
                  >
                    GitHub ↗
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export const toolsNav = [
  { id: 'extract', label: 'Extract', href: '/extract' },
  { id: 'train', label: 'Train', href: '/train' },
  { id: 'validate', label: 'Validate', href: '/validate' },
  { id: 'research', label: 'Research', href: '/research' },
]
