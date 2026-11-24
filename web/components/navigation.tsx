'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { useState, useEffect } from 'react'
import { Menu, X, Home, FileText, Download, Search, Sun, Moon, Heart, Github, Puzzle, Server, Shield, BookOpen } from 'lucide-react'

// GitHub icon
function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
    </svg>
  )
}

interface NavigationProps {
  className?: string
}

export function Navigation({ className }: NavigationProps) {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [isDark, setIsDark] = useState(true)

  // Initialize theme from localStorage or default to dark
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme')
    const prefersDark = savedTheme === 'dark' || (!savedTheme && true)
    setIsDark(prefersDark)
    if (prefersDark) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [])

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    setMenuOpen(false)
  }, [pathname])

  const toggleTheme = () => {
    const newIsDark = !isDark
    setIsDark(newIsDark)
    if (newIsDark) {
      document.documentElement.classList.add('dark')
      localStorage.setItem('theme', 'dark')
    } else {
      document.documentElement.classList.remove('dark')
      localStorage.setItem('theme', 'light')
    }
  }

  return (
    <>
      <header className={cn(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-500',
        scrolled ? 'bg-background/80 backdrop-blur-sm' : 'bg-transparent',
        className
      )}>
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 md:h-16">

            {/* Logo */}
            <Link href="/" className="flex items-center">
              <div className="relative w-10 h-10 md:w-12 md:h-12">
                {isDark ? (
                  <Image
                    src="/brand/logos/idiomark.bl.gld.png"
                    alt="Idiomark"
                    fill
                    className="object-contain"
                    priority
                  />
                ) : (
                  <Image
                    src="/brand/logos/idiomark.gld.blk.svg"
                    alt="Idiomark"
                    fill
                    className="object-contain"
                    priority
                  />
                )}
              </div>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-6">
              <Link
                href="/extension"
                className={cn(
                  'font-mono text-xs uppercase tracking-wider transition-colors',
                  pathname === '/extension'
                    ? 'text-primary'
                    : 'text-muted-foreground hover:text-primary/80'
                )}
              >
                Extension
              </Link>
              <Link
                href="/mcp"
                className={cn(
                  'font-mono text-xs uppercase tracking-wider transition-colors',
                  pathname === '/mcp'
                    ? 'text-primary'
                    : 'text-muted-foreground hover:text-primary/80'
                )}
              >
                MCP
              </Link>
              <Link
                href="/certification"
                className={cn(
                  'font-mono text-xs uppercase tracking-wider transition-colors',
                  pathname === '/certification'
                    ? 'text-primary'
                    : 'text-muted-foreground hover:text-primary/80'
                )}
              >
                Certification
              </Link>
              <Link
                href="/research/personality-unlearning"
                className={cn(
                  'font-mono text-xs uppercase tracking-wider transition-colors',
                  pathname?.startsWith('/research')
                    ? 'text-primary'
                    : 'text-muted-foreground hover:text-primary/80'
                )}
              >
                Research
              </Link>
              <Link
                href="/papers"
                className={cn(
                  'font-mono text-xs uppercase tracking-wider transition-colors',
                  pathname?.startsWith('/papers')
                    ? 'text-primary'
                    : 'text-muted-foreground hover:text-primary/80'
                )}
              >
                Papers
              </Link>

              {/* Theme Toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle theme"
                className="w-8 h-8 flex items-center justify-center transition-colors"
              >
                {isDark ? (
                  <Sun className="w-4 h-4 text-primary" strokeWidth={1.5} fill="#C9A86C" />
                ) : (
                  <Moon className="w-4 h-4 text-foreground" strokeWidth={1.5} fill="#1A1D23" />
                )}
              </button>
            </div>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              aria-label="Toggle menu"
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden w-9 h-9 flex items-center justify-center text-muted-foreground hover:text-primary/80 transition-all"
            >
              <Menu className="w-[18px] h-[18px]" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="fixed inset-0 z-40">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setMenuOpen(false)}
          />

          <div className="absolute right-0 top-0 bottom-0 w-72 max-w-full bg-card/95 backdrop-blur-md border-l border-primary/20 shadow-xl overflow-y-auto">
            <div className="p-5">
              <div className="flex items-center justify-between mb-8">
                <span className="font-mono text-[10px] text-primary tracking-[0.2em] uppercase">Menu</span>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close menu"
                  className="w-8 h-8 flex items-center justify-center text-muted-foreground hover:text-primary transition-colors"
                >
                  <X className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>

              {/* Search */}
              <div className="mb-6">
                <div className="flex items-center border border-border/50 bg-muted/30 px-3 py-2">
                  <Search className="w-3.5 h-3.5 text-muted-foreground/50" strokeWidth={1.5} />
                  <input
                    type="text"
                    placeholder="Search..."
                    className="bg-transparent border-none outline-none ml-2 font-mono text-sm flex-1 text-foreground placeholder:text-muted-foreground/30"
                  />
                </div>
              </div>

              {/* Main Links */}
              <div className="space-y-1">
                <Link
                  href="/"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 py-3 px-4 font-mono text-sm uppercase tracking-wider text-current opacity-70 hover:opacity-100 hover:bg-primary/5 transition-all"
                >
                  <Home className="w-4 h-4" strokeWidth={1.5} />
                  <span>Home</span>
                </Link>
                <Link
                  href="/gold-paper"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 py-3 px-4 font-mono text-sm uppercase tracking-wider text-current opacity-70 hover:opacity-100 hover:bg-primary/5 transition-all"
                >
                  <FileText className="w-4 h-4" strokeWidth={1.5} />
                  <span>Gold Paper</span>
                </Link>
                <Link
                  href="/extension"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 py-3 px-4 font-mono text-sm uppercase tracking-wider text-current opacity-70 hover:opacity-100 hover:bg-primary/5 transition-all"
                >
                  <Puzzle className="w-4 h-4" strokeWidth={1.5} />
                  <span>Extension</span>
                </Link>
                <Link
                  href="/mcp"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 py-3 px-4 font-mono text-sm uppercase tracking-wider text-current opacity-70 hover:opacity-100 hover:bg-primary/5 transition-all"
                >
                  <Server className="w-4 h-4" strokeWidth={1.5} />
                  <span>MCP</span>
                </Link>
                <Link
                  href="/certification"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 py-3 px-4 font-mono text-sm uppercase tracking-wider text-current opacity-70 hover:opacity-100 hover:bg-primary/5 transition-all"
                >
                  <Shield className="w-4 h-4" strokeWidth={1.5} />
                  <span>Certification</span>
                </Link>
                <Link
                  href="/contribute"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 py-3 px-4 font-mono text-sm uppercase tracking-wider text-current opacity-70 hover:opacity-100 hover:bg-primary/5 transition-all"
                >
                  <Heart className="w-4 h-4" strokeWidth={1.5} />
                  <span>Contribute</span>
                </Link>
                <Link
                  href="/research/personality-unlearning"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 py-3 px-4 font-mono text-sm uppercase tracking-wider text-current opacity-70 hover:opacity-100 hover:bg-primary/5 transition-all"
                >
                  <BookOpen className="w-4 h-4" strokeWidth={1.5} />
                  <span>Research</span>
                </Link>
                <Link
                  href="/papers"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 py-3 px-4 font-mono text-sm uppercase tracking-wider text-current opacity-70 hover:opacity-100 hover:bg-primary/5 transition-all"
                >
                  <FileText className="w-4 h-4" strokeWidth={1.5} />
                  <span>Papers</span>
                </Link>
              </div>

              {/* Theme & External */}
              <div className="border-t border-current/10 pt-6 mt-6 space-y-1">
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="flex items-center gap-3 py-3 px-4 font-mono text-sm uppercase tracking-wider text-current opacity-50 hover:opacity-100 hover:text-primary transition-all w-full"
                >
                  {isDark ? (
                    <>
                      <Sun className="w-4 h-4 text-primary" strokeWidth={1.5} fill="#C9A86C" />
                      <span>Light Mode</span>
                    </>
                  ) : (
                    <>
                      <Moon className="w-4 h-4 text-foreground" strokeWidth={1.5} fill="#1A1D23" />
                      <span>Dark Mode</span>
                    </>
                  )}
                </button>
                <a
                  href="https://github.com/idiomark/idiomarkengine"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 py-3 px-4 font-mono text-sm uppercase tracking-wider text-current opacity-50 hover:opacity-100 hover:text-primary transition-all"
                >
                  <GitHubIcon className="w-4 h-4" />
                  <span>GitHub</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
