/**
 * Base tsup Configuration for Reproducible Builds
 *
 * This configuration ensures that builds are deterministic:
 * - Same input always produces same output
 * - No timestamps or random values in output
 * - Consistent chunk naming
 *
 * @see docs/proposals/ADR-011-reproducible-builds.md
 */

import type { Options } from 'tsup'

export interface BaseConfigOptions {
  /** Package name for banner */
  packageName?: string
  /** Entry points */
  entry?: Record<string, string>
  /** External dependencies */
  external?: string[]
}

/**
 * Create a reproducible tsup configuration
 *
 * Key reproducibility settings:
 * - minify: false (deterministic output)
 * - sourcemap: false (no file paths)
 * - treeshake: false (deterministic bundling)
 * - splitting: false (deterministic chunks)
 */
export function createBaseConfig(options: BaseConfigOptions = {}): Options {
  const { packageName = '@pcp/unknown', entry, external = [] } = options

  return {
    // Output format
    clean: true,
    dts: true,
    format: ['esm'],
    outExtension: () => ({ js: '.mjs' }),

    // Reproducibility settings (DO NOT CHANGE)
    minify: false,      // Minification is non-deterministic
    sourcemap: false,   // Sourcemaps include file paths
    splitting: false,   // Code splitting is non-deterministic
    treeshake: false,   // Tree shaking can vary by environment

    // Platform and target
    platform: 'neutral',
    target: 'es2022',

    // External dependencies
    external: [
      // Node.js built-ins
      'crypto',
      'fs',
      'path',
      'stream',
      'util',
      'events',
      'buffer',
      ...external
    ],

    // Banner for build identification
    banner: {
      js: `// ${packageName} - PCP Protocol`
    },

    // esbuild options for determinism
    esbuildOptions(options) {
      options.define = options.define || {}
      options.define['process.env.NODE_ENV'] = '"production"'

      // Remove any platform-specific settings
      options.platform = 'neutral'

      // Consistent charset
      options.charset = 'utf8'
    },

    // Entry points (if provided)
    ...(entry && { entry }),

    // Hook for additional customization
    onSuccess: async () => {
      console.log(`  ✓ ${packageName} built (reproducible)`)
    }
  }
}

/**
 * Merge custom config with base reproducible config
 */
export function mergeConfig(
  base: Options,
  custom: Options
): Options {
  return {
    ...base,
    ...custom,
    // Merge arrays
    external: [...(base.external || []), ...(custom.external || [])],
    // Deep merge esbuild options
    esbuildOptions(options) {
      base.esbuildOptions?.(options)
      custom.esbuildOptions?.(options)
    }
  }
}

export default createBaseConfig
