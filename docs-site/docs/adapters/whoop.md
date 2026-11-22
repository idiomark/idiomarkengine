---
title: Whoop
sidebar_label: Whoop
---

# @idiomark/adapter-whoop

Whoop adapter for PCP (Personality Compute Protocol) extraction.

## Features

- **User Profile**: Basic user information and demographics
- **Daily Cycles**: Strain, recovery, and sleep scores for each day
- **Sleep Data**: Detailed sleep stages (REM, deep, light), respiratory rate, sleep cycles
- **Workouts**: Exercise sessions with strain scores, heart rate zones, and energy expenditure
- **Journal Entries**: User logs for fatigue, stress, pain, and behaviors
- **Body Metrics**: Weight, body fat percentage, lean mass, BMI tracking

## Data Types

| Data Type | Description | Personality Insights |
|-----------|-------------|---------------------|
| Cycles | Daily strain/recovery scores | Stress management, recovery patterns |
| Sleep | Sleep stages, efficiency, HRV | Sleep discipline, self-awareness |
| Workouts | Activity strain, heart rate, energy | Goal orientation, fitness discipline |
| Journal | Self-reported fatigue, stress, pain | Self-reflection, emotional awareness |
| Body | Weight, body composition trends | Health consciousness, body image |

## Authentication

This adapter uses OAuth2 authentication with Whoop API.

```typescript
import { WhoopAdapter } from '@idiomark/adapter-whoop'

const adapter = new WhoopAdapter({
  accessToken: 'your-access-token'
})
```

### Getting Access Tokens

1. Register your application at Whoop Developer Portal
2. Complete the OAuth2 flow to get an access token
3. Token includes user_id for API requests

## Usage

```typescript
// Authenticate and fetch data
await adapter.authenticate()

// Fetch cycles (daily strain/recovery)
const cycles = await adapter.fetchCycles({
  limit: 90,
  startDate: new Date('2024-01-01'),
  endDate: new Date('2024-12-31')
})

// Extract personality-relevant content
const content = await adapter.fetchData({
  limit: 100,
  includeReplies: true
})

// Get raw text for analysis
const { rawContent, metadata } = await adapter.extractRawText()
```

## Rate Limits

Whoop enforces rate limits:
- **Request limit**: Approximately 1,000 requests per 15 minutes

This adapter implements rate limiting and will wait when limits are approached.

## Personality Analysis

The Whoop adapter provides insights into:

- **Recovery Discipline**: Consistent recovery scores, listening to body
- **Stress Management**: How user responds to high strain periods
- **Goal Orientation**: Workout consistency, strain targets
- **Self-Awareness**: Journal usage, accurate fatigue/stress reporting
- **Health Consciousness**: Sleep optimization, body tracking
- **Performance Focus**: Strain management, training load balance
- **Emotional Regulation**: Stress and pain tracking patterns

## API Coverage

| Endpoint | Access | Data Type |
|----------|--------|-----------|
| `/users/profile/basic` | Profile | User profile data |
| `/cycles/users/{id}/cycles` | Cycles | Daily strain/recovery/sleep |
| `/activities/sleep/users/{id}/sleeps` | Sleep | Detailed sleep data |
| `/activities/workouts/users/{id}/workouts` | Workouts | Exercise sessions |
| `/metrics/body/users/{id}/body` | Body | Body composition |
| `/journal-service/journal/users/{id}/journalEntries` | Journal | User journal entries |

## Limitations

- Only accesses data for the authenticated user
- Requires active Whoop membership
- Historical data availability depends on account age
- Some metrics may not be available for all users (e.g., body composition)

## License

MIT

## Links

- [Whoop API Documentation](https://developer.whoop.com/)
- [PCP Protocol Documentation](https://docs.pcp-protocol.dev)
