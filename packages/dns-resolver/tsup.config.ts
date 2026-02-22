import { defineConfig } from 'tsup'

export default defineConfig({
  entry: ['src/index.ts', 'src/edge-worker.ts'],
  format: ['esm'],
  dts: true,
  splitting: false,
  sourcemap: true,
  clean: true,
  shims: true,
  external: ['@pcp/core', '@pcp/sdk']
})
