#!/usr/bin/env tsx
/**
 * Download Images Script
 *
 * Uses Wikipedia API to resolve actual image URLs and download them locally.
 * This fixes the issue where agent-generated URLs were fake/incorrect.
 *
 * Usage: npx tsx scripts/download-images.ts
 */

import * as fs from 'fs'
import * as path from 'path'
import { execSync } from 'child_process'

// Wikipedia API endpoint
const API_BASE = 'https://en.wikipedia.org/w/api.php'

// Directory to store images
const IMAGE_DIR = path.join(process.cwd(), 'public', 'images', 'personalities')

// Categories directory
const CATEGORIES_DIR = path.join(process.cwd(), 'lib', 'personalities', 'categories')

// Ensure directory exists
function ensureDir(dir: string) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
  }
}

// Get actual image URL from Wikipedia API
async function resolveImageUrl(filename: string): Promise<string | null> {
  const params = new URLSearchParams({
    action: 'query',
    prop: 'imageinfo',
    titles: `File:${filename}`,
    iiprop: 'url',
    format: 'json',
  })

  try {
    const response = await fetch(`${API_BASE}?${params}`)
    const data = await response.json()

    // Navigate the API response to find the URL
    const pages = data.query?.pages
    if (!pages) return null

    const pageIds = Object.keys(pages)
    for (const pageId of pageIds) {
      const page = pages[pageId]
      if (page.imageinfo && page.imageinfo[0]?.url) {
        return page.imageinfo[0].url
      }
    }
    return null
  } catch (error) {
    console.error(`Error resolving ${filename}:`, error)
    return null
  }
}

// Download image to local path
async function downloadImage(url: string, localPath: string): Promise<boolean> {
  try {
    const response = await fetch(url)
    if (!response.ok) {
      console.error(`Failed to download ${url}: ${response.status}`)
      return false
    }

    const buffer = await response.arrayBuffer()
    fs.writeFileSync(localPath, Buffer.from(buffer))
    return true
  } catch (error) {
    console.error(`Error downloading ${url}:`, error)
    return false
  }
}

// Extract filename from URL
function extractFilename(url: string): string | null {
  // Try to extract the filename from a Wikimedia URL
  const match = url.match(/\/([^\/]+\.(?:jpg|jpeg|png|svg|gif|webp))/i)
  return match ? match[1] : null
}

// Main function
async function main() {
  console.log('🖼️  Personality Image Downloader')
  console.log('================================\n')

  // Import all categories dynamically
  const categoryFiles = fs.readdirSync(CATEGORIES_DIR)
    .filter(f => f.endsWith('.ts'))

  console.log(`Found ${categoryFiles.length} category files\n`)

  let totalProfiles = 0
  let downloaded = 0
  let failed = 0

  for (const file of categoryFiles) {
    const categoryName = file.replace('.ts', '')
    const categoryDir = path.join(IMAGE_DIR, categoryName)
    ensureDir(categoryDir)

    console.log(`\n📂 Processing ${categoryName}...`)

    // Read the file and extract image URLs
    const content = fs.readFileSync(path.join(CATEGORIES_DIR, file), 'utf-8')

    // Extract all image URLs
    const imageMatches = content.matchAll(/image:\s*['"]([^'"]+)['"]/g)

    for (const match of Array.from(imageMatches)) {
      totalProfiles++
      const url = match[1]

      // Extract filename from URL
      const filename = extractFilename(url)
      if (!filename) {
        console.log(`  ⚠️  Could not extract filename from ${url}`)
        failed++
        continue
      }

      // Local path for the image
      const localPath = path.join(categoryDir, filename)

      // Check if already downloaded
      if (fs.existsSync(localPath)) {
        console.log(`  ✓ Already have ${filename}`)
        continue
      }

      // Try to download directly from URL first
      let success = await downloadImage(url, localPath)

      // If that fails, try to resolve via API
      if (!success) {
        console.log(`  🔄 Direct download failed, trying API...`)

        // The filename might need adjustment for API
        const apiFilename = filename.replace(/^\d+px-/, '')
        const resolvedUrl = await resolveImageUrl(apiFilename)

        if (resolvedUrl) {
          console.log(`  📡 Resolved to ${resolvedUrl}`)
          success = await downloadImage(resolvedUrl, localPath)
        }
      }

      if (success) {
        console.log(`  ✅ Downloaded ${filename}`)
        downloaded++
      } else {
        console.log(`  ❌ Failed ${filename}`)
        failed++
      }

      // Rate limiting: 500ms between requests to avoid 429
      await new Promise(r => setTimeout(r, 500))
    }
  }

  console.log(`\n\n📊 Summary`)
  console.log(`==========`)
  console.log(`Total profiles: ${totalProfiles}`)
  console.log(`Downloaded: ${downloaded}`)
  console.log(`Failed: ${failed}`)
  console.log(`Already had: ${totalProfiles - downloaded - failed}`)
}

main().catch(console.error)
