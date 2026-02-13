import { defineConfig } from 'tsup'

export default defineConfig({
  entry: ['src/types.ts'],
  format: ['esm'],
  dts: true,
  clean: true
})
