---
title: Fitbit
sidebar_label: Fitbit
---

# @idiomark/adapter-fitbit

Fitbit adapter for PCP (Personality Compute Protocol) extraction.

## Features

- **User Profile**: Basic user information and demographics
- **Activity Summaries**: Daily step counts, calories, floors, active minutes
- **Activity Logs**: Detailed workout logs with GPS, heart rate zones
- **Sleep Data**: Sleep efficiency, stages (REM, deep, light), sleep consistency
- **Heart Rate**: Resting heart rate, heart rate zones, daily trends
- **Weight**: Body weight, BMI, body fat percentage tracking
- **Badges**: Achievement badges and goals completed
- **Friends**: Social connections and activity comparison

## Data Types

| Data Type | Description | Personality Insights |
|-----------|-------------|---------------------|
| Activity Summary | Daily steps, calories, distance | Goal orientation, consistency |
| Activity Logs | Individual workouts | Exercise discipline, sport preferences |
| Sleep | Sleep stages, efficiency | Sleep patterns, self-care |
| Heart Rate | Resting HR, zones | Physical health awareness |
| Weight | Weight, BMI trends | Health consciousness |
| Badges | Achievements earned | Goal completion, competitive nature |

## Authentication

This adapter uses OAuth2 authentication with Fitbit Web API.

```typescript
import { FitbitAdapter } from '@idiomark/adapter-fitbit'

const adapter = new FitbitAdapter({
  accessToken: 'your-access-token'
})
```

### Getting Access Tokens

1. Create a Fitbit app at https://dev.fitbit.com/apps
2. Complete the OAuth2 flow to get an access token
3. Tokens typically expire after 8 hours (implement refresh logic)

## Usage

```typescript
// Authenticate and fetch data
await adapter.authenticate()

// Fetch activity logs
const activities = await adapter.fetchActivityLogs({
  limit: 100,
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

Fitbit enforces rate limits:
- **Request limit**: 150 requests per hour

This adapter implements rate limiting and will wait when limits are approached.

## Personality Analysis

The Fitbit adapter provides insights into:

- **Health Consciousness**: Step goals, weight tracking, sleep optimization
- **Goal Orientation**: Consistency in meeting daily targets, badge achievements
- **Discipline**: Workout regularity, activity patterns over time
- **Self-Monitoring**: Detailed logging, comprehensive tracking
- **Social Motivation**: Friend activity, challenges, leaderboard engagement
- **Sleep Awareness**: Sleep tracking, bedtimes, wake times
- **Achievement Focus**: Badge collection, goal milestones

## API Coverage

| Endpoint | Access | Data Type |
|----------|--------|-----------|
| `/user/-/profile.json` | Profile | User profile data |
| `/user/-/activities/date/{date}/1d.json` | Activity | Daily summary |
| `/user/-/activities/list.json` | Workouts | Activity logs |
| `/user/-/sleep/list.json` | Sleep | Sleep logs |
| `/user/-/activities/heart/date/{date}/1d.json` | Heart Rate | Daily HR data |
| `/user/-/body/log/weight/list.json` | Weight | Weight logs |
| `/user/-/badges.json` | Badges | User achievements |
| `/user/-/friends.json` | Social | Friends list |

## Limitations

- Only accesses data for the authenticated user
- Requires active Fitbit device and account
- Historical data depends on device ownership duration
- Some features may require Fitbit Premium subscription
- Intraday data (minute-level) may have additional rate limits

## License

MIT

## Links

- [Fitbit API Documentation](https://dev.fitbit.com/build/reference/web-api/)
- [PCP Protocol Documentation](https://docs.pcp-protocol.dev)
