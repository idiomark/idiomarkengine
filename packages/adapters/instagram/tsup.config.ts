import { defineConfig } from 'tsup'

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  dts: false, // DTS generation disabled until core package has type declarations
  clean: true,
})
