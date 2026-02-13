import { defineConfig } from 'tsup'

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['cjs'],
  dts: true,
  clean: true,
  sourcemap: true,
  external: [
    'fastify',
    '@fastify/*',
    'pg',
    'ioredis',
    'libsodium-wrappers',
    'uuid',
    'zod'
  ]
})
