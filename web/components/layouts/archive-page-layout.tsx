'use client'

/**
 * ArchivePageLayout - Reusable page layout with "Digital Archaeology" aesthetic
 *
 * Usage:
 * <ArchivePageLayout badge="Feature Name" title="Page Title" subtitle="Description">
 *   <ArchiveSection>Your content here</ArchiveSection>
 * </ArchivePageLayout>
 */

import { useState, useEffect, ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { LucideIcon } from 'lucide-react'

// ============================================
// Main Page Layout Component
// ============================================

interface ArchivePageLayoutProps {
  badge: string
  badgeIcon?: LucideIcon
  title: string
  titleAccent?: string // Part of title to highlight (italic + primary color)
  subtitle: string
  children: ReactNode
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '4xl' | '5xl' | '6xl' | '7xl' | 'full'
  hideFooter?: boolean
}

export function ArchivePageLayout({
  badge,
  badgeIcon: BadgeIcon,
  title,
  titleAccent,
  subtitle,
  children,
  maxWidth = '4xl',
  hideFooter = false,
}: ArchivePageLayoutProps) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const timer = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(timer)
  }, [])

  const maxWClass = {
    sm: 'max-w-2xl',
    md: 'max-w-3xl',
    lg: 'max-w-4xl',
    xl: 'max-w-5xl',
    '4xl': 'max-w-4xl',
    '5xl': 'max-w-5xl',
    '6xl': 'max-w-6xl',
    '7xl': 'max-w-7xl',
    full: 'max-w-full',
  }[maxWidth]

  return (
    <div className="min-h-screen flex flex-col bg-background relative">
      {/* Grain texture overlay */}
      <div className="grain-overlay" />

      <Navigation />

      <main className="flex-1 pt-20 md:pt-24">
        {/* Hero Section */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 archive-grid opacity-20" />
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

          <div className={cn("relative mx-auto px-6 py-16 md:py-24", maxWClass)}>
            {/* Badge */}
            <div
              className={cn(
                "inline-flex items-center gap-2 px-3 py-1.5 bg-primary/5 border border-primary/20 mb-8 transition-all duration-700",
                mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              )}
            >
              {BadgeIcon && <BadgeIcon className="w-3 h-3 text-primary" strokeWidth={1.5} />}
              <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-primary">{badge}</span>
            </div>

            {/* Headline */}
            <h1
              className={cn(
                "text-4xl md:text-5xl lg:text-6xl font-display font-light text-foreground mb-6 leading-[1.05] tracking-tight transition-all duration-700 delay-100",
                mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              )}
            >
              {titleAccent ? (
                <>
                  {title}
                  <br />
                  <span className="text-primary italic">{titleAccent}</span>
                </>
              ) : (
                title
              )}
            </h1>

            {/* Subheadline */}
            <p
              className={cn(
                "text-base md:text-lg text-muted-foreground max-w-xl leading-relaxed font-light transition-all duration-700 delay-200",
                mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
              )}
            >
              {subtitle}
            </p>
          </div>
        </section>

        {/* Page Content */}
        <div className={cn("transition-all duration-700 delay-300", mounted ? "opacity-100" : "opacity-0")}>
          {children}
        </div>
      </main>

      {!hideFooter && <Footer />}
    </div>
  )
}

// ============================================
// Section Components
// ============================================

interface ArchiveSectionProps {
  children: ReactNode
  className?: string
  bordered?: boolean
  delay?: number
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '4xl' | '5xl' | '6xl' | '7xl' | 'full'
}

export function ArchiveSection({
  children,
  className,
  bordered = true,
  delay = 0,
  maxWidth = '4xl',
}: ArchiveSectionProps) {
  const maxWClass = {
    sm: 'max-w-2xl',
    md: 'max-w-3xl',
    lg: 'max-w-4xl',
    xl: 'max-w-5xl',
    '4xl': 'max-w-4xl',
    '5xl': 'max-w-5xl',
    '6xl': 'max-w-6xl',
    '7xl': 'max-w-7xl',
    full: 'max-w-full',
  }[maxWidth]

  return (
    <section
      className={cn(
        bordered && "border-t border-border/50",
        "py-10",
        className
      )}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className={cn("mx-auto px-6", maxWClass)}>
        {children}
      </div>
    </section>
  )
}

