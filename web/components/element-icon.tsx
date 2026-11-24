'use client'

import { cn } from '@/lib/utils'

export type ElementSymbol = 'P' | 'Fu' | 'H' | 'Fn' | 'Lx' | 'D' | 'Ep' | 'M' | 'Gg' | 'V' | 'Ff' | 'L' | 'S'

interface ElementConfig {
  symbol: string
  name: string
  number: number
  color: string
  bg: string
  font?: string
  special?: 'fun' | 'gaming' | 'mcl' | 'voting' | 'forms' | 'labs' | 'store' | 'terminal'
  ready?: boolean
}

export const ELEMENT_CONFIGS: Record<ElementSymbol, ElementConfig> = {
  P: {
    symbol: 'P',
    name: 'Protocol',
    number: 1,
    color: '#C9A86C',
    bg: '#0A0C0F',
    ready: true,
  },
  Fu: {
    symbol: 'Fu',
    name: 'Fun',
    number: 12,
    color: '#FF00FF',
    bg: '#12121C',
    font: 'Syne, sans-serif',
    special: 'fun',
    ready: true,
  },
  H: {
    symbol: 'H',
    name: 'Human',
    number: 2,
    color: '#3B82F6',
    bg: '#0A0E14',
    ready: false,
  },
  Fn: {
    symbol: 'Fn',
    name: 'Fund',
    number: 3,
    color: '#4A9B7F',
    bg: '#0D1210',
    ready: false,
  },
  D: {
    symbol: 'D',
    name: 'IdiomarkD',
    number: 5,
    color: '#00FF41',
    bg: '#0D1117',
    special: 'terminal',
    ready: true,
  },
  Lx: {
    symbol: 'Lx',
    name: 'Labs',
    number: 4,
    color: '#8B6BB5',
    bg: '#110C14',
    special: 'labs',
    ready: false,
  },
  Ep: {
    symbol: 'Ep',
    name: 'Elements',
    number: 6,
    color: '#D4915C',
    bg: '#0F0A05',
    ready: true,
  },
  M: {
    symbol: 'M',
    name: 'MCL',
    number: 7,
    color: '#B8BFC6',
    bg: '#1A1D21',
    special: 'mcl',
    ready: false,
  },
  Gg: {
    symbol: 'Gg',
    name: 'IdiomarkG',
    number: 8,
    color: '#8B5CF6',
    bg: '#0F0A14',
    font: 'Orbitron, sans-serif',
    special: 'gaming',
    ready: true,
  },
  V: {
    symbol: 'V',
    name: 'IdiomarkV',
    number: 9,
    color: '#FF8C00',
    bg: '#0F0A05',
    special: 'voting',
    ready: false,
  },
  Ff: {
    symbol: 'Ff',
    name: 'IdiomarkF',
    number: 10,
    color: '#FFFFFF',
    bg: '#080808',
    special: 'forms',
    ready: false,
  },
  L: {
    symbol: 'L',
    name: 'Life',
    number: 11,
    color: '#4A4A4A',
    bg: '#080808',
    special: 'labs',
    ready: false,
  },
  S: {
    symbol: 'S',
    name: 'Store',
    number: 13,
    color: '#FF6B6B',
    bg: '#140A0A',
    special: 'store',
    ready: false,
  },
}

interface ElementIconProps {
  symbol: ElementSymbol
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl'
  showName?: boolean
  showNumber?: boolean
  animated?: boolean
  className?: string
  onClick?: () => void
}

const sizeConfig = {
  xs: { container: 'w-10 h-12', number: 'text-[7px]', symbol: 'text-base', name: 'text-[6px]' },
  sm: { container: 'w-14 h-16', number: 'text-[9px]', symbol: 'text-xl', name: 'text-[8px]' },
  md: { container: 'w-20 h-24', number: 'text-[10px]', symbol: 'text-3xl', name: 'text-[9px]' },
  lg: { container: 'w-28 h-32', number: 'text-xs', symbol: 'text-4xl', name: 'text-[10px]' },
  xl: { container: 'w-36 h-40', number: 'text-sm', symbol: 'text-6xl', name: 'text-xs' },
  xxl: { container: 'w-44 h-48', number: 'text-sm', symbol: 'text-7xl', name: 'text-sm' },
}

