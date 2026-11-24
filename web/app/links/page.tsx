'use client'

import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import Link from 'next/link'

const pages = [
  { href: '/', label: 'Home' },
  { href: '/dev', label: 'Developer Hub' },
  { href: '/community', label: 'Community' },
  { href: '/bounties', label: 'Bounties' },
  { href: '/hall-of-fame', label: 'Hall of Fame' },
  { href: '/marketplace', label: 'Marketplace' },
  { href: '/identity', label: 'Identity' },
  { href: '/storage', label: 'Storage' },
  { href: '/sync', label: 'Sync' },
  { href: '/teams', label: 'Teams' },
  { href: '/versions', label: 'Versions' },
  { href: '/extract', label: 'Extract' },
  { href: '/validate', label: 'Validate' },
  { href: '/playground', label: 'Playground' },
  { href: '/fun', label: 'Fun' },
  { href: '/fun-landing', label: 'Fun Landing' },
  { href: '/cloud', label: 'Cloud' },
  { href: '/cloud/dashboard', label: 'Cloud Dashboard' },
  { href: '/cloud/profile', label: 'Cloud Profile' },
  { href: '/cloud/account', label: 'Cloud Account' },
  { href: '/login', label: 'Login' },
  { href: '/signup', label: 'Signup' },
  { href: '/account', label: 'Account' },
  { href: '/core', label: 'Core Docs' },
  { href: '/idiomarkd', label: 'Idiomarkd' },
  { href: '/idiomarkg', label: 'Idiomarkg' },
  { href: '/whitepaper', label: 'Whitepaper' },
  { href: '/gold-paper', label: 'Gold Paper' },
  { href: '/papers', label: 'Papers' },
  { href: '/contribute', label: 'Contribute' },
  { href: '/extension', label: 'Extension' },
  { href: '/mcp', label: 'MCP' },
  { href: '/certification', label: 'Certification' },
  { href: '/certification/badge-embed', label: 'Badge Embed' },
  { href: '/competitive-positioning', label: 'Competitive Positioning' },
  { href: '/crystal-demo', label: 'Crystal Demo' },
  { href: '/crystals', label: 'Crystals' },
  { href: '/research', label: 'Research' },
  { href: '/research/personality-unlearning', label: 'Personality Unlearning' },
  { href: '/defense', label: 'Defense' },
  { href: '/defense/contractors', label: 'Defense Contractors' },
  { href: '/defense/technical', label: 'Defense Technical' },
  { href: '/strategy', label: 'Strategy' },
  { href: '/amc', label: 'AMC' },
  { href: '/v5', label: 'V5' },
  { href: '/download', label: 'Download' },
  { href: '/rigor', label: 'Rigor' },
  { href: '/careers', label: 'Careers' },
  { href: '/press', label: 'Press' },
  { href: '/news', label: 'News' },
  { href: '/privacy', label: 'Privacy' },
  { href: '/terms', label: 'Terms' },
  { href: '/elements', label: 'Elements' },
  { href: '/train', label: 'Train' },
]

export default function LinksPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="pt-24 pb-16 px-6">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl font-display font-light text-foreground mb-8">
            All Pages
          </h1>

          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-2">
            {pages.map((page) => (
              <Link
                key={page.href}
                href={page.href}
                className="px-4 py-3 border border-border hover:border-primary/50 bg-muted/20 text-sm hover:bg-muted/30 transition-colors block"
              >
                <span className="text-muted-foreground">{page.href}</span>
                <span className="ml-2">{page.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
