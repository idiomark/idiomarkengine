import { describe, it, expect } from 'vitest'
import { runConformance, validateIdiomark, formatReport } from '../index.js'
import path from 'path'
import { fileURLToPath } from 'url'

const currentDir = path.dirname(fileURLToPath(import.meta.url))
// From src/__tests__ we need to go up 5 levels to reach idiomark root
const basePath = path.resolve(currentDir, '..', '..', '..', '..', '..')

describe('Idiomark Conformance Suite', () => {
  it('should run all V1 test vectors', async () => {
    const result = await runConformance({
      basePath,
      versions: ['v1'],
      verbose: true
    })

    console.log(formatReport(result, { format: 'summary' }))

    // All tests should pass
    expect(result.failed).toBe(0)
    expect(result.passed).toBeGreaterThan(0)
  }, 30000)

  it('should validate minimal.json', async () => {
    const schemaPath = path.join(basePath, 'spec', 'v1', 'idiomark.schema.json')
    const vectorPath = path.join(basePath, 'conformance', 'test-vectors', 'v1', 'minimal.json')

    const fs = await import('fs/promises')
    const content = await fs.readFile(vectorPath, 'utf-8')
    const vector = JSON.parse(content)

    const result = await validateIdiomark(vector.input as Record<string, unknown>, schemaPath)

    expect(result.valid).toBe(true)
    expect(result.errors).toHaveLength(0)
  })

  it('should reject missing-id.json', async () => {
    const schemaPath = path.join(basePath, 'spec', 'v1', 'idiomark.schema.json')
    const vectorPath = path.join(basePath, 'conformance', 'test-vectors', 'v1', 'invalid', 'missing-id.json')

    const fs = await import('fs/promises')
    const content = await fs.readFile(vectorPath, 'utf-8')
    const vector = JSON.parse(content)

    const result = await validateIdiomark(vector.input as Record<string, unknown>, schemaPath)

    expect(result.valid).toBe(false)
    expect(result.errors.length).toBeGreaterThan(0)
    expect(result.errors[0].code).toBe('REQUIRED')
  })
})
