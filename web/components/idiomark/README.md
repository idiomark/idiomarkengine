# Idiomark UI Components

React components for displaying Idiomark data and interactions.

## Components

### VersionHistory

Display and navigate version history for Idiomark files.

```tsx
import { VersionHistory } from '@idiomark/web/components'

<VersionHistory
  fileId="idiomark_user_123"
  commits={commits}
  loading={false}
  onRestore={(commit) => console.log('Restore:', commit)}
  onCompare={(from, to) => console.log('Compare:', from, to)}
/>
```

#### Props

| Prop | Type | Description |
|------|------|-------------|
| `fileId` | `string` | Idiomark file ID |
| `commits` | `Commit[]` | Array of commit objects |
| `loading` | `boolean` | Show loading state |
| `onRestore` | `(commit: Commit) => void` | Restore callback |
| `onCompare` | `(from: Commit \| null, to: Commit) => void` | Compare callback |

#### Commit Type

```typescript
interface Commit {
  sha: string
  shortSha: string
  message: string
  author: {
    name: string
    email: string
  }
  timestamp: string
  branches?: string[]
  tags?: string[]
}
```

#### Views

The component supports three view modes:

- **List View** - Simple list of commits
- **Timeline View** - Vertical timeline with markers
- **Tree View** - Hierarchical branch view

---

### VerifiedBadge

Display identity verification status and trust scores.

```tsx
import { VerifiedBadge } from '@idiomark/web/components'

<VerifiedBadge
  fileId="idiomark_user_123"
  verified={true}
  trustScore={85}
  claims={claims}
  onClick={() => console.log('Badge clicked')}
/>
```

#### Props

| Prop | Type | Description |
|------|------|-------------|
| `fileId` | `string` | Idiomark file ID |
| `verified` | `boolean` | Verified status |
| `trustScore` | `number` | Trust score (0-100) |
| `claims` | `Claim[]` | Array of verified claims |
| `loading` | `boolean` | Show loading state |
| `onClick` | `() => void` | Click callback |

#### Claim Type

```typescript
interface Claim {
  type: string
  issuer: string
  issuedAt: string
  verified: boolean
}
```

#### Trust Levels

| Score | Level | Color |
|-------|-------|-------|
| 90+ | Verified | Green (#10b981) |
| 70-89 | High Trust | Blue (#3b82f6) |
| 50-69 | Medium Trust | Orange (#f59e0b) |
| <50 | Low Trust | Red (#ef4444) |

#### Features

- **Compact Badge** - Shows trust level and score
- **Expanded View** - Shows detailed claims
- **Claim Verification** - Distinguishes verified vs pending
- **Verify CTA** - Button for unverified profiles

---

## Usage Examples

### With API Integration

```tsx
'use client'

import { useState, useEffect } from 'react'
import { VersionHistory, VerifiedBadge } from '@idiomark/web/components'

export function IdiomarkProfile({ fileId }: { fileId: string }) {
  const [commits, setCommits] = useState([])
  const [claims, setClaims] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      fetch(`/api/versions/${fileId}`).then(r => r.json()),
      fetch(`/api/identity/claims/${fileId}`).then(r => r.json())
    ]).then(([versionData, identityData]) => {
      setCommits(versionData.history)
      setClaims(identityData.claims)
      setLoading(false)
    })
  }, [fileId])

  return (
    <div>
      <VerifiedBadge
        fileId={fileId}
        loading={loading}
        claims={claims}
      />

      <VersionHistory
        fileId={fileId}
        commits={commits}
        loading={loading}
        onRestore={async (commit) => {
          await fetch(`/api/versions/${fileId}/rollback`, {
            method: 'POST',
            body: JSON.stringify({ target: commit.sha })
          })
        }}
      />
    </div>
  )
}
```

### With Real-time Updates

```tsx
'use client'

import { VerifiedBadge } from '@idiomark/web/components'
import useSWR from 'swr'

export function LiveVerifiedBadge({ fileId }: { fileId: string }) {
  const { data } = useSWR(
    `/api/identity/trust/${fileId}`,
    (url) => fetch(url).then(r => r.json()),
    { refreshInterval: 5000 }
  )

  return (
    <VerifiedBadge
      fileId={fileId}
      verified={data?.verified}
      trustScore={data?.score}
      claims={data?.claims}
    />
  )
}
```

### Custom Styling

Components use styled-jsx and can be customized:

```tsx
import { VersionHistory } from '@idiomark/web/components'

export function ThemedVersionHistory({ fileId }) {
  return (
    <div className="custom-theme">
      <VersionHistory fileId={fileId} commits={commits} />

      <style jsx global>{`
        .custom-theme .idiomark-version-history {
          background: #1a1a1a;
          color: #fff;
        }
        .custom-theme .commit-item.selected {
          background: #2a2a2a;
        }
      `}</style>
    </div>
  )
}
```

## Component Library

All components follow these principles:

- **Client-Side** - All components use `'use client'` directive
- **TypeScript** - Full type safety with prop interfaces
- **Styled-JSX** - Scoped styles within components
- **Responsive** - Mobile-friendly layouts
- **Accessible** - ARIA labels and keyboard navigation

## Installation

```bash
pnpm add @idiomark/web
```

## Contributing

See [CONTRIBUTING.md](../../CONTRIBUTING.md) for guidelines.
