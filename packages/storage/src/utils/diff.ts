/**
 * Idiomark Storage - Diff Generator
 *
 * JSON diff generation for sync conflict detection
 */

import type { IdiomarkFile } from '@idiomark/core'

// ============================================================================
// Types
// ============================================================================

export interface DiffChange {
  path: string
  type: 'modified' | 'added' | 'removed'
  oldValue?: unknown
  newValue?: unknown
}

export interface DiffResult {
  changes: DiffChange[]
  summary: {
    filesChanged: number
    additions: number
    deletions: number
    modifications: number
  }
}

export interface DiffGeneratorOptions {
  format?: 'json' | 'unified'
  includeUnchanged?: boolean
}

// ============================================================================
// Diff Generator
// ============================================================================

export class DiffGenerator {
  /**
   * Generate diff between two Idiomark files
   */
  async generateDiff(
    from: IdiomarkFile,
    to: IdiomarkFile,
    options: DiffGeneratorOptions = {}
  ): Promise<DiffResult> {
    const changes: DiffChange[] = []

    // Compare all fields
    const fromObj = from as any
    const toObj = to as any

    // Find added/modified/removed keys
    const allKeys = new Set([
      ...Object.keys(fromObj || {}),
      ...Object.keys(toObj || {})
    ])

    for (const key of allKeys) {
      const fromValue = (fromObj || {})[key]
      const toValue = (toObj || {})[key]

      if (fromValue === undefined && toValue !== undefined) {
        // Both have the key
        if (JSON.stringify(fromValue) !== JSON.stringify(toValue)) {
          changes.push({
            path: key,
            type: 'modified',
            oldValue: fromValue,
            newValue: toValue
          })
        }
      } else if (fromValue === undefined) {
        // Key was added
        changes.push({
          path: key,
          type: 'added',
          newValue: toValue
        })
      } else if (toValue === undefined) {
        // Key was removed
        changes.push({
          path: key,
          type: 'removed',
          oldValue: fromValue
        })
      }
    }

    // Calculate summary
    const additions = changes.filter(c => c.type === 'added').length
    const deletions = changes.filter(c => c.type === 'removed').length
    const modifications = changes.filter(c => c.type === 'modified').length

    return {
      changes,
      summary: {
        filesChanged: changes.length > 0 ? 1 : 0,
        additions,
        deletions,
        modifications
      }
    }
  }

  /**
   * Check if two files are equal
   */
  areEqual(file1: IdiomarkFile, file2: IdiomarkFile): boolean {
    return JSON.stringify(file1) === JSON.stringify(file2)
  }
}

// ============================================================================
// Factory Functions
// ============================================================================

/**
 * Create a diff generator
 */
export function createDiffGenerator(): DiffGenerator {
  return new DiffGenerator()
}
