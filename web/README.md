# Idiomark Web Dashboard

A modern, developer-first web dashboard for the Personality Characterization Protocol (Idiomark). Extract personality profiles from Twitter, GitHub, and Reddit, then visualize and validate the results.

## Features

### Landing Page (`/`)
- Beautiful hero section explaining the Idiomark protocol
- "Try Demo" functionality for instant preview
- Platform selection cards (Twitter, GitHub, Reddit)
- Real-time extraction with progress tracking
- Feature highlights and example output preview

### Extract Page (`/extract`)
A multi-step wizard for personality extraction:
1. **Platform Selection** - Choose which platforms to analyze
2. **Handle Input** - Enter usernames for each platform
3. **Configuration** - Set sample size, date range, and output filename
4. **Processing** - Real-time progress updates during extraction

### Results Page (`/results/[id]`)
Comprehensive personality profile visualization:
- **Voice Profile** - Radar chart and progress bars for tone metrics
- **Emoji Usage** - Top emojis and punctuation patterns
- **Writing Patterns** - Sentence length, paragraph analysis
- **Expertise Domains** - Bar chart with confidence levels
- **Values & Beliefs** - Word cloud with sentiment coloring
- **Metadata** - Sample size, sources, version info

### Validate Page (`/validate`)
Drag-and-drop .idiomark file validation:
- Schema validation against Idiomark v1.0.0
- Error and warning reporting
- File preview with quick stats
- Download example valid Idiomark file

## Tech Stack

- **Framework**: Next.js 16 with App Router
- **Styling**: Tailwind CSS 4
- **Components**: shadcn/ui (Radix UI primitives)
- **Icons**: Lucide React
- **Charts**: Custom Canvas-based visualizations
- **Type Safety**: TypeScript throughout

## Getting Started

```bash
# Install dependencies
pnpm install

# Run development server
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start
```

## Project Structure

```
web/
├── app/
│   ├── page.tsx              # Landing page with extraction
│   ├── extract/
│   │   └── page.tsx          # Multi-step extraction wizard
│   ├── results/
│   │   └── [jobId]/
│   │       └── page.tsx      # Results visualization
│   ├── validate/
│   │   └── page.tsx          # File validator
│   ├── api/
│   │   ├── extract/          # Extraction endpoint
│   │   ├── jobs/             # Job status polling
│   │   ├── oauth/            # OAuth flows
│   │   └── demo/             # Demo endpoint
│   ├── layout.tsx            # Root layout
│   └── globals.css           # Global styles
├── components/
│   ├── ui/                   # shadcn/ui components
│   ├── idiomark/                  # Idiomark-specific components
│   │   ├── voice-radar-chart.tsx
│   │   ├── domain-bar-chart.tsx
│   │   ├── values-word-cloud.tsx
│   │   ├── knowledge-graph.tsx
│   │   ├── idiomark-preview.tsx
│   │   └── idiomark-card.tsx
│   └── navigation.tsx        # Site navigation
└── lib/
    ├── api.ts                # API client
    ├── idiomark.ts                # Idiomark types and utilities
    ├── utils.ts              # Utility functions
    ├── job-storage.ts        # In-memory job storage
    └── oauth-config.ts       # OAuth configuration
```

## Component Architecture

### Page Components
- **Landing Page** (`app/page.tsx`) - Hero, platform selection, features
- **Extract Page** (`app/extract/page.tsx`) - Multi-step wizard
- **Results Page** (`app/results/[jobId]/page.tsx`) - Profile visualization
- **Validate Page** (`app/validate/page.tsx`) - File validator

### Reusable Components
- **Navigation** - Site-wide navigation component
- **IdiomarkCard** - Compact personality profile summary
- **VoiceRadarChart** - Radar chart for voice metrics
- **DomainBarChart** - Horizontal bar chart for expertise
- **ValuesWordCloud** - Tag cloud for values and beliefs
- **KnowledgeGraph** - Network graph for knowledge visualization
- **IdiomarkPreview** - JSON tree view of Idiomark file

