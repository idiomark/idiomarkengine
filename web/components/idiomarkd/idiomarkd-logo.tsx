'use client'

import Link from 'next/link'
import { cn } from '@/lib/utils'

interface IdiomarkDLogoProps {
  size?: 'sm' | 'md' | 'lg'
  showLabel?: boolean
  className?: string
}

export function IdiomarkDLogo({ size = 'md', showLabel = false, className }: IdiomarkDLogoProps) {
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
    <Link href="/idiomarkd" className={cn("flex items-center gap-3 group", className)}>
      <div className={cn(
        "relative flex items-center justify-center bg-[#0A0E14] transition-all duration-300",
        "border border-[#5B8DBE] shadow-[0_0_15px_rgba(91,141,190,0.4)]",
        "group-hover:shadow-[0_0_25px_rgba(91,141,190,0.6),inset_0_0_15px_rgba(91,141,190,0.1)]",
        sizeClasses[size]
      )}>
        {/* DNA pattern overlay */}
        <div className="absolute inset-0 opacity-15" style={{
          backgroundImage: `radial-gradient(circle, #5B8DBE 1px, transparent 1px)`,
          backgroundSize: '6px 6px'
        }} />

        {/* Top-left corner */}
        <div className={cn(
          "absolute top-0 left-0 border-t-2 border-l-2 border-[#5B8DBE]",
          cornerSizes[size]
        )} />

        {/* Top-right corner */}
        <div className={cn(
          "absolute top-0 right-0 border-t-2 border-r-2 border-[#5B8DBE]",
          cornerSizes[size]
        )} />

        {/* Atomic number */}
        <span className={cn(
          "absolute top-0.5 left-1 font-mono text-[#3D5A73]",
          numberSizes[size]
        )}>
          8
        </span>

        {/* Element symbol */}
        <span className={cn(
          "font-normal text-[#5B8DBE] relative z-10",
          fontSizes[size]
        )} style={{
          fontFamily: "'Crimson Pro', Georgia, serif",
          textShadow: '0 0 8px rgba(91,141,190,0.6)'
        }}>
          D
        </span>
      </div>

      {showLabel && (
        <div className="flex flex-col">
          <span className="font-mono text-[10px] text-[var(--text-ghost)] uppercase tracking-widest">
            Idiomark
          </span>
          <span className="font-semibold text-[#5B8DBE]" style={{ fontFamily: "'Crimson Pro', Georgia, serif" }}>
            Developer
          </span>
        </div>
      )}
    </Link>
  )
}

export function IdiomarkDLogoSVG({ size = 48, className }: { size?: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={className}
      style={{ filter: 'drop-shadow(0 0 8px rgba(91,141,190,0.5))' }}
    >
      {/* Background: Depth Black */}
      <rect width="100" height="100" fill="#0A0E14"/>

      {/* DNA pattern overlay */}
      <defs>
        <pattern id="dnaData" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="10" cy="10" r="1.5" fill="#5B8DBE"/>
          <line x1="10" y1="0" x2="10" y2="20" stroke="#5B8DBE" strokeWidth="0.3"/>
        </pattern>
      </defs>
      <rect width="100" height="100" fill="url(#dnaData)" fillOpacity="0.15"/>

      {/* Border frame */}
      <rect x="2" y="2" width="96" height="96" fill="none" stroke="#5B8DBE" strokeWidth="2"/>

      {/* Monogram: D */}
      <text
        x="50"
        y="68"
        textAnchor="middle"
        fontFamily="'Crimson Pro', Georgia, serif"
        fontWeight="400"
        fontSize="60"
        fill="#5B8DBE"
      >
        D
      </text>

      {/* Corner accents */}
      <path d="M2 15V2H15" fill="none" stroke="#5B8DBE" strokeWidth="3"/>
      <path d="M85 2H98V15" fill="none" stroke="#5B8DBE" strokeWidth="3"/>
    </svg>
  )
}
