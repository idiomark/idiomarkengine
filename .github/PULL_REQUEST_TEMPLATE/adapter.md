---
title: 'feat: add {PLATFORM_NAME} adapter'
description: 'Implements PlatformAdapter for {PLATFORM_NAME}'
labels: ['adapter', 'enhancement']
---

## Adapter Summary

**Platform**: {PLATFORM_NAME}
**Adapter Name**: `@idiomark/adapter-{platform}`
**Issue**: #{issue_number}
**Authentication**: {OAuth 2.0 / API Key / Bearer Token / None}
**Data Types**: {posts, comments, reactions, etc.}

## Changes

### What This PR Adds

- [x] New adapter package at `packages/adapters/{platform}/`
- [x] Implements `PlatformAdapter` interface from `@idiomark/core`
- [x] TypeScript types for all API responses
- [x] Rate limiting ({requests per window})
- [x] Comprehensive error handling
- [x] Test coverage ({percentage}%)
- [x] Complete README with examples
- [x] No hardcoded credentials

### Supported Features

| Feature | Status | Notes |
|---------|--------|-------|
| Posts | {✅/❌} | {details} |
| Comments | {✅/❌} | {details} |
| Reactions | {✅/❌} | {details} |
| User Profiles | {✅/❌} | {details} |
| Search | {✅/❌} | {details} |
| Pagination | {✅/❌} | {details} |

## API Documentation

- **Platform**: {URL to platform website}
- **API Docs**: {URL to API documentation}
- **Auth Guide**: {URL to authentication guide}

## Rate Limits

{Document the platform's rate limits}

- {limit description}
- {handling approach}

## Example Usage

```typescript
import { {Platform}Adapter } from '@idiomark/adapter-{platform}'

const adapter = new {Platform}Adapter({
  {credential1}: process.env.{PLATFORM}_{CREDENTIAL_1},
  {credential2}: process.env.{PLATFORM}_{CREDENTIAL_2},
  // ... other credentials
})

// Authenticate
const isValid = await adapter.authenticate()

// Fetch data
const posts = await adapter.fetchData({
  limit: 100,
  startDate: new Date('2026-01-01'),
  endDate: new Date('2026-01-31')
})

// Normalize
const normalized = posts.map(post => adapter.normalize(post))
```

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `{PLATFORM}_TOKEN` | Yes | OAuth access token |
| `{PLATFORM}_USER_ID` | Yes | User ID for fetching data |
| `{PLATFORM}_API_KEY` | No | API key (if applicable) |

## Test Coverage

```
{platform}/src/index.ts          100% (50/50)
{platform}/src/types.ts           100% (30/30)
{platform}/src/api.ts             100% (40/40)
{platform}/src/auth.ts            100% (20/20)
{platform}/src/normalizer.ts      100% (25/25)
----------------------------------------
{TOTAL}                            {percentage}% (165/165)
```

## Testing

```bash
# Run tests
pnpm test --filter @idiomark/adapter-{platform}

# Run tests with coverage
pnpm test:coverage --filter @idiomark/adapter-{platform}

# Validate adapter
pnpm adapter validate {platform}
```

## Validation Results

```
✅ Implements PlatformAdapter interface
✅ TypeScript types are complete
✅ Rate limiting is configured
✅ Error handling is comprehensive
✅ Test coverage: {percentage}% (>80% required)
✅ README is complete
✅ No hardcoded credentials
✅ Build succeeds
```

## Breaking Changes

None. This is a new adapter.

## Migration Guide

N/A. This is a new adapter.

## Checklist

- [x] Code follows the style guidelines
- [x] Comments added for complex logic
- [x] All tests passing (`pnpm test`)
- [x] Test coverage >80% (`pnpm test:coverage`)
- [x] No TypeScript errors (`pnpm typecheck`)
- [x] No ESLint warnings (`pnpm lint`)
- [x] Build succeeds (`pnpm build`)
- [x] README with examples included
- [x] No hardcoded credentials
- [x] Linked to original issue
- [x] Follows contribution guidelines

## Additional Notes

{Any additional notes about the implementation, known limitations, or future work}

## Bounty Claim

{If this adapter has a bounty, include:}

This PR claims the bounty for {PLATFORM_NAME} adapter (P{0/1/2} priority, ${amount}).

- GitHub: @{your_username}
- Email: {your_email@address.com}
- Payment Method: {PayPal / Stripe / Other}

---

### Reviewer Notes

Key areas to review:
1. Interface implementation compliance
2. Rate limiting strategy
3. Error handling completeness
4. Test coverage quality
5. Security (credential handling)
6. Documentation completeness
