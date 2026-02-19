import type { PCPFile } from '@pcp/core'
import type { ValidationResult } from './types'

/**
 * Validate a PCP file structure
 *
 * @example
 * ```ts
 * import { validatePCPFile } from '@pcp/sdk'
 *
 * const result = validatePCPFile(pcpFile)
 * if (!result.valid) {
 *   console.error('Invalid PCP file:', result.errors)
 * }
 * ```
 */
export function validatePCPFile(file: unknown): ValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  // Check if it's an object
  if (!file || typeof file !== 'object') {
    return { valid: false, errors: ['File must be an object'], warnings: [] }
  }

  const pcp = file as Record<string, any>

  // Required fields
  if (!pcp.pcp) errors.push('Missing required field: pcp (version)')
  if (!pcp.id) errors.push('Missing required field: id')
  if (!pcp.created) errors.push('Missing required field: created')
  if (!pcp.personality) errors.push('Missing required field: personality')

  // Validate version format
  if (pcp.pcp && !/^\d+\.\d+\.\d+(-[\w.]+)?$/.test(pcp.pcp)) {
    errors.push('Invalid version format. Expected: X.Y.Z or X.Y.Z-suffix')
  }

  // Validate personality structure
  if (pcp.personality) {
    const p = pcp.personality

    if (!p.voice) errors.push('Missing personality.voice')
    if (!p.patterns) errors.push('Missing personality.patterns')
    if (!p.domains) warnings.push('Missing personality.domains (optional but recommended)')
    if (!p.values) warnings.push('Missing personality.values (optional but recommended)')
    if (!p.knowledge) warnings.push('Missing personality.knowledge (optional but recommended)')

    // Validate voice values are in range 0-1
    if (p.voice) {
      const voiceFields = ['formality', 'humor', 'sarcasm', 'enthusiasm', 'directness']
      for (const field of voiceFields) {
        if (typeof p.voice[field] === 'number') {
          if (p.voice[field] < 0 || p.voice[field] > 1) {
            errors.push(`voice.${field} must be between 0 and 1`)
          }
        }
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings
  }
}

/**
 * Check if a value looks like a valid PCP file
 */
export function isPCPFile(value: unknown): value is PCPFile {
  const result = validatePCPFile(value)
  return result.valid
}