// ============================================
// Card Components
// ============================================

interface ArchiveCardProps {
  children: ReactNode
  className?: string
  highlight?: boolean
  hover?: boolean
}

export function ArchiveCard({ children, className, highlight, hover = true }: ArchiveCardProps) {
  return (
    <div
      className={cn(
        "p-5 border transition-colors",
        highlight ? "border-primary/30 bg-primary/5" : "border-border/50 bg-muted/20",
        hover && "hover:border-primary/30",
        className
      )}
    >
      {children}
    </div>
  )
}

// ============================================
// Stat Card Component
// ============================================

interface StatCardProps {
  value: string
  label: string
  icon?: ReactNode
  highlight?: boolean
}

export function StatCard({ value, label, icon, highlight }: StatCardProps) {
  return (
    <div className={cn("text-center p-4", highlight && "bg-primary/5 border border-primary/20")}>
      {icon && <div className="flex justify-center mb-2 text-primary">{icon}</div>}
      <p className={cn("font-display text-xl md:text-2xl font-light mb-1", highlight ? "text-primary" : "text-foreground")}>
        {value}
      </p>
      <p className="font-mono text-[10px] text-muted-foreground uppercase tracking-wider">{label}</p>
    </div>
  )
}

// ============================================
// Stats Grid Component
// ============================================

interface StatsGridProps {
  stats: Array<{ value: string; label: string; icon?: ReactNode; highlight?: boolean }>
  columns?: 2 | 3 | 4
}

export function StatsGrid({ stats, columns = 4 }: StatsGridProps) {
  const gridClass = {
    2: 'grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-3',
    4: 'grid-cols-2 md:grid-cols-4',
  }[columns]

  return (
    <div className={cn("grid gap-6 md:gap-8", gridClass)}>
      {stats.map((stat, i) => (
        <StatCard key={i} {...stat} />
      ))}
    </div>
  )
}

// ============================================
// Section Header Component
// ============================================

interface SectionHeaderProps {
  title: string
  subtitle?: string
  icon?: LucideIcon
  action?: ReactNode
}

export function SectionHeader({ title, subtitle, icon: Icon, action }: SectionHeaderProps) {
  return (
    <div className="flex items-center justify-between mb-6">
      <div className="flex items-center gap-3">
        {Icon && (
          <div className="w-6 h-6 border border-primary/40 flex items-center justify-center">
            <Icon className="w-3 h-3 text-primary" strokeWidth={1.5} />
          </div>
        )}
        <div>
          <h2 className="font-display text-base font-light">{title}</h2>
          {subtitle && (
            <p className="font-mono text-[10px] text-muted-foreground">{subtitle}</p>
          )}
        </div>
      </div>
      {action}
    </div>
  )
}

// ============================================
// CTA Card Component
// ============================================

interface CTACardProps {
  title: string
  description: string
  icon?: LucideIcon
  href: string
  buttonText: string
}

export function CTACard({ title, description, icon: Icon, href, buttonText }: CTACardProps) {
  return (
    <ArchiveSection>
      <a
        href={href}
        className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 border border-border/50 hover:border-primary/30 transition-colors group"
      >
        <div className="flex items-center gap-4">
          {Icon && (
            <div className="p-3 border border-primary/30">
              <Icon className="w-5 h-5 text-primary" strokeWidth={1.5} />
            </div>
          )}
          <div>
            <h3 className="font-display text-base font-light">{title}</h3>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground font-mono text-xs uppercase tracking-wider hover:bg-accent transition-colors">
          {buttonText}
        </div>
      </a>
    </ArchiveSection>
  )
}

// ============================================
// Button Styles (for consistent CTA buttons)
// ============================================

export const archiveButtonStyles = {
  primary: "inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground font-mono text-xs uppercase tracking-wider hover:bg-accent transition-colors",
  secondary: "inline-flex items-center gap-2 px-5 py-2.5 border border-border text-muted-foreground font-mono text-xs uppercase tracking-wider hover:border-primary/40 hover:text-foreground transition-colors",
}
