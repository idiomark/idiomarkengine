/**
 * Idiomark Adapter Test Runner
 *
 * Tests all adapters in the registry for:
 * 1. Module loading (can the adapter be imported?)
 * 2. Interface compliance (does it implement PlatformAdapter?)
 * 3. Structure validation (does it export required types?)
 * 4. Configuration validation (does it have proper package.json?)
 */

import { readFileSync, readdirSync, existsSync } from 'fs'
import { join, dirname, resolve } from 'path'
import { fileURLToPath, pathToFileURL } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT_DIR = resolve(__dirname, '..')
const ADAPTERS_DIR = join(ROOT_DIR, 'packages', 'adapters')
const REGISTRY_PATH = join(ADAPTERS_DIR, 'registry.json')

// Test results tracking
interface TestResult {
  adapter: string
  status: 'pass' | 'fail' | 'skip' | 'partial'
  tests: {
    moduleLoad: { pass: boolean; error?: string }
    interfaceCompliance: { pass: boolean; errors: string[]; missing: string[]; optional: string[] }
    exports: { pass: boolean; exports: string[] }
    packageJson: { pass: boolean; issues: string[] }
  }
  duration: number
}

const results: TestResult[] = []

// Load registry
let registry: any
try {
  registry = JSON.parse(readFileSync(REGISTRY_PATH, 'utf-8'))
} catch (error) {
  console.error(`Failed to load registry from ${REGISTRY_PATH}:`, error)
  process.exit(1)
}

const adapterNames = registry.adapters.map((a: any) => a.name)

console.log(`\n${'='.repeat(60)}`)
console.log(`Idiomark Adapter Test Runner`)
console.log(`Testing ${adapterNames.length} adapters from registry`)
console.log(`${'='.repeat(60)}\n`)

/**
 * Test an individual adapter
 */
async function testAdapter(adapterName: string): Promise<TestResult> {
  const startTime = Date.now()
  const result: TestResult = {
    adapter: adapterName,
    status: 'pass',
    tests: {
      moduleLoad: { pass: false },
      interfaceCompliance: { pass: false, errors: [], missing: [], optional: [] },
      exports: { pass: false, exports: [] },
      packageJson: { pass: true, issues: [] }
    },
    duration: 0
  }

  const adapterPath = join(ADAPTERS_DIR, adapterName)

  // Check for both possible source locations
  const indexPathSrc = join(adapterPath, 'src', 'index.ts')
  const indexPathRoot = join(adapterPath, 'index.ts')
  const indexPath = existsSync(indexPathSrc) ? indexPathSrc : indexPathRoot
  const pkgPath = join(adapterPath, 'package.json')

  // Check if adapter directory exists
  if (!existsSync(adapterPath)) {
    result.tests.moduleLoad = { pass: false, error: `Adapter directory not found: ${adapterPath}` }
    result.status = 'fail'
    result.duration = Date.now() - startTime
    return result
  }

  // Check if source file exists
  if (!existsSync(indexPath)) {
    result.tests.moduleLoad = { pass: false, error: `Source file not found: tried ${indexPathSrc} and ${indexPathRoot}` }
    result.status = 'fail'
    result.duration = Date.now() - startTime
    return result
  }

  // Check package.json
  if (existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8'))
      if (!pkg.name) result.tests.packageJson.issues.push('Missing package name')
      if (!pkg.version) result.tests.packageJson.issues.push('Missing version')
      if (!pkg.main && !pkg.exports) result.tests.packageJson.issues.push('Missing main/exports')
      if (pkg.private !== undefined && pkg.private === true) {
        result.tests.packageJson.issues.push('Marked as private (cannot be published)')
      }
      if (result.tests.packageJson.issues.length > 0) {
        result.tests.packageJson.pass = false
      }
    } catch (error) {
      result.tests.packageJson.pass = false
      result.tests.packageJson.issues.push(`Invalid JSON: ${(error as Error).message}`)
    }
  } else {
    result.tests.packageJson.pass = false
    result.tests.packageJson.issues.push('package.json not found')
  }

  // Try to load the module
  let adapterModule: any
  try {
    // Dynamic import - use pathToFileURL for Windows compatibility
    // Use the correct indexPath determined earlier
    const modulePath = pathToFileURL(indexPath).href
    adapterModule = await import(modulePath)
    result.tests.moduleLoad.pass = true
  } catch (error) {
    result.tests.moduleLoad.pass = false
    result.tests.moduleLoad.error = (error as Error).message
    result.status = 'fail'
    result.duration = Date.now() - startTime
    return result
  }

  // Check exports
  const exports = Object.keys(adapterModule)
  result.tests.exports.exports = exports

  // Find the adapter class
  const AdapterClass = exports.find((exp: string) => {
    const cls = adapterModule[exp]
    return typeof cls === 'function' && cls.name && cls.name.toLowerCase().includes('adapter')
  })

  if (!AdapterClass) {
    result.tests.interfaceCompliance.errors.push('No adapter class found (should be named *Adapter)')
    result.status = 'fail'
  } else {
    // Check if the class implements required interface
    try {
      // Create a mock instance (with minimal auth config)
      const mockAuth = { token: 'test_token' }
      let instance: any

      try {
        instance = new adapterModule[AdapterClass](mockAuth)
      } catch (error) {
        // Some adapters might need different auth structure
        try {
          instance = new adapterModule[AdapterClass]({ bearerToken: 'test' })
        } catch {
          try {
            instance = new adapterModule[AdapterClass]({ apiKey: 'test' })
          } catch (e) {
            result.tests.interfaceCompliance.errors.push(`Failed to instantiate: ${(e as Error).message}`)
          }
        }
      }

      if (instance) {
        // Check required properties and methods
        const required = {
          name: 'property',
          authenticate: 'method',
          fetchData: 'method',
          normalize: 'method'
        }

        for (const [key, type] of Object.entries(required)) {
          if (typeof instance[key] !== (type === 'method' ? 'function' : 'string')) {
            result.tests.interfaceCompliance.missing.push(`${key} (${type})`)
          }
        }

        // Check optional methods
        const optional = ['fetchContent', 'extract', 'healthCheck', 'reset', 'dispose', 'getMetrics']
        for (const key of optional) {
          if (typeof instance[key] === 'function') {
            result.tests.interfaceCompliance.optional.push(key)
          }
        }

        result.tests.interfaceCompliance.pass = result.tests.interfaceCompliance.missing.length === 0 &&
                                                    result.tests.interfaceCompliance.errors.length === 0
      }
    } catch (error) {
      result.tests.interfaceCompliance.errors.push(`Interface check failed: ${(error as Error).message}`)
    }
  }

  // Check for type exports
  const typeExports = exports.filter((exp: string) => exp.includes('Type') || exp.toUpperCase() === exp)
  if (typeExports.length === 0) {
    result.tests.exports.pass = false
  }

  // Determine overall status
  if (result.tests.interfaceCompliance.missing.length > 0 || result.tests.interfaceCompliance.errors.length > 0) {
    result.status = 'fail'
  } else if (!result.tests.moduleLoad.pass) {
    result.status = 'fail'
  } else if (!result.tests.packageJson.pass || result.tests.exports.exports.length === 0) {
    result.status = 'partial'
  }

  result.duration = Date.now() - startTime
  return result
}

