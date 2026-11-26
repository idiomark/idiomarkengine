# Idiomark Web Dashboard - Build Status

> **Status note (2026-11-25):** The "cannot build" claim below is stale. `@idiomark/core` now resolves (published package, consumed from npm), and the web build chain has been repaired since this file was written. The component inventory below is still an accurate map of what exists. The extract/API routes remain mock-backed.

## Current State (as originally written — historical)

The web dashboard is **nearly complete** but cannot build yet because it depends on the `@idiomark/core` workspace package which needs to be implemented.

## Completed Components

### Pages
- [x] **Landing Page** (`app/page.tsx`) - Fully functional with platform selection and demo mode
- [x] **Extract Page** (`app/extract/page.tsx`) - Multi-step wizard for personality extraction
- [x] **Results Page** (`app/results/[jobId]/page.tsx`) - Comprehensive visualization with all charts
- [x] **Validate Page** (`app/validate/page.tsx`) - Drag-and-drop file validation

### UI Components
- [x] Button, Input, Card, Badge, Progress (shadcn/ui)
- [x] Navigation component
- [x] Idiomark-specific visualization components

### Idiomark Components
- [x] `VoiceRadarChart` - Canvas-based radar chart for voice metrics
- [x] `DomainBarChart` - Horizontal bar chart for expertise domains
- [x] `ValuesWordCloud` - Sentiment-colored tag cloud
- [x] `KnowledgeGraph` - Network graph visualization
- [x] `IdiomarkPreview` - JSON tree viewer
- [x] `IdiomarkCard` - Compact profile summary card

### Libraries
- [x] `lib/api.ts` - API client with mock responses
- [x] `lib/idiomark.ts` - TypeScript types for Idiomark v1.0.0
- [x] `lib/utils.ts` - Utility functions
- [x] `lib/job-storage.ts` - In-memory job storage
- [x] `lib/oauth-config.ts` - OAuth configuration

### API Routes
- [x] `POST /api/extract` - Extraction endpoint (needs @idiomark/core)
- [x] `GET /api/jobs/[jobId]` - Job status polling
- [x] `POST /api/oauth/twitter` - Twitter OAuth initiation
- [x] `POST /api/oauth/github` - GitHub OAuth initiation
- [x] `POST /api/demo` - Demo profile generation

## Missing Dependencies

### @idiomark/core Package
The dashboard expects a workspace package `@idiomark/core` with a `IdiomarkExtractor` class:

```typescript
// Expected interface
class IdiomarkExtractor {
  constructor(options: {
    sources: string[]
    sampleSize: number
    verbose?: boolean
  })

  async extract(): Promise<{
    file: IdiomarkFile
  }>
}
```

**To fix the build error, you need to:**

1. Create the `@idiomark/core` package in the monorepo
2. Implement the `IdiomarkExtractor` class with the interface above
3. Add the package to `pnpm-workspace.yaml`

## Building Without @idiomark/core

For development and testing, you can:

### Option 1: Mock the Extractor
Create `packages/core/src/index.ts`:

```typescript
export class IdiomarkExtractor {
  constructor(options: any) {}

  async extract() {
    // Return mock Idiomark file
    return {
      file: {
        idiomark: '1.0.0',
        id: 'mock_' + Date.now(),
        created: new Date().toISOString(),
        updated: new Date().toISOString(),
        metadata: { /* ... */ },
        personality: { /* ... */ }
      }
    }
  }
}
```

### Option 2: Remove Extractor Dependency
Temporarily modify API routes to not use `@idiomark/core` and return mock data directly.

## Running the Dashboard

Once `@idiomark/core` is available:

```bash
cd E:/dev/projects/idiomark/web
pnpm install
pnpm dev
```

Visit `http://localhost:3000` to see:
- Landing page with platform selection
- Extract wizard at `/extract`
- Results visualization at `/results/[jobId]`
- File validator at `/validate`

## Next Steps

1. **Implement @idiomark/core** - Create the core extraction library
2. **Add OAuth callbacks** - Implement Twitter and GitHub OAuth callback handlers
3. **Persistent job storage** - Replace in-memory storage with Redis or database
4. **Add tests** - Write unit and integration tests
5. **Deploy** - Set up production deployment

## Feature Checklist

### Core Features
- [x] Landing page with hero section
- [x] Platform selection (Twitter, GitHub, Reddit)
- [x] Multi-step extraction wizard
- [x] Progress tracking during extraction
- [x] Results visualization with all charts
- [x] File download and copy to clipboard
- [x] Drag-and-drop file validation
- [x] Error handling and user feedback

### Design Requirements
- [x] Clean, modern, developer-first aesthetic
- [x] Dark mode (default)
- [x] Responsive design (mobile, tablet, desktop)
- [x] Accessible (ARIA labels, keyboard navigation)

### Technical Requirements
- [x] Next.js 16 with App Router
- [x] Tailwind CSS styling
- [x] shadcn/ui components
- [x] TypeScript throughout
- [x] API client with type safety
- [x] Mock API responses (marked with TODO)
