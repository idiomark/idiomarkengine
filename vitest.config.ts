/**
 * PCP Protocol - Root Vitest Configuration
 *
 * Shared test configuration for all packages
 */

import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['packages/*/src/**/__tests__/**/*.test.ts'],
    exclude: ['node_modules/', 'dist/'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html', 'lcov'],
      statements: 80,
      branches: 80,
      functions: 80,
      lines: 80,
      exclude: [
        'node_modules/',
        '**/*.test.ts',
        '**/*.config.ts',
        'dist/'
      ]
    },
    testTimeout: 10000,
    hookTimeout: 10000
  }
})
