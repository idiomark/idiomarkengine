'use client'

import Link from 'next/link'
import { cn } from '@/lib/utils'

interface FunLogoProps {
  size?: 'sm' | 'md' | 'lg'
  showLabel?: boolean
  className?: string
}

export function FunLogo({ size = 'md', showLabel = false, className }: FunLogoProps) {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
  }

  const fontSizes = {
    sm: 'text-sm',
    md: 'text-xl',
    lg: 'text-3xl',
  }

  const numberSizes = {
    sm: 'text-[6px]',
    md: 'text-[8px]',
    lg: 'text-[10px]',
  }

  const cornerSizes = {
    sm: 'w-2 h-2',
    md: 'w-3 h-3',
    lg: 'w-4 h-4',
  }

  return (
    <Link href="/fun" className={cn("flex items-center gap-3 group", className)}>
      <div className={cn(
        "relative flex items-center justify-center bg-[var(--void-surface)] transition-all duration-300",
        "border border-[var(--neon-magenta)] shadow-[var(--glow-magenta)]",
        "group-hover:shadow-[0_0_30px_var(--neon-magenta),inset_0_0_20px_rgba(255,0,255,0.1)]",
        sizeClasses[size]
      )}>
        {/* Top-left corner */}
        <div className={cn(
          "absolute top-0 left-0 border-t-2 border-l-2 border-[var(--neon-magenta)]",
          cornerSizes[size]
        )} />

        {/* Bottom-right corner */}
        <div className={cn(
          "absolute bottom-0 right-0 border-b-2 border-r-2 border-[var(--neon-magenta)]",
          cornerSizes[size]
        )} />

        {/* Atomic number */}
        <span className={cn(
          "absolute top-0.5 left-1 font-mono text-[var(--text-ghost)]",
          numberSizes[size]
        )}>
          12
        </span>

        {/* Element symbol */}
        <span className={cn(
          "font-bold text-[var(--neon-magenta)]",
          fontSizes[size]
        )} style={{
          fontFamily: "'Syne', sans-serif",
          textShadow: '0 0 10px var(--neon-magenta)'
        }}>
          Fu
        </span>
      </div>

      {showLabel && (
        <div className="flex flex-col">
          <span className="font-mono text-[10px] text-[var(--text-ghost)] uppercase tracking-widest">
            PCP Protocol
          </span>
          <span className="font-bold text-[var(--text-essence)]" style={{ fontFamily: "'Syne', sans-serif" }}>
            Fun
          </span>
        </div>
      )}
    </Link>
  )
}

export function FunLogoSVG({ size = 48, className }: { size?: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={className}
      style={{ filter: 'drop-shadow(0 0 10px #FF00FF)' }}
    >
      {/* Background */}
      <rect width="100" height="100" fill="#12121C" />

      {/* Border */}
      <rect
        x="2"
        y="2"
        width="96"
        height="96"
        fill="none"
        stroke="#FF00FF"
        strokeWidth="2"
      />

      {/* Top-left corner */}
      <path d="M2 18V2H18" fill="none" stroke="#FF00FF" strokeWidth="3" />

      {/* Bottom-right corner */}
      <path d="M82 98H98V82" fill="none" stroke="#FF00FF" strokeWidth="3" />

      {/* Atomic number - GOLD */}
      <text
        x="8"
        y="14"
        fontFamily="JetBrains Mono, monospace"
        fontSize="10"
        fontWeight="600"
        fill="#C9A86C"
      >
        1
      </text>

      {/* Element symbol */}
      <text
        x="50"
        y="62"
        textAnchor="middle"
        fontFamily="Syne, sans-serif"
        fontWeight="700"
        fontSize="36"
        fill="#FF00FF"
        style={{ filter: 'drop-shadow(0 0 8px #FF00FF)' }}
      >
        Fu
      </text>
    </svg>
  )
}
