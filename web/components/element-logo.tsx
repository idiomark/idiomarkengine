'use client'

import { cn } from '@/lib/utils'
import { ElementIcon, type ElementSymbol } from './element-icon'

interface ElementLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl'
  variant?: 'full' | 'compact' | 'horizontal'
  showLabels?: boolean
  className?: string
}

// Element arrangement for different variants
const ELEMENTS_FULL: { symbol: ElementSymbol; position: string }[] = [
  { symbol: 'P', position: 'col-span-1 row-span-1' },
  { symbol: 'Fu', position: '' },
  { symbol: 'H', position: '' },
  { symbol: 'Fn', position: '' },
  { symbol: 'Lx', position: '' },
  { symbol: 'D', position: '' },
  { symbol: 'Ep', position: '' },
  { symbol: 'M', position: '' },
]

const ELEMENTS_COMPACT: ElementSymbol[] = ['P', 'Fu', 'H', 'Fn', 'Lx', 'D']

const ELEMENTS_HORIZONTAL: ElementSymbol[] = ['P', 'Fu', 'H', 'Fn', 'Lx', 'D', 'Ep', 'M']

export function ElementLogo({
  size = 'md',
  variant = 'full',
  showLabels = false,
  className,
}: ElementLogoProps) {
  const iconSize = size === 'sm' ? 'xs' : size === 'lg' || size === 'xl' ? 'md' : 'sm'
  const pIconSize = size === 'sm' ? 'sm' : size === 'lg' || size === 'xl' ? 'lg' : 'md'

  if (variant === 'horizontal') {
    return (
      <div className={cn('flex items-center gap-1', className)}>
        <ElementIcon symbol="P" size={pIconSize} showName={false} showNumber={false} />
        <div className="flex items-center gap-0.5">
          {ELEMENTS_HORIZONTAL.slice(1).map((symbol) => (
            <ElementIcon key={symbol} symbol={symbol} size="xs" showName={false} showNumber={false} />
          ))}
        </div>
      </div>
    )
  }

  if (variant === 'compact') {
    return (
      <div className={cn('grid grid-cols-3 gap-1', className)}>
        {ELEMENTS_COMPACT.map((symbol, i) => (
          <ElementIcon
            key={symbol}
            symbol={symbol}
            size={i === 0 ? pIconSize : iconSize}
            showName={false}
            showNumber={false}
          />
        ))}
      </div>
    )
  }

  // Full variant - 2 rows with P prominent
  return (
    <div className={cn('flex flex-col items-center gap-1', className)}>
      {/* Top row - P prominent + 2 elements */}
      <div className="flex items-center gap-1">
        <ElementIcon symbol="P" size={pIconSize} showName={false} showNumber={false} />
        <div className="flex flex-col gap-1">
          <div className="flex gap-1">
            <ElementIcon symbol="Fu" size="xs" showName={false} showNumber={false} />
            <ElementIcon symbol="H" size="xs" showName={false} showNumber={false} />
          </div>
          <div className="flex gap-1">
            <ElementIcon symbol="Fn" size="xs" showName={false} showNumber={false} />
            <ElementIcon symbol="Lx" size="xs" showName={false} showNumber={false} />
          </div>
        </div>
      </div>
      {/* Bottom row - 4 elements */}
      <div className="flex gap-1">
        <ElementIcon symbol="D" size="xs" showName={false} showNumber={false} />
        <ElementIcon symbol="Ep" size="xs" showName={false} showNumber={false} />
        <ElementIcon symbol="M" size="xs" showName={false} showNumber={false} />
      </div>
    </div>
  )
}

// SVG version for static exports
export function ElementLogoSVG({ size = 120 }: { size?: number }) {
  const scale = size / 120
  const elementSize = 28 * scale
  const pSize = 44 * scale
  const gap = 4 * scale

  const elements = [
    { symbol: 'P', color: '#C9A86C', bg: '#0A0C0F', x: 0, y: 0, size: pSize },
    { symbol: 'Fu', color: '#FF00FF', bg: '#12121C', x: pSize + gap, y: 0, size: elementSize },
    { symbol: 'H', color: '#3B82F6', bg: '#0A0E14', x: pSize + gap + elementSize + gap, y: 0, size: elementSize },
    { symbol: 'Fn', color: '#4A9B7F', bg: '#0D1210', x: pSize + gap, y: elementSize + gap, size: elementSize },
    { symbol: 'Lx', color: '#8B6BB5', bg: '#110C14', x: pSize + gap + elementSize + gap, y: elementSize + gap, size: elementSize },
    { symbol: 'D', color: '#5B8DBE', bg: '#0A0E14', x: 0, y: pSize + gap, size: elementSize },
    { symbol: 'Ep', color: '#00FF41', bg: '#0D1117', x: elementSize + gap, y: pSize + gap, size: elementSize },
    { symbol: 'M', color: '#B8BFC6', bg: '#1A1D21', x: (elementSize + gap) * 2, y: pSize + gap, size: elementSize },
  ]

  const totalWidth = pSize + gap + (elementSize + gap) * 2
  const totalHeight = pSize + gap + elementSize

  return (
    <svg
      width={totalWidth}
      height={totalHeight}
      viewBox={`0 0 ${totalWidth} ${totalHeight}`}
      xmlns="http://www.w3.org/2000/svg"
    >
      {elements.map((el, i) => (
        <g key={el.symbol}>
          {/* Background */}
          <rect
            x={el.x}
            y={el.y}
            width={el.size}
            height={el.size}
            fill={el.bg}
            stroke={el.color}
            strokeWidth={2}
          />
          {/* Corner marks */}
          <path
            d={`M${el.x + 8} ${el.y} L${el.x} ${el.y} L${el.x} ${el.y + 8}`}
            fill="none"
            stroke={el.color}
            strokeWidth={2}
          />
          <path
            d={`M${el.x + el.size - 8} ${el.y} L${el.x + el.size} ${el.y} L${el.x + el.size} ${el.y + 8}`}
            fill="none"
            stroke={el.color}
            strokeWidth={2}
          />
          {/* Symbol */}
          <text
            x={el.x + el.size / 2}
            y={el.y + el.size * 0.65}
            textAnchor="middle"
            fontFamily="'Crimson Pro', Georgia, serif"
            fontSize={el.size * 0.5}
            fontWeight="bold"
            fill={el.color}
          >
            {el.symbol}
          </text>
        </g>
      ))}
    </svg>
  )
}
