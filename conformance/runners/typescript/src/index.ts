/**
 * Idiomark Conformance Test Runner
 * Reference implementation for validating Idiomark implementations
 */

import path from 'path'
import { fileURLToPath } from 'url'
import fs from 'fs'
import type { ValidationResult, ValidationError } from './validator.js'
import { validateIdiomark, detectVersion, getSchemaPath } from './validator.js'
import { loadVectors, type TestVector, type LoadOptions } from './loader.js'
import {
  formatReport,
  type TestResult,
  type RunResult,
  type ReportOptions
} from './reporter.js'

// Re-export types
export type { ValidationResult, ValidationError }
export type { TestVector, LoadOptions }
export type { TestResult, RunResult, ReportOptions }

// Re-export functions
export { validateIdiomark, detectVersion, getSchemaPath }
export { loadVectors }
export { formatReport }

/**
 * Run options for the conformance suite
 */
export interface RunOptions {
  /** Base directory for finding spec and test-vectors */
  basePath?: string
  /** Filter by categories */
  categories?: ('valid' | 'invalid' | 'edge-case')[]
  /** Filter by versions */
  versions?: ('v1' | 'v2')[]
  /** Stop on first failure */
  failFast?: boolean
  /** Verbose output */
  verbose?: boolean
}

/**
 * Run the conformance test suite
 */
export async function runConformance(options: RunOptions = {}): Promise<RunResult> {
  const {
    basePath = findBasePath(),
    categories,
    versions = ['v1'],
    failFast = false,
    verbose = false
  } = options

  const vectorPath = path.join(basePath, 'conformance', 'test-vectors')
  const vectors = await loadVectors({ vectorPath, categories, versions })

  const results: TestResult[] = []
  let passed = 0
  let failed = 0
  let skipped = 0
  const startTime = Date.now()

  for (const vector of vectors) {
    const testStart = Date.now()

    try {
      // Determine schema path
      const version = detectVersion(vector.input as Record<string, unknown>)
      const schemaPath = getSchemaPath(version || '1', basePath)

      // Validate
      const result = await validateIdiomark(vector.input as Record<string, unknown>, schemaPath)
      const duration = Date.now() - testStart

      // Check if result matches expected
      const actualValid = result.valid
      const expectedValid = vector.expected.valid
      const testPassed = actualValid === expectedValid

      const testResult: TestResult = {
        vectorId: vector.id,
        passed: testPassed,
        expected: expectedValid,
        actual: actualValid,
        duration
      }

      if (!testPassed) {
        testResult.error = result.errors
          .map((e) => `${e.path}: ${e.message}`)
          .join('; ')
      }

      results.push(testResult)

      if (testPassed) {
        passed++
        if (verbose) {
          console.log(`✓ ${vector.id}`)
        }
      } else {
        failed++
        console.error(`✗ ${vector.id}: expected ${expectedValid}, got ${actualValid}`)
        if (failFast) {
          break
        }
      }
    } catch (error) {
      const duration = Date.now() - testStart
      failed++

      results.push({
        vectorId: vector.id,
        passed: false,
        expected: vector.expected.valid,
        actual: false,
        error: error instanceof Error ? error.message : String(error),
        duration
      })

      console.error(`✗ ${vector.id}: ${error}`)

      if (failFast) {
        break
      }
    }
  }

  return {
    passed,
    failed,
    skipped,
    duration: Date.now() - startTime,
    results,
    timestamp: new Date().toISOString()
  }
}

/**
 * Find the base path for the Idiomark repository
 */
function findBasePath(): string {
  // When running from the package, go up to find the repo root
  const currentDir = path.dirname(fileURLToPath(import.meta.url))
  const possibleBase = path.resolve(currentDir, '..', '..', '..', '..')

  // Check if we're in the repo structure
  if (fs.existsSync(path.join(possibleBase, 'spec', 'v1', 'idiomark.schema.json'))) {
    return possibleBase
  }

  // Fallback to current directory
  return process.cwd()
}

/**
 * Validate a single Idiomark file
 */
export async function validateFile(
  filePath: string,
  basePath?: string
): Promise<ValidationResult> {
  const fs = await import('fs/promises')
  const content = await fs.readFile(filePath, 'utf-8')
  const data = JSON.parse(content)

  const base = basePath || findBasePath()
  const version = detectVersion(data)
  const schemaPath = getSchemaPath(version || '1', base)

  return validateIdiomark(data, schemaPath)
}
