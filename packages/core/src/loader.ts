/**
 * PCP File Loader
 *
 * Utility for loading and reading PCP files from disk
 */

import { promises as fs } from 'fs'
import { join } from 'path'
import type { PCPFile } from './types'
import { schema } from './schema'

export interface LoadOptions {
  /** Validate the file against schema after loading */
  validate?: boolean
  /** Throw error if file not found (otherwise return null) */
  throwOnNotFound?: boolean
}

export interface LoadResult {
  file: PCPFile
  path: string
  validated: boolean
}

/**
 * Load a PCP file from disk
 */
export async function loadPCPFile(
  path: string,
  options: LoadOptions = {}
): Promise<LoadResult | null> {
  const { validate = true, throwOnNotFound = false } = options

  try {
    const content = await fs.readFile(path, 'utf-8')
    const data = JSON.parse(content)

    // Validate against schema if requested
    if (validate) {
      try {
        schema.parse(data)
      } catch (error: any) {
        throw new Error(
          `PCP file validation failed: ${error.errors?.map((e: any) => e.message).join(', ') || error.message}`
        )
      }
    }

    return {
      file: data as PCPFile,
      path,
      validated: validate
    }
  } catch (error: any) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      if (throwOnNotFound) {
        throw new Error(`PCP file not found: ${path}`)
      }
      return null
    }
    throw error
  }
}

/**
 * Load a PCP file by ID from a directory
 * Searches for files matching {id}.pcp.json or {id}.pcp
 */
export async function loadPCPById(
  directory: string,
  id: string,
  options: LoadOptions = {}
): Promise<LoadResult | null> {
  const possibleNames = [
    `${id}.pcp.json`,
    `${id}.pcp`,
    `${id}.json`
  ]

  for (const name of possibleNames) {
    const path = join(directory, name)
    const result = await loadPCPFile(path, { ...options, throwOnNotFound: false })
    if (result) {
      return result
    }
  }

  if (options.throwOnNotFound) {
    throw new Error(`PCP file with id "${id}" not found in directory: ${directory}`)
  }
  return null
}

/**
 * List all PCP files in a directory
 */
export async function listPCPFiles(directory: string): Promise<string[]> {
  try {
    const files = await fs.readdir(directory)
    return files.filter(f =>
      f.endsWith('.pcp.json') ||
      f.endsWith('.pcp')
    )
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      return []
    }
    throw error
  }
}

/**
 * Load all PCP files from a directory
 */
export async function loadAllPCPFiles(
  directory: string,
  options: LoadOptions = {}
): Promise<LoadResult[]> {
  const files = await listPCPFiles(directory)
  const results: LoadResult[] = []

  for (const file of files) {
    const path = join(directory, file)
    const result = await loadPCPFile(path, { ...options, throwOnNotFound: false })
    if (result) {
      results.push(result)
    }
  }

  return results
}

/**
 * Write a PCP file to disk
 */
export async function writePCPFile(
  path: string,
  file: PCPFile,
  options: { format?: boolean } = {}
): Promise<void> {
  const { format = true } = options
  const content = format
    ? JSON.stringify(file, null, 2)
    : JSON.stringify(file)

  // Ensure directory exists (cross-platform)
  const { dir } = require('path').parse(path)
  await fs.mkdir(dir, { recursive: true })

  await fs.writeFile(path, content, 'utf-8')
}

/**
 * Delete a PCP file from disk
 */
export async function deletePCPFile(path: string): Promise<boolean> {
  try {
    await fs.unlink(path)
    return true
  } catch (error: any) {
    if (error.code === 'ENOENT') {
      return false
    }
    throw error
  }
}
