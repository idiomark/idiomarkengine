# Idiomark Cloud - Developer Guide

Technical documentation for extending and maintaining Idiomark Cloud.

## Architecture Overview

### Frontend Stack

| Technology | Purpose |
|------------|---------|
| Next.js 14 | React framework with App Router |
| TypeScript | Type safety |
| Tailwind CSS | Styling (matches main site) |
| Lucide React | Icons |

### File Structure

```
web/app/cloud/
├── layout.tsx          # Shared layout with nav
├── page.tsx            # Dashboard/Signup
├── profile/
│   └── page.tsx        # Profile viewer
├── account/
│   └── page.tsx        # Account management
└── cloud-theme.css     # Minimal CSS overrides
```

### Key Components

#### Layout (`layout.tsx`)

Provides:
- Navigation bar with active state
- Grain overlay texture
- Logout functionality

```tsx
// Navigation items configuration
const navItems = [
  { href: '/cloud', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/cloud/profile', label: 'Profile', icon: User },
  { href: '/cloud/account', label: 'Account', icon: Settings },
]
```

## Adding a New Page

1. Create directory: `web/app/cloud/new-page/`
2. Create `page.tsx`:

```tsx
'use client'

import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'

export default function NewPage() {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const timer = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(timer)
  }, [])

  return (
    <div className="relative">
      <div className="absolute inset-0 archive-grid opacity-30" />

      <div className="relative max-w-6xl mx-auto px-4 md:px-6 lg:px-8 py-16 md:py-24">
        <div className={cn(
          "transition-all duration-700",
          mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
        )}>
          {/* Content here */}
        </div>
      </div>
    </div>
  )
}
```

3. Add to navigation in `layout.tsx`

## Design Patterns

### Section Headers

```tsx
<div className="flex items-center gap-3 mb-6">
  <span className="font-mono text-[11px] tracking-[0.15em] uppercase text-primary/60">
    Section Name
  </span>
  <div className="flex-1 h-px bg-border/50" />
</div>
```

### Cards/Boxes

```tsx
<div className="border border-border/50 bg-card/50 p-6">
  {/* Content */}
</div>
```

### Grid Layouts

```tsx
<div className="grid md:grid-cols-3 gap-px bg-border/50">
  <div className="bg-background p-6">Item 1</div>
  <div className="bg-background p-6">Item 2</div>
  <div className="bg-background p-6">Item 3</div>
</div>
```

### Buttons

```tsx
// Primary action
<button className="inline-flex items-center gap-2 bg-primary text-primary-foreground font-mono text-sm uppercase tracking-wider px-6 py-3 hover:bg-primary/90 transition-colors">
  <Icon className="w-4 h-4" />
  Button Text
</button>

// Secondary/outline
<button className="p-3 border border-border/50 bg-card/50 hover:border-primary/50 transition-colors">
  <Icon className="w-4 h-4 text-muted-foreground" />
</button>
```

## Connecting to API

### Fetching Data

```tsx
useEffect(() => {
  async function fetchData() {
    try {
      const response = await fetch('/api/v1/profiles', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })
      const data = await response.json()
      setProfile(data)
    } catch (error) {
      console.error('Failed to fetch:', error)
    }
  }
  fetchData()
}, [token])
```

### With React Query (recommended)

```tsx
import { useQuery } from '@tanstack/react-query'

function useProfile() {
  return useQuery({
    queryKey: ['profile'],
    queryFn: () => fetch('/api/v1/profiles').then(r => r.json()),
  })
}
```

## State Management

### Local State

```tsx
const [showRawJson, setShowRawJson] = useState(false)
const [deleteConfirmText, setDeleteConfirmText] = useState('')
```

### URL State

For shareable state (like tabs, filters), use URL params:

```tsx
import { useSearchParams } from 'next/navigation'

const searchParams = useSearchParams()
const tab = searchParams.get('tab') || 'overview'
```

## Testing

### Unit Tests

```bash
cd web && pnpm test cloud
```

### E2E Tests

```bash
cd web && pnpm e2e cloud
```

## Performance Considerations

1. **Use `'use client'` sparingly** - Only on pages that need interactivity
2. **Lazy load heavy components**:
   ```tsx
   const HeavyChart = dynamic(() => import('./HeavyChart'), { ssr: false })
   ```
3. **Animate with CSS** - Use Tailwind classes, not JS animations
4. **Image optimization** - Use Next.js `<Image>` component

## Troubleshooting

### Common Issues

| Problem | Solution |
|---------|----------|
| Styles not applying | Check Tailwind is scanning the file |
| Hydration mismatch | Ensure server/client render same initially |
| Active nav not highlighting | Check `usePathname()` is working |

### Debug Mode

Add to any page temporarily:

```tsx
{process.env.NODE_ENV === 'development' && (
  <pre className="font-mono text-xs bg-muted p-4">
    {JSON.stringify(data, null, 2)}
  </pre>
)}
```
