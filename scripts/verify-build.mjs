#!/usr/bin/env node

/**
 * Build Verification Script
 *
 * Generates a manifest of SHA-256 hashes for all built files.
 * This manifest can be compared against the official published manifest
 * to verify that installed packages match the source code.
 *
 * @see docs/proposals/ADR-011-reproducible-builds.md
 *
 * Usage:
 *   node scripts/verify-build.mjs              # Generate manifest
 *   node scripts/verify-build.mjs --verify     # Verify against published
 */

import { createHash } from 'crypto'
import { readdir, readFile, writeFile, stat } from 'fs/promises'
import { join, relative } from 'path'
import { execSync } from 'child_process'

// ============================================================================
// Types
// ============================================================================

/**
 * @typedef {Object} PackageHashes
 * @property {string} version
 * @property {Record<string, string>} files - relative path -> SHA-256 hash
 */

/**
 * @typedef {Object} BuildManifest
 * @property {string} version - Manifest format version
 * @property {string} timestamp - ISO timestamp
 * @property {string} commit - Git commit SHA
 * @property {string} branch - Git branch
 * @property {Record<string, PackageHashes>} packages - package name -> hashes
 */

// ============================================================================
// Configuration
// ============================================================================

const PACKAGES_DIR = join(process.cwd(), 'packages')
const PACKAGES_TO_VERIFY = [
  'core',
  'sdk',
  'cli',
  'sync',
  'storage'
]

const FILE_EXTENSIONS = ['.mjs', '.d.ts', '.cjs']

// ============================================================================
// Hashing Functions
// ============================================================================

/**
 * Hash a file's contents with SHA-256
 * @param {string} filepath
 * @returns {Promise<string>}
 */
async function hashFile(filepath) {
  const content = await readFile(filepath)
  return createHash('sha256').update(content).digest('hex')
}

/**
 * Recursively hash all files in a directory
 * @param {string} dirPath
 * @param {string} basePath
 * @returns {Promise<Record<string, string>>}
 */
async function hashDirectory(dirPath, basePath = dirPath) {
  const hashes = {}

  async function walk(dir) {
    const entries = await readdir(dir, { withFileTypes: true })

    for (const entry of entries) {
      const fullPath = join(dir, entry.name)

      if (entry.isDirectory()) {
        await walk(fullPath)
      } else if (entry.isFile()) {
        const ext = entry.name.split('.').pop()
        if (FILE_EXTENSIONS.includes(`.${ext}`)) {
          const relativePath = relative(basePath, fullPath).replace(/\\/g, '/')
          hashes[relativePath] = await hashFile(fullPath)
        }
      }
    }
  }

  await walk(dirPath)
  return hashes
}

/**
 * Hash a package's dist directory
 * @param {string} pkgPath
 * @returns {Promise<{version: string, files: Record<string, string>}>}
 */
async function hashPackage(pkgPath) {
  const distPath = join(pkgPath, 'dist')

  try {
    await stat(distPath)
  } catch {
    throw new Error(`No dist directory found at ${distPath}. Run 'pnpm build' first.`)
  }

  const pkgJsonPath = join(pkgPath, 'package.json')
  const pkgJson = JSON.parse(await readFile(pkgJsonPath, 'utf-8'))

  const files = await hashDirectory(distPath)

  // Sort files by path for consistent output
  const sortedFiles = Object.keys(files)
    .sort()
    .reduce((acc, key) => {
      acc[key] = files[key]
      return acc
    }, {})

  return {
    version: pkgJson.version,
    files: sortedFiles
  }
}

// ============================================================================
// Git Utilities
// ============================================================================

function getGitCommit() {
  try {
    return execSync('git rev-parse HEAD', { encoding: 'utf-8' }).trim()
  } catch {
    return 'unknown'
  }
}

function getGitBranch() {
  try {
    return execSync('git rev-parse --abbrev-ref HEAD', { encoding: 'utf-8' }).trim()
  } catch {
    return 'unknown'
  }
}

// ============================================================================
// Main Functions
// ============================================================================

/**
 * Generate a build manifest for all packages
 */
