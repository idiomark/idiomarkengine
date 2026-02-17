/**
 * Test Vector Loader
 * Loads and parses test vector files
 */

import { glob } from 'glob'
import fs from 'fs/promises'
import path from 'path'

export interface TestVector {
  $schema?: string
  id: string
  version: string
  description: string
  category: 'valid' | 'invalid' | 'edge-case'
  input: unknown
  expected: {
    valid: boolean
    version?: string
    errors?: Array<{
      path: string
      code: string
      message: string
    }>
    normalized?: Record<string, unknown>
    note?: string
  }
}

export interface LoadOptions {
  vectorPath: string
  categories?: ('valid' | 'invalid' | 'edge-case')[]
  versions?: ('v1' | 'v2')[]
}

/**
 * Load all test vectors from a directory
 */
export async function loadVectors(options: LoadOptions): Promise<TestVector[]> {
  const { vectorPath, categories, versions } = options

  const patterns: string[] = []

  for (const version of versions || ['v1', 'v2']) {
    if (categories?.includes('valid') || !categories) {
      patterns.push(`${vectorPath}/${version}/*.json`)
    }
    if (categories?.includes('edge-case') || !categories) {
      patterns.push(`${vectorPath}/${version}/edge-cases/*.json`)
    }
    if (categories?.includes('invalid') || !categories) {
      patterns.push(`${vectorPath}/${version}/invalid/*.json`)
    }
  }

  const files = await glob(patterns)
  const vectors: TestVector[] = []

  for (const file of files) {
    try {
      const content = await fs.readFile(file, 'utf-8')
      const vector = JSON.parse(content) as TestVector
      vectors.push({
        ...vector,
        // Add file path for debugging
        _file: file
      } as TestVector & { _file: string })
    } catch (error) {
      console.error(`Failed to load vector: ${file}`, error)
    }
  }

  // Sort by id for consistent ordering
  return vectors.sort((a, b) => a.id.localeCompare(b.id))
}

/**
 * Load a single test vector by ID
 */
export async function loadVector(
  vectorPath: string,
  id: string
): Promise<TestVector | null> {
  // Try common locations
  const possiblePaths = [
    `${vectorPath}/${id}.json`,
    `${vectorPath}/v1/${id}.json`,
    `${vectorPath}/v2/${id}.json`
  ]

  for (const filePath of possiblePaths) {
    try {
      const content = await fs.readFile(filePath, 'utf-8')
      return JSON.parse(content) as TestVector
    } catch {
      // Continue to next path
    }
  }

  return null
}

/**
 * Get test vector statistics
 */
export async function getVectorStats(vectorPath: string): Promise<{
  total: number
  byCategory: Record<string, number>
  byVersion: Record<string, number>
}> {
  const vectors = await loadVectors({ vectorPath })

  return {
    total: vectors.length,
    byCategory: vectors.reduce(
      (acc, v) => {
        acc[v.category] = (acc[v.category] || 0) + 1
        return acc
      },
      {} as Record<string, number>
    ),
    byVersion: vectors.reduce(
      (acc, v) => {
        acc[v.version] = (acc[v.version] || 0) + 1
        return acc
      },
      {} as Record<string, number>
    )
  }
}