export function ElementIcon({
  symbol,
  size = 'md',
  showName = true,
  showNumber = true,
  animated = false,
  className,
  onClick,
}: ElementIconProps) {
  const config = ELEMENT_CONFIGS[symbol]
  const sizes = sizeConfig[size]
  const isReady = config.ready !== false

  return (
    <div
      className={cn(
        'relative transition-all duration-300',
        sizes.container,
        isReady ? 'cursor-pointer' : 'cursor-not-allowed',
        animated && isReady && 'hover:scale-105',
        className
      )}
      style={{ opacity: isReady ? 1 : 0.4 }}
      onClick={onClick}
    >
      {/* Main element card */}
      <div
        className="absolute inset-0 border-2 transition-all duration-300"
        style={{
          backgroundColor: config.bg,
          borderColor: config.color,
          boxShadow: animated && isReady ? `0 0 0px ${config.color}00` : 'none',
        }}
        onMouseEnter={(e) => {
          if (animated && isReady) {
            e.currentTarget.style.boxShadow = `0 0 20px ${config.color}40`
          }
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.boxShadow = 'none'
        }}
      >
        {/* Pattern overlay */}
        <div
          className="absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              config.special === 'mcl'
                ? `linear-gradient(${config.color}20 1px, transparent 1px), linear-gradient(90deg, ${config.color}20 1px, transparent 1px)`
                : config.special === 'gaming'
                ? `linear-gradient(45deg, ${config.color}15 25%, transparent 25%, transparent 75%, ${config.color}15 75%), linear-gradient(-45deg, ${config.color}15 25%, transparent 25%, transparent 75%, ${config.color}15 75%)`
                : config.special === 'terminal'
                ? `repeating-linear-gradient(0deg, transparent, transparent 2px, ${config.color}08 2px, ${config.color}08 4px)`
                : config.special === 'labs'
                ? `repeating-linear-gradient(0deg, transparent, transparent 2px, ${config.color}10 2px, ${config.color}10 3px)`
                : `radial-gradient(circle at 50% 50%, ${config.color} 1px, transparent 1px)`,
            backgroundSize: config.special === 'gaming' ? '8px 8px' : config.special === 'terminal' ? '100% 4px' : config.special === 'labs' ? '100% 3px' : '12px 12px',
          }}
        />

        {/* Atomic number */}
        {showNumber && (
          <span
            className={cn('absolute top-0.5 left-1 font-mono', sizes.number)}
            style={{ color: config.color, opacity: 0.7 }}
          >
            {config.number}
          </span>
        )}

        {/* Corner accents */}
        {config.special === 'fun' ? (
          <>
            <div
              className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2"
              style={{ borderColor: config.color }}
            />
            <div
              className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2"
              style={{ borderColor: config.color }}
            />
          </>
        ) : config.special === 'mcl' ? (
          <>
            {/* Chip pins */}
            <div className="absolute left-0 top-2 w-1 h-0.5" style={{ backgroundColor: config.color, opacity: 0.6 }} />
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-0.5" style={{ backgroundColor: config.color, opacity: 0.6 }} />
            <div className="absolute left-0 bottom-2 w-1 h-0.5" style={{ backgroundColor: config.color, opacity: 0.6 }} />
            <div className="absolute right-0 top-2 w-1 h-0.5" style={{ backgroundColor: config.color, opacity: 0.6 }} />
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-0.5" style={{ backgroundColor: config.color, opacity: 0.6 }} />
            <div className="absolute right-0 bottom-2 w-1 h-0.5" style={{ backgroundColor: config.color, opacity: 0.6 }} />
          </>
        ) : config.special === 'gaming' ? (
          <>
            {/* Diamond corners */}
            <div className="absolute top-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rotate-45" style={{ backgroundColor: config.color, opacity: 0.5 }} />
            <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rotate-45" style={{ backgroundColor: config.color, opacity: 0.5 }} />
          </>
        ) : config.special === 'voting' ? (
          <>
            {/* Checkmark style corners */}
            <div
              className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2"
              style={{ borderColor: config.color }}
            />
            <div
              className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2"
              style={{ borderColor: config.color }}
            />
            <div
              className="absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2"
              style={{ borderColor: config.color }}
            />
            <div
              className="absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2"
              style={{ borderColor: config.color }}
            />
          </>
        ) : config.special === 'terminal' ? (
          <>
            {/* Terminal/hacker style - top corners with glow */}
            <div
              className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2"
              style={{ borderColor: config.color, boxShadow: `0 0 4px ${config.color}` }}
            />
            <div
              className="absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2"
              style={{ borderColor: config.color, boxShadow: `0 0 4px ${config.color}` }}
            />
          </>
        ) : config.special === 'forms' ? (
          <>
            {/* Document/file tab corner - B&W style */}
            <div
              className="absolute top-0 right-0 w-3 h-3"
              style={{
                borderTop: `2px solid ${config.color}`,
                borderRight: `2px solid ${config.color}`,
                borderBottom: `2px solid ${config.bg}`,
              }}
            />
            <div
              className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2"
              style={{ borderColor: config.color }}
            />
          </>
        ) : config.special === 'store' ? (
          <>
            {/* Store - price tag style with all 4 corners */}
            <div
              className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2"
              style={{ borderColor: config.color }}
            />
            <div
              className="absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2"
              style={{ borderColor: config.color }}
            />
            <div
              className="absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2"
              style={{ borderColor: config.color }}
            />
            <div
              className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2"
              style={{ borderColor: config.color }}
            />
          </>
        ) : config.special === 'labs' ? (
          <>
            {/* Grim/dark - X marks */}
            <div
              className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2"
              style={{ borderColor: config.color, opacity: 0.5 }}
            />
            <div
              className="absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2"
              style={{ borderColor: config.color, opacity: 0.5 }}
            />
            <div
              className="absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2"
              style={{ borderColor: config.color, opacity: 0.5 }}
            />
            <div
              className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2"
              style={{ borderColor: config.color, opacity: 0.5 }}
            />
          </>
        ) : (
          <>
            <div
              className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2"
              style={{ borderColor: config.color }}
            />
            <div
              className="absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2"
              style={{ borderColor: config.color }}
            />
          </>
        )}

        {/* Symbol */}
        <div
          className={cn('absolute inset-0 flex items-center justify-center font-bold', sizes.symbol)}
          style={{
            fontFamily: config.font || "'Crimson Pro', Georgia, serif",
            color: config.color,
            textShadow: (config.special === 'fun' || config.special === 'gaming') ? `0 0 10px ${config.color}` : 'none',
          }}
        >
          {config.symbol}
        </div>

        {/* Name */}
        {showName && (
          <span
            className={cn('absolute bottom-0.5 left-0 right-0 text-center font-mono uppercase tracking-wider', sizes.name)}
            style={{ color: config.color, opacity: 0.8 }}
          >
            {config.name}
          </span>
        )}
      </div>
    </div>
  )
}

// Grid component for displaying all Elements
interface ElementGridProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  animated?: boolean
  className?: string
  onElementClick?: (symbol: ElementSymbol) => void
  exclude?: ElementSymbol[]
}

export function ElementGrid({ size = 'md', animated = true, className, onElementClick, exclude = [] }: ElementGridProps) {
  const allElements: ElementSymbol[] = ['P', 'Fu', 'H', 'Fn', 'Lx', 'D', 'Ep', 'M']
  const visibleElements = allElements.filter((p) => !exclude.includes(p))

  return (
    <div className={cn('flex flex-wrap gap-3 justify-center', className)}>
      {visibleElements.map((symbol) => (
        <ElementIcon
          key={symbol}
          symbol={symbol}
          size={size}
          animated={animated}
          onClick={() => onElementClick?.(symbol)}
        />
      ))}
    </div>
  )
}