async function generateManifest() {
  console.log('🔍 Generating build manifest...\n')

  const manifest = {
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    commit: getGitCommit(),
    branch: getGitBranch(),
    packages: {}
  }

  for (const pkg of PACKAGES_TO_VERIFY) {
    const pkgPath = join(PACKAGES_DIR, pkg)
    const pkgJsonPath = join(pkgPath, 'package.json')

    try {
      await stat(pkgJsonPath)
    } catch {
      console.log(`  ⏭️  ${pkg} - skipping (no package.json)`)
      continue
    }

    try {
      console.log(`  📦 ${pkg}...`)
      manifest.packages[`@idiomark/${pkg}`] = await hashPackage(pkgPath)

      const fileCount = Object.keys(manifest.packages[`@idiomark/${pkg}`].files).length
      console.log(`     ✓ ${fileCount} files hashed`)
    } catch (err) {
      console.log(`     ✗ ${err.message}`)
    }
  }

  return manifest
}

/**
 * Verify local builds against a published manifest
 */
async function verifyAgainstPublished(manifestUrl) {
  console.log('🔍 Verifying builds against published manifest...\n')

  let publishedManifest
  try {
    const response = await fetch(manifestUrl)
    publishedManifest = await response.json()
  } catch (err) {
    console.error(`  ✗ Failed to fetch published manifest: ${err.message}`)
    process.exit(1)
  }

  let allVerified = true

  for (const [pkgName, publishedPkg] of Object.entries(publishedManifest.packages)) {
    const pkgShortName = pkgName.replace('@idiomark/', '')
    const pkgPath = join(PACKAGES_DIR, pkgShortName)

    console.log(`  📦 ${pkgName} v${publishedPkg.version}`)

    try {
      const localPkg = await hashPackage(pkgPath)

      let matches = 0
      let mismatches = 0
      let missing = 0

      for (const [file, publishedHash] of Object.entries(publishedPkg.files)) {
        const localHash = localPkg.files[file]

        if (!localHash) {
          console.log(`     ✗ Missing: ${file}`)
          missing++
          allVerified = false
        } else if (localHash !== publishedHash) {
          console.log(`     ✗ Mismatch: ${file}`)
          console.log(`       Expected: ${publishedHash}`)
          console.log(`       Got:      ${localHash}`)
          mismatches++
          allVerified = false
        } else {
          matches++
        }
      }

      if (matches === Object.keys(publishedPkg.files).length) {
        console.log(`     ✅ All ${matches} files verified`)
      } else {
        console.log(`     ⚠️  ${matches} matched, ${mismatches} mismatched, ${missing} missing`)
      }
    } catch (err) {
      console.log(`     ✗ ${err.message}`)
      allVerified = false
    }
  }

  return allVerified
}

// ============================================================================
// CLI
// ============================================================================

async function main() {
  const args = process.argv.slice(2)

  if (args.includes('--help') || args.includes('-h')) {
    console.log(`
Idiomark Build Verification Tool

Usage:
  node scripts/verify-build.mjs [options]

Options:
  --verify    Verify against published manifest
  --output    Output file path (default: build-manifest.json)
  --help, -h  Show this help

Examples:
  node scripts/verify-build.mjs
  node scripts/verify-build.mjs --verify
  node scripts/verify-build.mjs --output ./dist/manifest.json
`)
    process.exit(0)
  }

  if (args.includes('--verify')) {
    const manifestUrl = 'https://github.com/idiomark/idiomarkengine/releases/latest/download/build-manifest.json'
    const verified = await verifyAgainstPublished(manifestUrl)

    if (verified) {
      console.log('\n✅ All packages verified!')
      process.exit(0)
    } else {
      console.log('\n❌ Verification failed!')
      process.exit(1)
    }
  }

  // Generate manifest
  const manifest = await generateManifest()
  const outputPath = args.includes('--output')
    ? args[args.indexOf('--output') + 1]
    : join(process.cwd(), 'build-manifest.json')

  await writeFile(outputPath, JSON.stringify(manifest, null, 2))

  console.log(`\n✅ Build manifest written to ${outputPath}`)
  console.log(`   Commit: ${manifest.commit}`)
  console.log(`   Packages: ${Object.keys(manifest.packages).length}`)
}

main().catch((err) => {
  console.error('Error:', err.message)
  process.exit(1)
})