### UI Components (shadcn/ui)
- Button, Input, Card, Badge, Progress, Label

## API Integration

The dashboard connects to the Idiomark backend via REST API:

### Extraction Flow
1. User submits extraction request via `/extract`
2. Frontend calls `POST /api/extract`
3. Backend returns a `jobId`
4. Frontend polls `GET /api/jobs/[jobId]`
5. When status is `completed`, redirect to `/results/[jobId]`

### Mock Implementation
Currently, the API includes mock responses for development. Real implementation requires:

1. **Backend Integration**
   ```typescript
   // lib/api.ts
   export async function extractPersonality(data: ExtractionInput) {
     // TODO: Call actual Idiomark API
     return mockResponse
   }
   ```

2. **OAuth Setup**
   - Configure Twitter OAuth 2.0 with PKCE
   - Configure GitHub OAuth
   - Set environment variables (see `.env.local.example`)

3. **Job Storage**
   - Currently in-memory (`lib/job-storage.ts`)
   - Production should use Redis, PostgreSQL, or similar

## Environment Variables

```env
# Twitter OAuth
TWITTER_CLIENT_ID=your_client_id
TWITTER_CLIENT_SECRET=your_client_secret
TWITTER_CALLBACK_URL=http://localhost:3000/api/oauth/twitter/callback

# GitHub OAuth
GITHUB_CLIENT_ID=your_client_id
GITHUB_CLIENT_SECRET=your_client_secret
GITHUB_CALLBACK_URL=http://localhost:3000/api/oauth/github/callback

# Reddit OAuth (if implementing)
REDDIT_CLIENT_ID=your_client_id
REDDIT_CLIENT_SECRET=your_client_secret
REDDIT_CALLBACK_URL=http://localhost:3000/api/oauth/reddit/callback
```

## Design Philosophy

> **Brand note (resolved 2026-11-26):** the idiomark.org site theme is canonical (Jordan ruling) — Paper #F3EEE4 / Ink #1C1B19 / Seal #B8402A, EB Garamond + IBM Plex Mono. The theme CSS layer has been recolored to these tokens. Hardcoded colors inside individual page components may still need a follow-up sweep.

### Editorial, Light-First Aesthetic
- Paper/ink light theme (canonical idiomark.org look)
- Clean, minimal interface
- Serif display (EB Garamond) + mono code/labels (IBM Plex Mono)
- Keyboard navigation support
- ARIA labels for accessibility

### Color Palette
- **Background**: Paper (#F3EEE4) / Paper-deep (#EBE4D6)
- **Text**: Ink (#1C1B19) with 60/30/12% alpha tiers
- **Accent**: Seal (#B8402A) — the only accent color; Seal-deep (#96321F) for pressed/hover
- **Borders**: ink-12; emphasis via weight, not color

### Responsive Design
- Mobile-first approach
- Breakpoints: sm (640px), md (768px), lg (1024px), xl (1280px)
- Touch-friendly tap targets (min 44px)

## Future Enhancements

### Phase 2 Features
- [ ] User authentication and profiles
- [ ] Saved Idiomark files library
- [ ] Compare multiple profiles
- [ ] Export to different formats (PDF, HTML)
- [ ] Shareable public profile URLs
- [ ] Historical tracking of personality changes

### Technical Improvements
- [ ] Replace in-memory job storage with Redis
- [ ] Add rate limiting to API endpoints
- [ ] Implement OAuth callback handlers
- [ ] Add comprehensive error boundaries
- [ ] Set up analytics and monitoring
- [ ] Add E2E tests with Playwright

## Contributing

When adding new features:

1. **Pages** - Add to `app/` directory following App Router conventions
2. **Components** - Add to `components/` with proper TypeScript types
3. **Styles** - Use Tailwind utility classes, avoid custom CSS
4. **Types** - Add Idiomark-related types to `lib/idiomark.ts`
5. **API** - Add API client methods to `lib/api.ts`

## License

BUSL-1.1 — see the root [LICENSE](../LICENSE)
