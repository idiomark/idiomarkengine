import { defineConfig } from 'tsup'

export default defineConfig({
  entry: ['src/extension.ts'],
  format: ['cjs'],
  target: 'node16',
  clean: true,
  dts: true,
  shims: true,
  external: ['vscode', '@idiomark/core'],
  esbuildOptions: {
    banner: {
      js: `/**
 * IdiomarkD VS Code Extension
 * Generated from tsup
 */`,
    },
  },
})
