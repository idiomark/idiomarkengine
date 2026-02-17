'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { useState, useEffect } from 'react'
import { Menu, X, FlaskConical, Home, Cloud } from 'lucide-react'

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
        'fixed top-0 left-0 right-0 z-50 bg-background transition-all duration-500',
        scrolled && 'bg-background'
      , className)}>
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 md:h-16">

            {/* Logo */}
            <Link href="/" className="flex items-center group">
              <div className="relative w-12 h-12">
                <Image
                  src="/brand/logos/pcp.bl.gld.png"
                  alt="PCP"
                  fill
                  className="object-contain"
                  priority
                />
              </div>
            </Link>

            {/* Center/Right nav - minimal links */}
            <div className="flex items-center gap-6">
              {/* Desktop nav links */}
              <Link
                href="/labs"
                className={cn(
                  'hidden md:flex items-center gap-2 font-mono text-sm uppercase tracking-wider transition-all',
                  pathname === '/labs'
                    ? 'text-primary'
                    : 'text-muted-foreground hover:text-primary/80'
                )}
              >
                <FlaskConical className="w-4 h-4" strokeWidth={1.5} />
                <span>Labs</span>
              </Link>

              {/* Cloud - Primary CTA */}
              <Link
                href="/cloud"
                className={cn(
                  'hidden md:flex items-center gap-2 font-mono text-sm uppercase tracking-wider transition-all px-3 py-1.5 rounded-full border border-primary/30 bg-primary/10 hover:bg-primary/20',
                  pathname === '/cloud' && 'bg-primary/20 border-primary/50'
                )}
              >
                <Cloud className="w-4 h-4" strokeWidth={1.5} />
                <span>Cloud</span>
              </Link>

              {/* Mobile Menu Toggle */}
              <button
                type="button"
                aria-label="Toggle menu"
                onClick={() => setMenuOpen(!menuOpen)}
                className="w-9 h-9 flex items-center justify-center text-muted-foreground hover:text-primary/80 transition-all"
              >
                <Menu className="w-[18px] h-[18px]" strokeWidth={1.5} />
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
                <span className="font-mono text-[10px] text-primary tracking-[0.2em] uppercase">Navigation</span>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close menu"
                  className="w-8 h-8 flex items-center justify-center text-muted-foreground hover:text-primary transition-colors"
                >
                  <X className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>

              {/* Main Links */}
              <div className="space-y-1 mb-6">
                <Link
                  href="/"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 py-3 px-4 font-mono text-sm uppercase tracking-wider text-current opacity-70 hover:opacity-100 hover:bg-primary/5 transition-all"
                >
                  <Home className="w-4 h-4" strokeWidth={1.5} />
                  <span>Home</span>
                </Link>
                <Link
                  href="/labs"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 py-3 px-4 font-mono text-sm uppercase tracking-wider text-current opacity-70 hover:opacity-100 hover:bg-primary/5 transition-all"
                >
                  <FlaskConical className="w-4 h-4" strokeWidth={1.5} />
                  <span>Labs</span>
                </Link>
                <Link
                  href="/cloud"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 py-3 px-4 font-mono text-sm uppercase tracking-wider text-primary bg-primary/10 rounded-lg mx-2 hover:bg-primary/20 transition-all"
                >
                  <Cloud className="w-4 h-4" strokeWidth={1.5} />
                  <span>Cloud</span>
                </Link>
              </div>

              <div className="border-t border-current/10 pt-6">
                <span className="font-mono text-[10px] text-primary/60 tracking-[0.2em] uppercase">Explore</span>
              </div>
              <div className="space-y-1 mt-3">
                <Link
                  href="/labs"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 py-2.5 px-4 font-mono text-sm uppercase tracking-wider text-current opacity-70 hover:opacity-100 hover:bg-primary/5 transition-all"
                >
                  <span>Labs</span>
                  <span className="text-[10px] text-primary">All Experiments →</span>
                </Link>
                <Link
                  href="/elements"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 py-2.5 px-4 font-mono text-sm uppercase tracking-wider text-current opacity-70 hover:opacity-100 hover:bg-primary/5 transition-all"
                >
                  <span>Elements</span>
                </Link>
              </div>

              <div className="border-t border-current/10 pt-6 mt-4">
                <span className="font-mono text-[10px] text-primary/60 tracking-[0.2em] uppercase">Enterprise</span>
              </div>
              <div className="space-y-1 mt-3">
                <Link
                  href="/teams"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 py-2.5 px-4 font-mono text-sm uppercase tracking-wider text-current opacity-70 hover:opacity-100 hover:bg-primary/5 transition-all"
                >
                  <span>Teams</span>
                </Link>
                <Link
                  href="/identity"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 py-2.5 px-4 font-mono text-sm uppercase tracking-wider text-current opacity-70 hover:opacity-100 hover:bg-primary/5 transition-all"
                >
                  <span>Identity</span>
                </Link>
                <Link
                  href="/storage"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 py-2.5 px-4 font-mono text-sm uppercase tracking-wider text-current opacity-70 hover:opacity-100 hover:bg-primary/5 transition-all"
                >
                  <span>Storage</span>
                </Link>
                <Link
                  href="/sync"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 py-2.5 px-4 font-mono text-sm uppercase tracking-wider text-current opacity-70 hover:opacity-100 hover:bg-primary/5 transition-all"
                >
                  <span>Sync</span>
                </Link>
              </div>

              <div className="border-t border-current/10 pt-6 mt-4">
                <span className="font-mono text-[10px] text-primary/60 tracking-[0.2em] uppercase">Protocol</span>
              </div>
              <div className="space-y-1 mt-3">
                <Link
                  href="/news"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 py-2.5 px-4 font-mono text-sm uppercase tracking-wider text-current opacity-70 hover:opacity-100 hover:bg-primary/5 transition-all"
                >
                  <span>News</span>
                </Link>
                <Link
                  href="/research"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 py-2.5 px-4 font-mono text-sm uppercase tracking-wider text-current opacity-70 hover:opacity-100 hover:bg-primary/5 transition-all"
                >
                  <span>Research</span>
                </Link>
                <Link
                  href="/white-paper"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 py-2.5 px-4 font-mono text-sm uppercase tracking-wider text-current opacity-70 hover:opacity-100 hover:bg-primary/5 transition-all"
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
                    className="flex items-center gap-2 py-3 px-4 font-mono text-sm uppercase tracking-wider text-current opacity-50 hover:opacity-100 hover:text-primary transition-all"
                  >
                    Docs ↗
                  </Link>
                  <Link
                    href="https://github.com/pcp-protocol/pcp-protocol"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 py-3 px-4 font-mono text-sm uppercase tracking-wider text-current opacity-50 hover:opacity-100 hover:text-primary transition-all"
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
