#!/usr/bin/env node
/**
 * Idiomark Adapter Validation Script
 *
 * Validates that an adapter meets all quality standards before PR submission.
 *
 * Usage:
 *   pnpm tsx scripts/validate-adapter.ts <adapter-name>
 *
 * Example:
 *   pnpm tsx scripts/validate-adapter.ts github
 */

import { readFileSync, existsSync } from 'fs'
import { resolve, join } from 'path'
import { execSync } from 'child_process'

interface ValidationResult {
  check: string
  status: 'pass' | 'fail' | 'warn'
  message: string
}

class AdapterValidator {
  private adapterName: string
  private adapterPath: string
  private results: ValidationResult[] = []

  constructor(adapterName: string) {
    this.adapterName = adapterName
    this.adapterPath = resolve(__dirname, `../packages/adapters/${adapterName}`)
  }

  async validate(): Promise<void> {
    console.log(`\n🔍 Validating @idiomark/adapter-${this.adapterName}\n`)

    // Check if adapter directory exists
    if (!existsSync(this.adapterPath)) {
      console.error(`❌ Adapter directory not found: ${this.adapterPath}`)
      process.exit(1)
    }

    // Run all validation checks
    await this.checkInterfaceImplementation()
    await this.checkTypeScriptTypes()
    await this.checkRateLimiting()
    await this.checkErrorHandling()
    await this.checkTestCoverage()
    await this.checkReadme()
    await this.checkHardcodedCredentials()
    await this.checkBuild()

    // Print results
    this.printResults()

    // Exit with appropriate code
    const hasFailures = this.results.some(r => r.status === 'fail')
    process.exit(hasFailures ? 1 : 0)
  }

  private addResult(check: string, status: 'pass' | 'fail' | 'warn', message: string): void {
    this.results.push({ check, status, message })
  }

