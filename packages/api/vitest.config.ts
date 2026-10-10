import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    // Pins DATABASE_URL to the local docker-compose postgres and guards
    // against ever pointing tests at a cloud database.
    setupFiles: ['./src/__tests__/setup.ts'],
  },
  resolve: {
    alias: {
      '@': '/src',
    },
  },
  deps: {
    inline: ['libsodium-wrappers'],
  },
})
