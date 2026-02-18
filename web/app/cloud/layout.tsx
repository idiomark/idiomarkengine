import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { ArrowLeft, User, Settings, LayoutDashboard } from 'lucide-react'
import './cloud-theme.css'

export const metadata: Metadata = {
  title: 'PCP Cloud - Identity Infrastructure',
  description: 'One account. Any adapter. Your personality synced across every AI.',
  icons: {
    icon: '/favicon.ico',
  },
}

const navItems = [
  { href: '/cloud', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/cloud/profile', label: 'Profile', icon: User },
  { href: '/cloud/account', label: 'Account', icon: Settings },
]

export default function CloudLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen flex flex-col bg-background relative">
      {/* Grain texture overlay */}
      <div className="grain-overlay" />

      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-3 group">
              <Image
                src="/pcp-cloud-logo.png"
                alt="PCP Cloud"
                width={24}
                height={24}
                className="opacity-80 group-hover:opacity-100 transition-opacity"
              />
              <span className="font-display text-lg text-primary">Cloud</span>
            </Link>

            {/* Nav Links */}
            <div className="flex items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon
                // Check if this is the current page
                const isActive = typeof window !== 'undefined' && window.location.pathname === item.href
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-2 px-4 py-2 font-mono text-xs uppercase tracking-wider transition-colors",
                      isActive
                        ? "text-primary bg-primary/10"
                        : "text-muted-foreground hover:text-primary hover:bg-primary/5"
                    )}
                  >
                    <Icon className="w-3.5 h-3.5" strokeWidth={1.5} />
                    {item.label}
                  </Link>
                )
              })}
            </div>
          </div>
        </div>
      </nav>

      {/* Main content */}
      <main className="flex-1 pt-16">
        {children}
      </main>
    </div>
  )
}
