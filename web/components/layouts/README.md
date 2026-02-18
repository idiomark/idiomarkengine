# ArchivePageLayout Usage Guide

## Quick Start

```tsx
import { ArchivePageLayout, ArchiveSection, StatCard, StatsGrid, CTACard } from '@/components/layouts'
import { Users, Zap } from 'lucide-react'

export default function MyPage() {
  return (
    <ArchivePageLayout
      badge="Feature Name"
      badgeIcon={Zap}
      title="Page Title"
      titleAccent="Highlight"
      subtitle="Your page description here"
    >
      {/* Stats Section */}
      <ArchiveSection>
        <StatsGrid
          stats={[
            { value: '1,234', label: 'Total', highlight: true },
            { value: '56', label: 'Active' },
            { value: '789', label: 'Users' },
            { value: '42', label: 'Items' },
          ]}
        />
      </ArchiveSection>

      {/* Content Section */}
      <ArchiveSection>
        <div className="grid md:grid-cols-2 gap-4">
          {/* Your content cards */}
        </div>
      </ArchiveSection>

      {/* CTA Section */}
      <CTACard
        title="Get Started"
        description="Start using this feature today"
        icon={Zap}
        href="/get-started"
        buttonText="Start Now"
      />
    </ArchivePageLayout>
  )
}
```

## Components

### ArchivePageLayout
Main layout wrapper with grain overlay, archive grid, hero section, and entrance animations.

**Props:**
- `badge` - Badge text (required)
- `badgeIcon` - Lucide icon for badge
- `title` - Main heading (required)
- `titleAccent` - Text to highlight in italic/primary
- `subtitle` - Subheading description
- `children` - Page content
- `maxWidth` - Content width: 'sm' | 'md' | 'lg' | 'xl' | '4xl' | '5xl' | '6xl' | '7xl' | 'full'
- `hideFooter` - Hide footer (default: false)

### ArchiveSection
Bordered content section with consistent padding.

**Props:**
- `children` - Section content
- `bordered` - Show top border (default: true)
- `maxWidth` - Section width
- `className` - Additional classes

### ArchiveCard
Simple card component with border.

**Props:**
- `children` - Card content
- `highlight` - Primary border/background
- `hover` - Enable hover effect (default: true)

### StatCard
Single stat display with value and label.

**Props:**
- `value` - Stat value
- `label` - Stat label
- `icon` - Optional icon
- `highlight` - Highlight style

### StatsGrid
Grid of stat cards.

**Props:**
- `stats` - Array of stat objects
- `columns` - 2, 3, or 4 columns (default: 4)

### SectionHeader
Section header with optional icon and action.

**Props:**
- `title` - Section title
- `subtitle` - Optional subtitle
- `icon` - Lucide icon
- `action` - Action element (button, link, etc.)

### CTACard
Call-to-action card with link.

**Props:**
- `title` - CTA title
- `description` - CTA description
- `icon` - Lucide icon
- `href` - Link URL
- `buttonText` - Button text

## Button Styles
Pre-styled button class names:

```tsx
import { archiveButtonStyles } from '@/components/layouts'

// Primary button
<Link className={archiveButtonStyles.primary}>Action</Link>

// Secondary button
<Link className={archiveButtonStyles.secondary}>Cancel</Link>
```

## Pattern: Standard Page Structure

```tsx
<ArchivePageLayout badge="Feature" title="Title" subtitle="Description">
  {/* Stats - always use StatsGrid for metrics */}
  <ArchiveSection>
    <StatsGrid stats={[...]} />
  </ArchiveSection>

  {/* Filters - optional search/filter bar */}
  <ArchiveSection>
    <div className="flex gap-4">
      <input className="flex-1 max-w-md px-4 py-2.5 bg-muted/20 border border-border/50 font-mono text-sm focus:outline-none focus:border-primary/50" />
      <select className="px-3 py-2 bg-muted/20 border border-border/50 font-mono text-xs" />
    </div>
  </ArchiveSection>

  {/* Main Content - grid or list */}
  <ArchiveSection>
    <div className="grid md:grid-cols-2 gap-4">
      {/* Content cards */}
    </div>
  </ArchiveSection>

  {/* CTA - call to action */}
  <CTACard title="Next Step" description="..." href="/link" buttonText="Go" />
</ArchivePageLayout>
```