/**
 * Main test runner
 */
async function runTests() {
  // Test adapters in parallel batches to avoid overwhelming the system
  const batchSize = 10
  const batches: string[][] = []

  for (let i = 0; i < adapterNames.length; i += batchSize) {
    batches.push(adapterNames.slice(i, i + batchSize))
  }

  for (const batch of batches) {
    const batchResults = await Promise.all(batch.map(name => testAdapter(name)))
    results.push(...batchResults)
  }

  // Print results
  printResults()

  // Generate summary
  const summary = generateSummary()
  console.log('\n' + '='.repeat(60))
  console.log('SUMMARY')
  console.log('='.repeat(60))
  console.log(`Total Adapters: ${summary.total}`)
  console.log(`Passed: ${summary.passed} (${((summary.passed / summary.total) * 100).toFixed(1)}%)`)
  console.log(`Failed: ${summary.failed} (${((summary.failed / summary.total) * 100).toFixed(1)}%)`)
  console.log(`Partial: ${summary.partial} (${((summary.partial / summary.total) * 100).toFixed(1)}%)`)
  console.log(`Skipped: ${summary.skipped}`)
  console.log(`Total Duration: ${summary.duration}ms`)

  // Exit with appropriate code
  process.exit(summary.failed > 0 ? 1 : 0)
}

/**
 * Print test results
 */
function printResults() {
  for (const result of results) {
    const icon = {
      pass: '✓',
      fail: '✗',
      partial: '⚠',
      skip: '○'
    }[result.status]

    const color = {
      pass: '\x1b[32m', // green
      fail: '\x1b[31m', // red
      partial: '\x1b[33m', // yellow
      skip: '\x1b[90m' // gray
    }[result.status]

    const reset = '\x1b[0m'

    console.log(`${color}${icon} ${result.adapter}${reset} (${result.duration}ms)`)

    // Print details for failures
    if (result.status === 'fail' || result.status === 'partial') {
      if (!result.tests.moduleLoad.pass) {
        console.log(`  └─ Module Load: ${result.tests.moduleLoad.error || 'Failed'}`)
      }
      if (result.tests.interfaceCompliance.missing.length > 0) {
        console.log(`  └─ Missing: ${result.tests.interfaceCompliance.missing.join(', ')}`)
      }
      if (result.tests.interfaceCompliance.errors.length > 0) {
        console.log(`  └─ Errors: ${result.tests.interfaceCompliance.errors.join('; ')}`)
      }
      if (result.tests.packageJson.issues.length > 0) {
        console.log(`  └─ Package: ${result.tests.packageJson.issues.join(', ')}`)
      }
    }

    // Print optional methods found
    if (result.tests.interfaceCompliance.optional.length > 0) {
      console.log(`  └─ Optional: ${result.tests.interfaceCompliance.optional.join(', ')}`)
    }
  }
}

/**
 * Generate summary statistics
 */
function generateSummary() {
  return {
    total: results.length,
    passed: results.filter(r => r.status === 'pass').length,
    failed: results.filter(r => r.status === 'fail').length,
    partial: results.filter(r => r.status === 'partial').length,
    skipped: results.filter(r => r.status === 'skip').length,
    duration: results.reduce((sum, r) => sum + r.duration, 0)
  }
}

// Run tests
runTests().catch(error => {
  console.error('Test runner failed:', error)
  process.exit(1)
})
