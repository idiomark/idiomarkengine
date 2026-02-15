import { defineConfig } from 'tsup'

export default defineConfig({
  entry: ['src/index.ts', 'src/all-types.ts'],
  format: ['esm'],
  dts: false,
  splitting: false,
  sourcemap: true,
  clean: true,
  shims: true,
  target: 'es2022'
})
