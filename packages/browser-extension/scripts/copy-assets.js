#!/usr/bin/env node
/**
 * Copy manifest, icons, and move HTML to dist after build
 */

import { copyFile, mkdir, rename } from 'fs/promises'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const rootDir = join(__dirname, '..')
const srcDir = join(rootDir, 'src')
const distDir = join(rootDir, 'dist')

async function copyAsset(src, dest) {
  const srcPath = join(srcDir, src)
  const destPath = join(distDir, dest)
  const destDir = join(destPath, '..')

  await mkdir(destDir, { recursive: true })
  await copyFile(srcPath, destPath)
  console.log(`Copied ${src} -> ${dest}`)
}

async function moveAsset(src, dest) {
  const srcPath = join(distDir, src)
  const destPath = join(distDir, dest)

  await rename(srcPath, destPath)
  console.log(`Moved ${src} -> ${dest}`)
}

async function main() {
  try {
    // Move HTML file from src/ to root
    await moveAsset('src/popup.html', 'popup.html')
    await moveAsset('src', 'assets/src')  // Move any remaining src files to assets

    // Copy manifest.json
    await copyAsset('manifest.json', 'manifest.json')

    // Ensure icons directory exists
    await mkdir(join(distDir, 'icons'), { recursive: true })

    // Copy icons if they exist (create placeholder icons if not)
    const iconSizes = ['icon16.png', 'icon48.png', 'icon128.png']
    let iconsCopied = 0
    for (const icon of iconSizes) {
      try {
        await copyAsset(`icons/${icon}`, `icons/${icon}`)
        iconsCopied++
      } catch (err) {
        // Skip missing icons - will create placeholder SVGs
      }
    }

    if (iconsCopied === 0) {
      console.log('  No icons found - add icons to src/icons/ later')
    }

    // Copy popup.css
    await copyAsset('popup.css', 'popup.css')

    console.log('\n✓ Assets copied successfully')
  } catch (error) {
    console.error('✗ Failed to copy assets:', error)
    process.exit(1)
  }
}

main()
