/**
 * Idiomark Schema Validator
 * Validates Idiomark files against JSON Schema
 */

// eslint-disable-next-line @typescript-eslint/no-require-imports
const Ajv = require('ajv')

export interface ValidationError {
  path: string
  code: string
  message: string
  value?: unknown
}

export interface ValidationResult {
  valid: boolean
  errors: ValidationError[]
  data?: unknown
}

export interface SchemaInfo {
  version: string
  path: string
}

// Singleton AJV instance with cached validators
let ajvInstance: unknown = null
const validatorCache = new Map<string, (data: unknown) => ValidationResult>()

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function getAjv(): any {
  if (!ajvInstance) {
    ajvInstance = new Ajv({
      allErrors: true,
      strict: false,
      validateFormats: false // Disable format validation for date-time
    })
  }
  return ajvInstance
}

/**
 * Load and compile a schema from a path
 */
export async function loadSchema(schemaPath: string): Promise<object> {
  const fs = await import('fs/promises')
  const content = await fs.readFile(schemaPath, 'utf-8')
  return JSON.parse(content)
}

/**
 * Get or create a cached validator for a schema path
 */
export async function getValidator(schemaPath: string): Promise<(data: unknown) => ValidationResult> {
  // Check cache first
  const cached = validatorCache.get(schemaPath)
  if (cached) {
    return cached
  }

  // Load and compile schema
  const schema = await loadSchema(schemaPath)
  const validator = compileSchema(schema)

  // Cache for future use
  validatorCache.set(schemaPath, validator)
  return validator
}

/**
 * Compile a schema and return a validator function
 */
export function compileSchema(schema: object): (data: unknown) => ValidationResult {
  const ajv = getAjv()

  // Remove $id to avoid caching issues
  const schemaWithoutId = { ...schema }
  delete (schemaWithoutId as { $id?: string }).$id

  const validator = ajv.compile(schemaWithoutId)

  return (data: unknown): ValidationResult => {
    const valid = validator(data)

    if (valid) {
      return { valid: true, errors: [], data }
    }

    const errors = (validator.errors || []).map(formatError)
    return { valid: false, errors, data }
  }
}

/**
 * Format AJV error into standardized format
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function formatError(error: any): ValidationError {
  return {
    path: error.instancePath || '/',
    code: error.keyword.toUpperCase(),
    message: error.message || 'Validation failed',
    value: error.data
  }
}

/**
 * Validate a Idiomark file against a schema
 */
export async function validateIdiomark(
  content: string | Record<string, unknown>,
  schemaPath: string
): Promise<ValidationResult> {
  const validate = await getValidator(schemaPath)

  const data = typeof content === 'string' ? JSON.parse(content) : content
  return validate(data)
}

/**
 * Detect schema version from Idiomark content
 */
export function detectVersion(content: string | Record<string, unknown>): string | null {
  const data = typeof content === 'string' ? JSON.parse(content) : content

  if (typeof data !== 'object' || data === null) {
    return null
  }

  const idiomark = (data as { idiomark?: string }).idiomark
  if (typeof idiomark !== 'string') {
    return null
  }

  // Extract major version
  const match = idiomark.match(/^(\d+)\./)
  return match ? match[1] : null
}

/**
 * Get schema path for a version
 */
export function getSchemaPath(version: string, baseDir: string): string {
  const schemaVersion = version === '2' ? 'v2' : 'v1'
  const schemaFile = version === '2' ? 'idiomark-v2.schema.json' : 'idiomark.schema.json'
  return `${baseDir}/spec/${schemaVersion}/${schemaFile}`
}