  private async checkInterfaceImplementation(): Promise<void> {
    try {
      const indexPath = join(this.adapterPath, 'src/index.ts')
      const content = readFileSync(indexPath, 'utf-8')

      const hasName = /readonly\s+name\s*[:=]\s*['"`][a-z-]+['"`]/.test(content)
      const hasAuthenticate = /async\s+authenticate\(\)\s*:\s*Promise<boolean>/.test(content)
      const hasFetchData = /async\s+fetchData\([^)]*\)\s*:\s*Promise<RawContent\[\]>/.test(content)
      const hasNormalize = /normalize\([^)]*\)\s*:\s*NormalizedContent/.test(content)
      const implementsInterface = /implements\s+PlatformAdapter/.test(content)

      if (implementsInterface && hasName && hasAuthenticate && hasFetchData && hasNormalize) {
        this.addResult(
          'Interface Implementation',
          'pass',
          'Implements PlatformAdapter interface correctly'
        )
      } else {
        const missing = []
        if (!implementsInterface) missing.push('implements PlatformAdapter')
        if (!hasName) missing.push('name property')
        if (!hasAuthenticate) missing.push('authenticate() method')
        if (!hasFetchData) missing.push('fetchData() method')
        if (!hasNormalize) missing.push('normalize() method')

        this.addResult(
          'Interface Implementation',
          'fail',
          `Missing: ${missing.join(', ')}`
        )
      }
    } catch (error) {
      this.addResult('Interface Implementation', 'fail', `Error: ${(error as Error).message}`)
    }
  }

  private async checkTypeScriptTypes(): Promise<void> {
    try {
      const typesPath = join(this.adapterPath, 'src/types.ts')
      if (!existsSync(typesPath)) {
        this.addResult('TypeScript Types', 'fail', 'types.ts file not found')
        return
      }

      const content = readFileSync(typesPath, 'utf-8')

      // Check for interface definitions
      const hasInterfaces = /interface\s+\w+/.test(content)
      const hasExports = /export\s+(interface|type|class)/.test(content)

      if (hasInterfaces && hasExports) {
        this.addResult('TypeScript Types', 'pass', 'TypeScript types are defined')
      } else {
        this.addResult('TypeScript Types', 'warn', 'Consider adding more type definitions')
      }

      // Check for 'any' types (should be avoided)
      const anyCount = (content.match(/:\s*any/g) || []).length
      if (anyCount > 0) {
        this.addResult('TypeScript Types', 'warn', `Found ${anyCount} uses of 'any' type`)
      }
    } catch (error) {
      this.addResult('TypeScript Types', 'fail', `Error: ${(error as Error).message}`)
    }
  }

  private async checkRateLimiting(): Promise<void> {
    try {
      const indexPath = join(this.adapterPath, 'src/index.ts')
      const content = readFileSync(indexPath, 'utf-8')

      const hasRateLimiter = /RateLimiter|rateLimit|rateLimiter/.test(content)
      const hasRetryLogic = /retry|Retry-After|x-ratelimit/.test(content)

      if (hasRateLimiter) {
        this.addResult('Rate Limiting', 'pass', 'Rate limiting is implemented')
      } else {
        this.addResult('Rate Limiting', 'fail', 'No rate limiting implementation found')
      }

      if (hasRetryLogic) {
        this.addResult('Retry Logic', 'pass', 'Retry logic for rate limits detected')
      } else {
        this.addResult('Retry Logic', 'warn', 'Consider adding retry logic for rate limits')
      }
    } catch (error) {
      this.addResult('Rate Limiting', 'fail', `Error: ${(error as Error).message}`)
    }
  }

  private async checkErrorHandling(): Promise<void> {
    try {
      const indexPath = join(this.adapterPath, 'src/index.ts')
      const content = readFileSync(indexPath, 'utf-8')

      const hasTryCatch = /try\s*{/.test(content)
      const hasErrorTypes = /class\s+\w+Error\s+extends\s+Error/.test(content) ||
                          /throw new\s+\w+Error/.test(content)
      const handles401 = /401|Unauthorized/.test(content)
      const handles429 = /429|TooManyRequests|RateLimit/.test(content)
      const handles5xx = /5\d\d|ServerError/.test(content)

      if (!hasTryCatch) {
        this.addResult('Error Handling', 'fail', 'No try-catch blocks found')
        return
      }

      let score = 0
      if (hasErrorTypes) score++
      if (handles401) score++
      if (handles429) score++
      if (handles5xx) score++

      if (score >= 3) {
        this.addResult('Error Handling', 'pass', 'Comprehensive error handling')
      } else if (score >= 1) {
        this.addResult('Error Handling', 'warn', 'Some error handling, consider adding more')
      } else {
        this.addResult('Error Handling', 'fail', 'Insufficient error handling')
      }
    } catch (error) {
      this.addResult('Error Handling', 'fail', `Error: ${(error as Error).message}`)
    }
  }

  private async checkTestCoverage(): Promise<void> {
    try {
      // Check if test directory exists
      const testDir = join(this.adapterPath, 'src/__tests__')
      if (!existsSync(testDir)) {
        this.addResult('Test Coverage', 'fail', 'No __tests__ directory found')
        return
      }

      // Run tests and get coverage
      try {
        const output = execSync(
          `pnpm --filter @idiomark/adapter-${this.adapterName} run test:coverage --reporter=json`,
          { encoding: 'utf-8', cwd: resolve(__dirname, '..') }
        )

        // Parse coverage from output (simplified)
        const match = output.match(/Coverage\s+(\d+\.?\d*)%/)
        if (match) {
          const coverage = parseFloat(match[1])
          if (coverage >= 80) {
            this.addResult('Test Coverage', 'pass', `Coverage: ${coverage.toFixed(1)}%`)
          } else if (coverage >= 60) {
            this.addResult('Test Coverage', 'warn', `Coverage: ${coverage.toFixed(1)}% (need 80%)`)
          } else {
            this.addResult('Test Coverage', 'fail', `Coverage: ${coverage.toFixed(1)}% (need 80%)`)
          }
        } else {
          this.addResult('Test Coverage', 'warn', 'Could not determine coverage percentage')
        }
      } catch (error) {
        this.addResult('Test Coverage', 'fail', 'Tests failed to run')
      }
    } catch (error) {
      this.addResult('Test Coverage', 'fail', `Error: ${(error as Error).message}`)
    }
  }

  private async checkReadme(): Promise<void> {
    try {
      const readmePath = join(this.adapterPath, 'README.md')
      if (!existsSync(readmePath)) {
        this.addResult('README', 'fail', 'README.md not found')
        return
      }

      const content = readFileSync(readmePath, 'utf-8').toLowerCase()

      const hasDescription = content.length > 200
      const hasAuthSection = /auth|authentication|token|api key/.test(content)
      const hasExample = /example|usage|```/.test(content)
      const hasInstall = /install|setup|npm install|pnpm add/.test(content)
      const hasEnvVars = /env|environment|process\.env/.test(content)

      let score = 0
      if (hasDescription) score++
      if (hasAuthSection) score++
      if (hasExample) score++
      if (hasInstall) score++
      if (hasEnvVars) score++

      if (score >= 4) {
        this.addResult('README', 'pass', 'Complete README with examples')
      } else if (score >= 2) {
        this.addResult('README', 'warn', 'README exists but could be more complete')
      } else {
        this.addResult('README', 'fail', 'README is incomplete')
      }
    } catch (error) {
      this.addResult('README', 'fail', `Error: ${(error as Error).message}`)
    }
  }

  private async checkHardcodedCredentials(): Promise<void> {
    try {
      const indexPath = join(this.adapterPath, 'src/index.ts')
      const content = readFileSync(indexPath, 'utf-8')

      // Check for common credential patterns
      const patterns = [
        /sk_live_|sk_test_|api_key\s*=\s*['"`][^'"`]+['"`]/,
        /password\s*=\s*['"`][^'"`]+['"`]/,
        /secret\s*=\s*['"`][^'"`]+['"`]/,
        /token\s*=\s*['"`][^'"`]+['"`](?!\s*\+)/,
        /Bearer\s+[a-zA-Z0-9]{20,}/,
        /['"`][a-zA-Z0-9]{32,}['"`]/ // Long strings that might be keys
      ]

      const findings = patterns
        .map((pattern, i) => (pattern.test(content) ? `Pattern ${i + 1}` : null))
        .filter(Boolean)

      if (findings.length === 0) {
        this.addResult('Hardcoded Credentials', 'pass', 'No hardcoded credentials found')
      } else {
        this.addResult(
          'Hardcoded Credentials',
          'fail',
          `Possible hardcoded credentials detected: ${findings.join(', ')}`
        )
      }

      // Check for .env.example
      const envExamplePath = join(this.adapterPath, '.env.example')
      if (existsSync(envExamplePath)) {
        this.addResult('.env.example', 'pass', 'Environment variables documented')
      } else {
        this.addResult('.env.example', 'warn', 'Consider adding .env.example file')
      }
    } catch (error) {
      this.addResult('Hardcoded Credentials', 'fail', `Error: ${(error as Error).message}`)
    }
  }

  private async checkBuild(): Promise<void> {
    try {
      // Try to build the adapter
      execSync(`pnpm build --filter @idiomark/adapter-${this.adapterName}`, {
        encoding: 'utf-8',
        cwd: resolve(__dirname, '..'),
        stdio: 'pipe'
      })

      // Check if dist directory exists
      const distPath = join(this.adapterPath, 'dist')
      if (existsSync(distPath)) {
        this.addResult('Build', 'pass', 'Build succeeds')
      } else {
        this.addResult('Build', 'warn', 'Build completed but dist directory missing')
      }
    } catch (error) {
      this.addResult('Build', 'fail', `Build failed: ${(error as Error).message}`)
    }
  }

  private printResults(): void {
    console.log('\n📋 Validation Results\n')

    const grouped = {
      pass: this.results.filter(r => r.status === 'pass'),
      warn: this.results.filter(r => r.status === 'warn'),
      fail: this.results.filter(r => r.status === 'fail')
    }

    // Print passes
    if (grouped.pass.length > 0) {
      console.log('✅ Passed Checks:')
      for (const result of grouped.pass) {
        console.log(`   ${result.check}`)
        console.log(`   ${result.message}\n`)
      }
    }

    // Print warnings
    if (grouped.warn.length > 0) {
      console.log('⚠️  Warnings:')
      for (const result of grouped.warn) {
        console.log(`   ${result.check}`)
        console.log(`   ${result.message}\n`)
      }
    }

    // Print failures
    if (grouped.fail.length > 0) {
      console.log('❌ Failed Checks:')
      for (const result of grouped.fail) {
        console.log(`   ${result.check}`)
        console.log(`   ${result.message}\n`)
      }
    }

    // Summary
    console.log('📊 Summary:')
    console.log(`   Passed: ${grouped.pass.length}`)
    console.log(`   Warnings: ${grouped.warn.length}`)
    console.log(`   Failed: ${grouped.fail.length}`)

    if (grouped.fail.length === 0) {
      console.log('\n✅ Adapter is ready for submission!\n')
    } else {
      console.log('\n❌ Please fix the failed checks before submitting.\n')
    }
  }
}

// Main CLI
const [, , adapterName] = process.argv

if (!adapterName) {
  console.log(`
Idiomark Adapter Validator

Usage: pnpm tsx scripts/validate-adapter.ts <adapter-name>

Example: pnpm tsx scripts/validate-adapter.ts github
  `)
  process.exit(1)
}

const validator = new AdapterValidator(adapterName)
validator.validate().catch(error => {
  console.error('Validation error:', error)
  process.exit(1)
})
