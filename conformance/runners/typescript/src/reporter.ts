/**
 * Test Reporter
 * Formats conformance test results
 */

export interface TestResult {
  vectorId: string
  passed: boolean
  expected: boolean
  actual: boolean
  error?: string
  duration: number
}

export interface RunResult {
  passed: number
  failed: number
  skipped: number
  duration: number
  results: TestResult[]
  timestamp: string
}

export interface ReportOptions {
  format: 'json' | 'junit' | 'tap' | 'summary'
  output?: string
}

/**
 * Format results as JSON
 */
export function formatJson(result: RunResult): string {
  return JSON.stringify(result, null, 2)
}

/**
 * Format results as JUnit XML
 */
export function formatJUnit(result: RunResult): string {
  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<testsuite name="idiomark-conformance" tests="${result.passed + result.failed}" failures="${result.failed}" time="${result.duration / 1000}">`
  ]

  for (const test of result.results) {
    const escapedId = escapeXml(test.vectorId)
    if (test.passed) {
      lines.push(`  <testcase name="${escapedId}" time="${test.duration / 1000}"/>`)
    } else {
      lines.push(`  <testcase name="${escapedId}" time="${test.duration / 1000}">`)
      lines.push(`    <failure message="Expected ${test.expected}, got ${test.actual}">`)
      if (test.error) {
        lines.push(`      ${escapeXml(test.error)}`)
      }
      lines.push('    </failure>')
      lines.push('  </testcase>')
    }
  }

  lines.push('</testsuite>')
  return lines.join('\n')
}

/**
 * Format results as TAP (Test Anything Protocol)
 */
export function formatTap(result: RunResult): string {
  const lines = [`TAP version 13`, `1..${result.results.length}`]

  let i = 1
  for (const test of result.results) {
    const status = test.passed ? 'ok' : 'not ok'
    lines.push(`${status} ${i} - ${test.vectorId}`)
    if (!test.passed && test.error) {
      lines.push(`  ---`)
      lines.push(`  message: ${test.error}`)
      lines.push(`  ...`)
    }
    i++
  }

  lines.push('')
  lines.push(`# tests: ${result.results.length}`)
  lines.push(`# pass: ${result.passed}`)
  lines.push(`# fail: ${result.failed}`)
  lines.push(`# time: ${result.duration}ms`)

  return lines.join('\n')
}

/**
 * Format results as human-readable summary
 */
export function formatSummary(result: RunResult): string {
  const lines: string[] = []

  lines.push('═'.repeat(60))
  lines.push('  Idiomark Conformance Test Results')
  lines.push('═'.repeat(60))
  lines.push('')

  // Summary
  const total = result.passed + result.failed + result.skipped
  const passRate = total > 0 ? ((result.passed / total) * 100).toFixed(1) : '0.0'

  lines.push(`  Total:   ${total}`)
  lines.push(`  Passed:  ${result.passed} ✓`)
  lines.push(`  Failed:  ${result.failed} ✗`)
  lines.push(`  Skipped: ${result.skipped}`)
  lines.push(`  Rate:    ${passRate}%`)
  lines.push(`  Time:    ${result.duration}ms`)
  lines.push('')

  // Failed tests
  if (result.failed > 0) {
    lines.push('─'.repeat(60))
    lines.push('  Failed Tests:')
    lines.push('─'.repeat(60))

    for (const test of result.results) {
      if (!test.passed) {
        lines.push(`  ✗ ${test.vectorId}`)
        lines.push(`    Expected: ${test.expected ? 'valid' : 'invalid'}`)
        lines.push(`    Actual:   ${test.actual ? 'valid' : 'invalid'}`)
        if (test.error) {
          lines.push(`    Error:    ${test.error}`)
        }
        lines.push('')
      }
    }
  }

  // Passed tests
  lines.push('─'.repeat(60))
  lines.push('  Passed Tests:')
  lines.push('─'.repeat(60))

  for (const test of result.results) {
    if (test.passed) {
      lines.push(`  ✓ ${test.vectorId}`)
    }
  }

  lines.push('')
  lines.push('═'.repeat(60))

  return lines.join('\n')
}

/**
 * Escape XML special characters
 */
function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

/**
 * Format results based on output format
 */
export function formatReport(result: RunResult, options: ReportOptions): string {
  switch (options.format) {
    case 'json':
      return formatJson(result)
    case 'junit':
      return formatJUnit(result)
    case 'tap':
      return formatTap(result)
    case 'summary':
    default:
      return formatSummary(result)
  }
}
