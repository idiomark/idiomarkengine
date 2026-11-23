# PCP Protocol - Testing Guide

## Overview

This document describes the testing setup for the PCP Protocol backend infrastructure packages.

## Test Framework

We use **Vitest** as the test framework for all packages:
- Fast unit test execution
- Native ESM support
- TypeScript out of the box
- Compatible with Jest API

## Running Tests

### Run All Tests
```bash
pnpm test
```

### Run Tests for Specific Package
```bash
# Storage package
pnpm --filter @idiomark/storage test

# Sync package
pnpm --filter @idiomark/sync test
```

### Run Tests with UI
```bash
pnpm test:ui
```

### Run Coverage Report
```bash
pnpm test:coverage
```

## Test Structure

```
packages/
├── storage/
│   ├── src/
│   │   ├── __tests__/
│   │   │   └── storage.test.ts
│   └── vitest.config.ts
├── sync/
│   ├── src/
│   │   ├── __tests__/
│   │   │   └── sync.test.ts
│   └── vitest.config.ts
```

## Coverage Goals

| Metric | Target |
|--------|--------|
| Statements | 80% |
| Branches | 80% |
| Functions | 80% |
| Lines | 80% |

## Writing Tests

### Test File Naming
- Use `.test.ts` suffix for test files
- Place tests in `src/__tests__/` directory

### Test Structure

```typescript
import { describe, it, expect, beforeEach, afterEach } from 'vitest'

describe('FeatureName', () => {
  beforeEach(() => {
    // Setup before each test
  })

  afterEach(() => {
    // Cleanup after each test
  })

  describe('specific behavior', () => {
    it('should do something', () => {
      // Arrange
      const input = 'test'

      // Act
      const result = functionUnderTest(input)

      // Assert
      expect(result).toBe('expected')
    })
  })
})
```

### Best Practices

1. **Arrange-Act-Assert**: Structure tests clearly with setup, execution, and verification phases

2. **Descriptive Names**: Use `should` or `should not` in test names to describe expected behavior

3. **Isolation**: Each test should be independent and not affect others

4. **Mock External Dependencies**: Use mocks for external services (S3, WebSocket, etc.)

5. **Test Edge Cases**: Include tests for error conditions, empty inputs, and boundary values

## Test Categories

### Unit Tests
- Test individual functions and classes
- Mock all external dependencies
- Fast execution (< 1ms per test typical)

### Integration Tests
- Test interaction between components
- Use real implementations for internal dependencies
- Mock only external services

### E2E Tests
- Test complete workflows
- Use real implementations
- Slower execution, fewer tests

## Mocking

### Vitest Mocking

```typescript
import { vi } from 'vitest'

// Mock a function
const mockFn = vi.fn()
mockFn.mockReturnValue('result')
mockFn.mockResolvedValue('async result')

// Mock a module
vi.mock('../module', () => ({
  function: vi.fn()
}))

// Clear mocks
mockFn.mockClear()
vi.clearAllMocks()
```

### AWS SDK Mocking

For S3 adapter tests, mock the AWS SDK:

```typescript
vi.mock('@aws-sdk/client-s3', () => ({
  S3Client: vi.fn(),
  PutObjectCommand: vi.fn(),
  GetObjectCommand: vi.fn()
}))
```

## Continuous Integration

Tests run automatically on:
- Pull requests
- Main branch commits
- Release branches

Coverage reports are generated and must meet the 80% threshold before merging.

## Resources

- [Vitest Documentation](https://vitest.dev/)
- [Testing Library](https://testing-library.com/)
- [Test Coverage](https://github.com/vitest-dev/vitest/blob/main/packages/coverage-v8/README.md)
