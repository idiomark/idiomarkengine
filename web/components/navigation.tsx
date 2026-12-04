'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { useState, useEffect } from 'react'
import { Menu, X, Sun, Moon } from 'lucide-react'
import { Mark } from '@/components/mark'

// Social marks — inline SVG so currentColor follows the theme
function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
    </svg>
  )
}

function NpmIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M0 7.335v9.33h6.667v1.332H12v-1.332h6.665v-9.33H0zm6.667 8H4.667V9.334h2v6.001zm4.666 0h-2V9.334h2v6.001zm4.667 0h-2V9.334h2v6.001z"/>
    </svg>
  )
}

function XIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
    </svg>
  )
}

// Signature System nav: paper chrome, mono kickers, sepia accents.
// App = product surfaces only; docs/spec/blog live on idiomark.org.

const ORG = 'https://idiomark.org'

const TOOL_LINKS = [
  { href: '/playground', label: 'Playground' },
  { href: '/extract', label: 'Extract' },
  { href: '/validate', label: 'Validate' },
  { href: '/extension', label: 'Extension' },
  { href: '/download', label: 'Download' },
]

const PLATFORM_LINKS = [
  { href: '/identity', label: 'Identity' },
  { href: '/cloud', label: 'Cloud' },
  { href: '/teams', label: 'Teams' },
  { href: '/marketplace', label: 'Marketplace' },
  { href: '/certification', label: 'Certification' },
]

const OUT_LINKS = [
  { href: `${ORG}/intro`, label: 'Docs' },
  { href: `${ORG}/spec`, label: 'Spec' },
  { href: `${ORG}/blog`, label: 'Blog' },
]

const ACCOUNT_LINKS = [
  { href: '/login', label: 'Log in' },
  { href: '/signup', label: 'Sign up' },
]

interface NavigationProps {
  className?: string
}

function NavDropdown({
  label,
  links,
  pathname,
}: {
  label: string
  links: { href: string; label: string }[]
  pathname?: string
}) {
  const active = links.some((l) => pathname === l.href || pathname?.startsWith(l.href + '/'))
  return (
    <div className="relative group">
      <button
        type="button"
        className={cn(
          'flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] transition-colors py-2',
          active ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
        )}
        aria-haspopup="true"
      >
        {label}
        <svg viewBox="0 0 10 6" width="9" height="6" aria-hidden className="opacity-60 group-hover:opacity-100">
          <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </button>
      {/* pt-2 bridge keeps the dropdown open while crossing the gap */}
      <div className="absolute left-0 top-full pt-2 hidden group-hover:block group-focus-within:block z-50">
        <div className="min-w-[190px] bg-nav border border-border py-2 backdrop-blur">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                'block px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] transition-colors',
                pathname === l.href
                  ? 'text-primary'
                  : 'text-muted-foreground hover:text-foreground hover:bg-primary/5'
              )}
            >
              {l.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}

export function Navigation({ className }: NavigationProps) {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [isDark, setIsDark] = useState(true)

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

  const isActive = (href: string) => pathname === href || pathname?.startsWith(href + '/')

  return (
    <>
      <header className={cn(
        'fixed top-0 left-0 right-0 z-50 border-b transition-colors duration-300',
        scrolled || menuOpen
          ? 'bg-nav border-border'
          : 'bg-transparent border-transparent',
        className
      )}>
        <div className="mx-auto max-w-[1152px] px-6">
          <div className="flex items-center justify-between h-16">

            {/* Mark + wordmark */}
            <Link href="/" className="flex items-center gap-2.5">
              <Mark className="w-6 h-6 text-foreground" />
              <span className="font-display text-lg tracking-tight">idiomark</span>
            </Link>

            {/* Desktop nav — grouped dropdowns keep the bar calm at any width */}
            <nav className="hidden lg:flex items-center gap-7" aria-label="Product">
              <NavDropdown label="Tools" links={TOOL_LINKS} pathname={pathname} />
              <NavDropdown label="Platform" links={PLATFORM_LINKS} pathname={pathname} />
              <span className="w-px h-3 bg-border" aria-hidden />
              {OUT_LINKS.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground hover:text-foreground transition-colors"
                >
                  {l.label} ↗
                </a>
              ))}
            </nav>

            {/* Right: socials, account, CTA */}
            <div className="flex items-center gap-2">
              <div className="hidden xl:flex items-center gap-3 mr-1">
                <a href="https://github.com/idiomark/idiomark" target="_blank" rel="noopener noreferrer" aria-label="GitHub" title="GitHub"
                  className="text-muted-foreground hover:text-primary transition-colors">
                  <GitHubIcon className="w-[15px] h-[15px]" />
                </a>
                <a href="https://www.npmjs.com/org/idiomark" target="_blank" rel="noopener noreferrer" aria-label="npm" title="npm"
                  className="text-muted-foreground hover:text-primary transition-colors">
                  <NpmIcon className="w-[15px] h-[15px]" />
                </a>
                <a href="https://x.com/idiomark" target="_blank" rel="noopener noreferrer" aria-label="X" title="X"
                  className="text-muted-foreground hover:text-primary transition-colors">
                  <XIcon className="w-[13px] h-[13px]" />
                </a>
              </div>
              <div className="hidden lg:flex items-center gap-3">
                <Link
                  href="/login"
                  className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground hover:text-foreground transition-colors"
                >
                  Log in
                </Link>
                <Link
                  href="/signup"
                  className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-foreground border border-sepia px-4 py-2 hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors"
                >
                  Sign up
                </Link>
              </div>
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle theme"
                className="w-8 h-8 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
              >
                {isDark ? <Sun className="w-4 h-4" strokeWidth={1.5} /> : <Moon className="w-4 h-4" strokeWidth={1.5} />}
              </button>
              <button
                type="button"
                aria-label="Toggle menu"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen(!menuOpen)}
                className="lg:hidden w-9 h-9 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
              >
                {menuOpen ? <X className="w-[18px] h-[18px]" strokeWidth={1.5} /> : <Menu className="w-[18px] h-[18px]" strokeWidth={1.5} />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-ink/50 backdrop-blur-sm"
            onClick={() => setMenuOpen(false)}
          />
          <div className="absolute right-0 top-0 bottom-0 w-72 max-w-full bg-background border-l border-border overflow-y-auto">
            <div className="p-6">
              {[
                { title: 'Tools', links: TOOL_LINKS },
                { title: 'Platform', links: PLATFORM_LINKS },
                { title: 'idiomark.org', links: OUT_LINKS, external: true },
                { title: 'Account', links: ACCOUNT_LINKS },
              ].map((group) => (
                <div key={group.title} className="mb-6">
                  <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-2">
                    {group.title}
                  </div>
                  {group.links.map((l) =>
                    group.external ? (
                      <a
                        key={l.href}
                        href={l.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block py-2 font-display text-lg text-foreground/80 hover:text-primary transition-colors"
                      >
                        {l.label} ↗
                      </a>
                    ) : (
                      <Link
                        key={l.href}
                        href={l.href}
                        onClick={() => setMenuOpen(false)}
                        className={cn(
                          'block py-2 font-display text-lg transition-colors',
                          isActive(l.href) ? 'text-primary' : 'text-foreground/80 hover:text-foreground'
                        )}
                      >
                        {l.label}
                      </Link>
                    )
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
