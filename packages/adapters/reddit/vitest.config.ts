import { defineConfig } from 'vitest/config'

// Anchored to this package so invocations from anywhere (including the repo
// root harness) resolve these include patterns, not the monorepo root config.
export default defineConfig({
  root: __dirname,
  test: {
    globals: false,
    environment: 'node',
    include: ['src/**/*.test.ts']
  }
})
