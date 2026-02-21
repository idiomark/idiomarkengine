#!/usr/bin/env node
/**
 * Generate PNG icons from SVG for browser extension
 *
 * This script generates PNG icons at multiple sizes from the SVG source.
 * Requires sharp package: npm install sharp
 *
 * Usage: node scripts/generate-icons.js
 */

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '..')

// Icon sizes required by Chrome
const SIZES = [16, 32, 48, 128]

async function generateIcons() {
  // Check if sharp is available
  let sharp
  try {
    sharp = (await import('sharp')).default
  } catch {
    console.error('Error: sharp package not found.')
    console.error('Install it with: npm install sharp')
    process.exit(1)
  }

  const svgPath = path.join(rootDir, 'public/icons/icon.svg')

  if (!fs.existsSync(svgPath)) {
    console.error('Error: icon.svg not found at', svgPath)
    process.exit(1)
  }

  console.log('Generating PNG icons from SVG...')

  for (const size of SIZES) {
    const outputPath = path.join(rootDir, `public/icons/icon-${size}.png`)

    try {
      await sharp(svgPath)
        .resize(size, size)
        .png()
        .toFile(outputPath)

      console.log(`  Generated: icon-${size}.png`)
    } catch (error) {
      console.error(`  Error generating ${size}x${size}:`, error.message)
    }
  }

  console.log('\nIcons generated successfully!')
}

generateIcons().catch(console.error)
