# Results Page Testing Guide

The Idiomark results visualization page has been created at `app/results/[jobId]/page.tsx`.

## Features

### Header Section
- Success message with entity name
- Download .idiomark file button
- Copy to clipboard button
- Share link button

### Personality Dashboard
- **Voice Profile Card**:
  - Primary tone with confidence percentage
  - Secondary tone (if available)
  - Progress bars for: formality, humor, sarcasm, enthusiasm, directness

- **Emoji Usage Card**:
  - Frequency badge (high/medium/low)
  - Position badge (start/end/mixed)
  - Top emojis displayed as interactive cards
  - Punctuation patterns (exclamation/question frequency)

### Patterns Section
- Sentence length (mean ± stddev)
- Paragraph length (mean ± stddev)
- Ellipsis usage
- All caps usage
- Random caps detection

### Domains Section
- Expertise domains with color-coded confidence bars:
  - Green (> 80%)
  - Yellow (60-80%)
  - Red (< 60%)

### Values Section
- Positive values in green
- Negative values in red
- Confidence indicators

### Metadata Footer
- Profile ID
- Sample size
- Data sources
- Idiomark version

## Testing

### Option 1: Using the Demo Endpoint

1. Create a demo job:
```bash
curl -X POST http://localhost:3000/api/demo
```

2. Visit the results page with the returned job ID:
```
http://localhost:3000/results/{jobId}
```

### Option 2: Manual Job Creation

The page polls `/api/jobs/[jobId]` every 2 seconds until status is 'completed' or 'failed'.

Create a job using the job storage:

```typescript
import { jobStorage } from '@/lib/job-storage'

const job = jobStorage.create({
  platforms: ['github', 'twitter'],
  sampleSize: 1000,
  filename: 'profile.idiomark'
})

// Later, mark as completed with a Idiomark file
jobStorage.update(job.id, {
  status: 'completed',
  result: idiomarkFile
})
```

## Design

- Dark theme with slate-950/900/800 colors
- Cyan accents (#22d3ee) for primary actions
- Gradient backgrounds for visual depth
- Consistent spacing and typography
- Responsive grid layouts

## Components Used

- `Button` - Primary and outline variants
- `Card`, `CardContent`, `CardHeader`, `CardTitle`, `CardDescription` - Section containers
- `Badge` - Status indicators
- `Progress` - Confidence bars
- Lucide React icons

## API Integration

The page expects the following response format from `/api/jobs/[jobId]`:

```typescript
{
  status: 'processing' | 'completed' | 'failed',
  result?: IdiomarkFile,  // When completed
  error?: string,    // When failed
  platforms?: string[],
  sampleSize?: number,
  filename?: string,
  createdAt?: string
}
```
