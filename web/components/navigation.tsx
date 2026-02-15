'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { useState, useEffect, useRef } from 'react'
import {
  FlaskConical, FileText, X, Zap, ShieldCheck, BookOpen,
  Gamepad2, ChevronDown, Menu, Sparkles, Code2
} from 'lucide-react'

interface NavItem {
  label: string
  href?: string
  external?: boolean
  icon?: React.ComponentType<{ className?: string }>
  version?: 'v1' | 'v2'
}

interface NavigationProps {
  className?: string
}

// Tools for the dropdown - combines V1 and V2
const toolsNav: NavItem[] = [
  { label: 'Extract', href: '/extract', icon: FlaskConical, version: 'v1' },
  { label: 'Train', href: '/train', icon: Zap, version: 'v1' },
  { label: 'Validate', href: '/validate', icon: ShieldCheck, version: 'v1' },
  { label: 'Research', href: '/research', icon: BookOpen, version: 'v2' },
]

export function Navigation({ className }: NavigationProps) {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [toolsOpen, setToolsOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const toolsRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false)
      }
      if (toolsRef.current && !toolsRef.current.contains(event.target as Node)) {
        setToolsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [menuRef, toolsRef])

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    setMenuOpen(false)
    setToolsOpen(false)
  }, [pathname])

  const isActive = (href: string | undefined) => {
    if (!href || href.startsWith('http')) return false
    return pathname === href || pathname?.startsWith(href)
  }

  const isToolsActive = () => {
    return toolsNav.some(item => isActive(item.href))
  }

  return (
    <>
      {/* Top Ticker Bar - adapts to page theme */}
      <div className="fixed top-0 left-0 right-0 z-[60] bg-inherit/80 backdrop-blur-sm border-b border-current/10 overflow-hidden h-7 hidden md:flex items-center">
        <div className="marquee font-mono-display text-[10px] uppercase tracking-[0.2em] text-current opacity-50 py-1 whitespace-nowrap">
          <span className="mx-8 flex items-center gap-2">
            <span className="w-1 h-1 bg-current rounded-full animate-pulse"></span>
            SYSTEM_STATUS: PRESERVING_IDENTITY
          </span>
          <span className="mx-8">★ ADAPTER_REGISTRY: 512_LOADED</span>
          <span className="mx-8">📂 ARCHIVE_INTEGRITY: 99.9%</span>
          <span className="mx-8 opacity-80">⚠ V2_PROTOCOL_UPGRADE_PENDING</span>
          {/* Duplicate for seamless loop */}
          <span className="mx-8 flex items-center gap-2">
            <span className="w-1 h-1 bg-current rounded-full animate-pulse"></span>
            SYSTEM_STATUS: PRESERVING_IDENTITY
          </span>
          <span className="mx-8">★ ADAPTER_REGISTRY: 512_LOADED</span>
          <span className="mx-8">📂 ARCHIVE_INTEGRITY: 99.9%</span>
          <span className="mx-8 opacity-80">⚠ V2_PROTOCOL_UPGRADE_PENDING</span>
          <span className="mx-8 flex items-center gap-2">
            <span className="w-1 h-1 bg-current rounded-full animate-pulse"></span>
            SYSTEM_STATUS: PRESERVING_IDENTITY
          </span>
          <span className="mx-8">★ ADAPTER_REGISTRY: 512_LOADED</span>
          <span className="mx-8">📂 ARCHIVE_INTEGRITY: 99.9%</span>
          <span className="mx-8 opacity-80">⚠ V2_PROTOCOL_UPGRADE_PENDING</span>
          <span className="mx-8 flex items-center gap-2">
            <span className="w-1 h-1 bg-current rounded-full animate-pulse"></span>
            SYSTEM_STATUS: PRESERVING_IDENTITY
          </span>
          <span className="mx-8">★ ADAPTER_REGISTRY: 512_LOADED</span>
          <span className="mx-8">📂 ARCHIVE_INTEGRITY: 99.9%</span>
          <span className="mx-8 opacity-80">⚠ V2_PROTOCOL_UPGRADE_PENDING</span>
        </div>
      </div>

      {/* Header - adapts to page theme */}
      <header className={cn(
        'fixed top-7 left-0 right-0 z-50 bg-inherit/80 backdrop-blur-md border-b border-current/10 transition-all duration-500',
        scrolled && 'shadow-lg bg-inherit/95'
      , className)}>
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 md:h-20">

            {/* Logo */}
            <Link href="/" className="flex items-center gap-3 group">
              <div className="relative">
                <div className="w-10 h-10 bg-primary/10 archive-border flex items-center justify-center group-hover:bg-primary group-hover:text-background transition-all duration-300">
                  <span className="font-display font-bold text-lg text-primary group-hover:text-background transition-colors">P</span>
                </div>
                <div className="absolute -top-0.5 -right-0.5 w-2 h-2 border-t-2 border-r-2 border-primary opacity-0 group-hover:opacity-100 transition-opacity"></div>
              </div>
              <div className="hidden sm:block">
                <span className="font-mono-display text-xs uppercase tracking-widest text-current opacity-50 block">
                  Protocol
                </span>
                <span className="font-display font-bold text-lg leading-none">
                  PCP
                </span>
              </div>
            </Link>

            {/* Desktop Nav - Simplified */}
            <nav className="hidden md:flex items-center gap-1">
              {/* Tools Dropdown */}
              <div className="relative" ref={toolsRef}>
                <button
                  type="button"
                  onClick={() => setToolsOpen(!toolsOpen)}
                  className={cn(
                    'group flex items-center gap-2 px-4 py-2 transition-all duration-300',
                    isToolsActive() ? 'text-primary' : 'text-current opacity-60 hover:opacity-100'
                  )}
                >
                  <Zap className="w-5 h-5" />
                  <span className="font-mono-display text-xs uppercase tracking-wider">Tools</span>
                  <ChevronDown className={cn(
                    'w-4 h-4 transition-transform duration-200',
                    toolsOpen && 'rotate-180'
                  )} />
                </button>

                {/* Dropdown Menu */}
                {toolsOpen && (
                  <div className="absolute top-full left-0 mt-2 w-48 bg-card/95 backdrop-blur-md border border-primary/20 shadow-xl">
                    {toolsNav.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href!}
                        onClick={() => setToolsOpen(false)}
                        className={cn(
                          'flex items-center gap-3 px-4 py-3 transition-all duration-200',
                          isActive(item.href)
                            ? 'bg-primary/10 text-primary'
                            : 'text-current opacity-70 hover:opacity-100 hover:bg-primary/5'
                        )}
                      >
                        {item.icon && <item.icon className="w-4 h-4" />}
                        <span className="font-mono-display text-xs uppercase tracking-wider flex-1">{item.label}</span>
                        {item.version === 'v2' && (
                          <span className="text-[9px] font-mono text-accent bg-accent/10 px-1.5 py-0.5">V2</span>
                        )}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Playground Link */}
              <Link
                href="/playground"
                className={cn(
                  'group flex items-center gap-2 px-4 py-2 transition-all duration-300',
                  isActive('/playground') && !isActive('/playground/pcp-fun') && !isActive('/playground/pcpd')
                    ? 'text-primary'
                    : 'text-current opacity-60 hover:opacity-100'
                )}
              >
                <Gamepad2 className="w-5 h-5" />
                <span className="font-mono-display text-xs uppercase tracking-wider">Playground</span>
              </Link>

              {/* PCP-Fun Link */}
              <Link
                href="/playground/pcp-fun"
                className={cn(
                  'group flex items-center gap-2 px-4 py-2 transition-all duration-300',
                  isActive('/playground/pcp-fun')
                    ? 'text-primary'
                    : 'text-current opacity-60 hover:opacity-100'
                )}
              >
                <Sparkles className="w-5 h-5" />
                <span className="font-mono-display text-xs uppercase tracking-wider">PCP-Fun</span>
              </Link>

              {/* PCPD Link */}
              <Link
                href="/playground/pcpd"
                className={cn(
                  'group flex items-center gap-2 px-4 py-2 transition-all duration-300',
                  isActive('/playground/pcpd')
                    ? 'text-primary'
                    : 'text-current opacity-60 hover:opacity-100'
                )}
              >
                <Code2 className="w-5 h-5" />
                <span className="font-mono-display text-xs uppercase tracking-wider">PCPD</span>
              </Link>

              {/* Divider */}
              <div className="w-px h-6 bg-current/10 mx-2"></div>

              {/* External Links */}
              <Link
                href="http://localhost:3001"
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono-display text-xs uppercase tracking-wider px-3 py-2 text-current opacity-50 hover:opacity-100 hover:text-primary transition-all duration-300"
              >
                Docs ↗
              </Link>
              <Link
                href="https://github.com/pcp-protocol/pcp-protocol"
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono-display text-xs uppercase tracking-wider px-3 py-2 text-current opacity-50 hover:opacity-100 hover:text-primary transition-all duration-300"
              >
                GitHub ↗
              </Link>
            </nav>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              aria-label="Toggle menu"
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden w-10 h-10 archive-border flex items-center justify-center hover:bg-primary/5 transition-all"
            >
              <Menu className="w-5 h-5" />
            </button>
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
            <div className="p-5" ref={menuRef}>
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

              {/* Tools Section */}
              <div className="mb-3">
                <span className="font-catalog text-[10px] text-primary/60 tracking-[0.2em] uppercase">Tools</span>
              </div>
              <div className="space-y-1 mb-6">
                {toolsNav.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href!}
                    onClick={() => setMenuOpen(false)}
                    className={cn(
                      'flex items-center gap-3 py-3 px-4 font-mono-display text-sm uppercase tracking-wider transition-all duration-200',
                      isActive(item.href!)
                        ? 'text-primary bg-primary/10'
                        : 'text-current opacity-70 hover:opacity-100 hover:bg-primary/5'
                    )}
                  >
                    {item.icon && <item.icon className="w-4 h-4" />}
                    <span className="flex-1">{item.label}</span>
                    {item.version === 'v2' && (
                      <span className="text-[8px] font-mono text-accent">V2</span>
                    )}
                  </Link>
                ))}
              </div>

              {/* Community */}
              <div className="mb-3">
                <span className="font-catalog text-[10px] text-primary/60 tracking-[0.2em] uppercase">Community</span>
              </div>
              <div className="space-y-1 mb-6">
                <Link
                  href="/playground"
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    'flex items-center gap-3 py-3 px-4 font-mono-display text-sm uppercase tracking-wider transition-all duration-200',
                    isActive('/playground')
                      ? 'text-primary bg-primary/10'
                      : 'text-current opacity-70 hover:opacity-100 hover:bg-primary/5'
                  )}
                >
                  <Gamepad2 className="w-4 h-4" />
                  <span>Playground</span>
                </Link>
                <Link
                  href="/playground/pcp-fun"
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    'flex items-center gap-3 py-3 px-4 font-mono-display text-sm uppercase tracking-wider transition-all duration-200',
                    isActive('/playground/pcp-fun')
                      ? 'text-primary bg-primary/10'
                      : 'text-current opacity-70 hover:opacity-100 hover:bg-primary/5'
                  )}
                >
                  <Sparkles className="w-4 h-4" />
                  <span>PCP-Fun</span>
                </Link>
                <Link
                  href="/playground/pcpd"
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    'flex items-center gap-3 py-3 px-4 font-mono-display text-sm uppercase tracking-wider transition-all duration-200',
                    isActive('/playground/pcpd')
                      ? 'text-primary bg-primary/10'
                      : 'text-current opacity-70 hover:opacity-100 hover:bg-primary/5'
                  )}
                >
                  <Code2 className="w-4 h-4" />
                  <span>PCPD</span>
                </Link>
              </div>

              {/* Resources - Links to footer */}
              <div className="mb-3">
                <span className="font-catalog text-[10px] text-primary/60 tracking-[0.2em] uppercase">Resources</span>
              </div>
              <div className="space-y-1 mb-6">
                <Link
                  href="/news"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 py-3 px-4 font-mono-display text-sm uppercase tracking-wider text-current opacity-70 hover:opacity-100 hover:bg-primary/5 transition-all"
                >
                  News
                </Link>
                <Link
                  href="/white-paper"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 py-3 px-4 font-mono-display text-sm uppercase tracking-wider text-current opacity-70 hover:opacity-100 hover:bg-primary/5 transition-all"
                >
                  White Paper
                </Link>
              </div>

              <div className="border-t border-current/10 pt-6">
                {/* External Links */}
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

export { toolsNav }
