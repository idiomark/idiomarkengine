'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { FunLogo } from './fun-logo'
import { ArrowLeft, Menu, X } from 'lucide-react'

// PEP Elements - The periodic table of Idiomark extensions
const pepElements = [
  { id: 'fun', symbol: 'Fu', name: 'Fun', path: '/fun', number: 12, color: '#FF00FF' },
  { id: 'idiomarkd', symbol: 'D', name: 'IdiomarkD', path: '/idiomarkd', number: 8, color: '#00E5FF' },
  { id: 'idiomarkg', symbol: 'Gg', name: 'IdiomarkG', path: '/idiomarkg', number: 4, color: '#00FF88' },
  // Future PEPs will be added here
  // { id: 'h', symbol: 'H', name: 'H', path: '/idiomarkh', number: 1, color: '#C9A86C' },
]

export function FunNavigation() {
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <>
      {/* Top Bar */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-[var(--void-black)]/90 backdrop-blur-md border-b border-[var(--neon-magenta)]/20">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          {/* Left: Logo */}
          <FunLogo size="sm" showLabel />

          {/* Center: PEP Navigation - Desktop */}
          <nav className="hidden md:flex items-center gap-1">
            {pepElements.map((pep) => (
              <Link
                key={pep.id}
                href={pep.path}
                className={cn(
                  "relative px-4 py-2 font-mono text-xs uppercase tracking-wider transition-all",
                  pathname === pep.path
                    ? "text-[var(--neon-magenta)]"
                    : "text-[var(--text-ghost)] hover:text-[var(--text-spirit)]"
                )}
              >
                {pep.symbol}
                {pathname === pep.path && (
                  <span className="absolute bottom-0 left-0 right-0 h-px bg-[var(--neon-magenta)]" />
                )}
              </Link>
            ))}
          </nav>

          {/* Right: Back to Idiomark */}
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="hidden sm:flex items-center gap-2 font-mono text-xs text-[var(--text-ghost)] hover:text-[var(--heritage-gold)] transition-colors"
            >
              <ArrowLeft className="w-3 h-3" />
              Idiomark
            </Link>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden p-2 text-[var(--text-ghost)] hover:text-[var(--neon-magenta)] transition-colors"
              aria-label="Toggle menu"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-[var(--void-black)]/80 backdrop-blur-sm"
            onClick={() => setMenuOpen(false)}
          />

          {/* Menu Panel */}
          <div className="absolute right-0 top-0 bottom-0 w-64 bg-[var(--void-deep)] border-l border-[var(--neon-magenta)]/20">
            <div className="p-6 pt-20">
              <p className="font-mono text-[10px] text-[var(--text-ghost)] uppercase tracking-widest mb-4">
                PEP Elements
              </p>
              <div className="space-y-2">
                {pepElements.map((pep) => (
                  <Link
                    key={pep.id}
                    href={pep.path}
                    onClick={() => setMenuOpen(false)}
                    className={cn(
                      "flex items-center gap-3 px-4 py-3 transition-all",
                      pathname === pep.path
                        ? "bg-[var(--neon-magenta)]/10 border-l-2 border-[var(--neon-magenta)]"
                        : "hover:bg-white/5"
                    )}
                  >
                    <div
                      className="w-8 h-8 flex items-center justify-center border text-sm font-bold"
                      style={{
                        borderColor: pep.color,
                        color: pep.color,
                        textShadow: `0 0 10px ${pep.color}`
                      }}
                    >
                      {pep.symbol}
                    </div>
                    <span className="font-mono text-sm">{pep.name}</span>
                  </Link>
                ))}
              </div>

              <div className="mt-8 pt-8 border-t border-white/5">
                <Link
                  href="/"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 font-mono text-sm text-[var(--text-ghost)] hover:text-[var(--heritage-gold)] transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Idiomark
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
