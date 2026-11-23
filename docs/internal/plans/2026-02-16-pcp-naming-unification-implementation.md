# PCP Naming Unification Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Rename PEP* code to ELEMENT* and archive the peps-site, unifying naming across the codebase.

**Architecture:** Rename component files and exports, update imports in consuming files, archive peps-site directory, create docs/proposals for internal governance.

**Tech Stack:** Next.js, TypeScript, React

---

## Task 1: Rename pep-icon.tsx to element-icon.tsx

**Files:**
- Rename: `web/components/pep-icon.tsx` → `web/components/element-icon.tsx`

**Step 1: Create the new file with renamed exports**

Create `web/components/element-icon.tsx`:

```tsx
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
    name: 'PCPD',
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
    name: 'PCPG',
    number: 8,
    color: '#8B5CF6',
    bg: '#0F0A14',
    font: 'Orbitron, sans-serif',
    special: 'gaming',
    ready: true,
  },
  V: {
    symbol: 'V',
    name: 'PCPV',
    number: 9,
    color: '#FF8C00',
    bg: '#0F0A05',
    special: 'voting',
    ready: false,
  },
  Ff: {
    symbol: 'Ff',
    name: 'PCPF',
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

// Grid component for displaying all elements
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
```

**Step 2: Delete the old file**

Run: `rm web/components/pep-icon.tsx`

**Step 3: Commit**

```bash
git add web/components/element-icon.tsx
git add -u web/components/pep-icon.tsx
git commit -m "refactor(web): rename pep-icon to element-icon

- PEPSymbol → ElementSymbol
- PEPConfig → ElementConfig
- PEP_CONFIGS → ELEMENT_CONFIGS
- PEPIcon → ElementIcon
- PEPGrid → ElementGrid
- Update Ep element name from 'PEPs' to 'Elements'"
```

---

## Task 2: Rename pep-logo.tsx to element-logo.tsx

**Files:**
- Rename: `web/components/pep-logo.tsx` → `web/components/element-logo.tsx`

**Step 1: Create the new file with renamed imports and exports**

Create `web/components/element-logo.tsx`:

```tsx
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
```

**Step 2: Delete the old file**

Run: `rm web/components/pep-logo.tsx`

**Step 3: Commit**

```bash
git add web/components/element-logo.tsx
git add -u web/components/pep-logo.tsx
git commit -m "refactor(web): rename pep-logo to element-logo

- PEPLogo → ElementLogo
- PEPLogoSVG → ElementLogoSVG
- PEPLogoProps → ElementLogoProps
- Update imports to use element-icon"
```

---

## Task 3: Update elements page imports

**Files:**
- Modify: `web/app/elements/page.tsx`

**Step 1: Update imports**

Change line 7 from:
```tsx
import { PEPIcon, type PEPSymbol, PEP_CONFIGS } from '@/components/pep-icon'
```

To:
```tsx
import { ElementIcon, type ElementSymbol, ELEMENT_CONFIGS } from '@/components/element-icon'
```

**Step 2: Update all references in the file**

Replace all occurrences:
- `PEPSymbol` → `ElementSymbol`
- `PEPIcon` → `ElementIcon`
- `PEP_CONFIGS` → `ELEMENT_CONFIGS`

**Step 3: Verify the build works**

Run: `cd web && pnpm build`
Expected: Build succeeds

**Step 4: Commit**

```bash
git add web/app/elements/page.tsx
git commit -m "refactor(web): update elements page to use element-icon"
```

---

## Task 4: Archive peps-site directory

**Files:**
- Archive: `peps-site/` → move to `archive/peps-site/`

**Step 1: Create archive directory and move**

```bash
mkdir -p archive
git mv peps-site archive/peps-site
```

**Step 2: Commit**

```bash
git add archive/peps-site
git add -u peps-site
git commit -m "archive: move peps-site to archive

PEPs as a public-facing concept are retired. The peps-site
is archived pending removal. Internal proposals will use
docs/proposals/ with simple markdown files."
```

---

## Task 5: Create docs/proposals directory

**Files:**
- Create: `docs/proposals/README.md`
- Create: `docs/proposals/001-pcpd-extension.md`

**Step 1: Create the proposals directory with README**

Create `docs/proposals/README.md`:

```markdown
# PCP Proposals

Internal planning documents for PCP extensions and features.

## Purpose

This directory contains proposal documents for new extensions, features, and changes to the PCP Protocol. These are internal planning documents, not a public governance process.

## Naming Convention

- `NNN-brief-description.md` - Sequential numbering, descriptive name
- Examples: `001-pcpd-extension.md`, `002-pcpg-gaming.md`

## Proposal Template

```markdown
# Title

**Number:** NNN
**Status:** Draft | In Progress | Complete | Withdrawn
**Created:** YYYY-MM-DD

## Summary

Brief description of what this proposal covers.

## Motivation

Why is this needed?

## Design

The technical approach.

## Implementation Notes

Any relevant implementation details.

## Status Updates

- YYYY-MM-DD: Initial draft
```

## When to Create a Proposal

- New extension to the protocol
- Breaking changes to existing functionality
- Major new features
- Architectural decisions

## From Proposal to Implementation

1. Create proposal document
2. Iterate on design
3. Implement in relevant package
4. Update documentation
5. Mark proposal as Complete
```

**Step 2: Create initial proposal from existing PEP**

Create `docs/proposals/001-pcpd-extension.md`:

```markdown
# PCPD Extension

**Number:** 001
**Status:** Complete
**Created:** 2025-01-15

## Summary

Developer behavioral analysis extension for capturing coding style, workflow patterns, and tool preferences.

## Motivation

Developers have distinctive patterns in how they write code, structure projects, and use tools. Capturing these patterns enables AI assistants to better understand and assist with development tasks.

## Design

The PCPD extension adds a `development` field to the PCP extensions object:

```json
{
  "extensions": {
    "pcpd": {
      "version": "1.0.0",
      "development": {
        "coding_style": { ... },
        "workflow_patterns": { ... },
        "tool_preferences": { ... }
      }
    }
  }
}
```

## Implementation Notes

- Package: `@idiomark/pcpd`
- Extraction: GitHub commit history, PR patterns
- Validation: JSON schema in `packages/core/schemas/`

## Status Updates

- 2025-01-15: Initial implementation complete
- 2025-02-15: V2 binary format support added
```

**Step 3: Commit**

```bash
git add docs/proposals/
git commit -m "docs: add proposals directory for internal planning

Replaces public PEPs process with internal proposals.
Simple markdown files for solo development governance."
```

---

## Task 6: Update brand/README.md PEP reference

**Files:**
- Modify: `brand/README.md`

**Step 1: Check for PEP references and update**

Read the file and update any PEP references to use "Elements" or "extensions" as appropriate.

**Step 2: Commit**

```bash
git add brand/README.md
git commit -m "docs: update brand README to remove PEP references"
```

---

## Task 7: Verify build and run tests

**Step 1: Run web build**

```bash
cd web && pnpm build
```

Expected: Build succeeds with no errors

**Step 2: Run tests if available**

```bash
pnpm test
```

Expected: All tests pass

**Step 3: Final commit (if any fixes needed)**

```bash
git add -A
git commit -m "fix: resolve any remaining build issues"
```

---

## Summary

| Task | Description | Files Changed |
|------|-------------|---------------|
| 1 | Rename pep-icon.tsx → element-icon.tsx | 1 renamed, content updated |
| 2 | Rename pep-logo.tsx → element-logo.tsx | 1 renamed, content updated |
| 3 | Update elements page imports | 1 modified |
| 4 | Archive peps-site | 1 directory moved |
| 5 | Create docs/proposals | 2 new files |
| 6 | Update brand README | 1 modified |
| 7 | Verify build | - |

**Total estimated time:** 30-45 minutes
