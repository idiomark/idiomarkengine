#!/usr/bin/env tsx
/**
 * Check license compatibility for certification submissions
 */

import { readFileSync, readdirSync, existsSync } from 'fs'
import { join } from 'path'

const COMPATIBLE_LICENSES = [
  'MIT', 'Apache-2.0', 'Apache 2.0',
  'BSD-2-Clause', 'BSD-3-Clause', 'BSD 2-Clause', 'BSD 3-Clause',
  'ISC', 'GPL-3.0', 'GPL-3.0-or-later', 'GPL-2.0', 'GPL-2.0-or-later',
  'LGPL-3.0', 'LGPL-3.0-or-later', 'LGPL-2.1', 'LGPL-2.1-or-later'
]

const RESTRICTED_LICENSES = [
  'SSPL', 'SSPL-1.0',
  'JSON', 'JSON-LICENSE'  // Not OSI approved
]

interface PackageJson {
  license?: string
  name?: string
}

function detectLicense(license: string | { type: string } | undefined): string | null {
  if (!license) return null
  if (typeof license === 'string') return license
  if (typeof license === 'object' && license.type) return license.type
  return null
}

function checkLicenseCompatibility(license: string | null): 'compatible' | 'restricted' | 'unknown' {
  if (!license) return 'unknown'

  const normalized = license.toUpperCase()

  // Check restricted licenses
  for (const restricted of RESTRICTED_LICENSES) {
    if (normalized.includes(restricted.toUpperCase())) {
      return 'restricted'
    }
  }

  // Check compatible licenses
  for (const compatible of COMPATIBLE_LICENSES) {
    if (normalized.includes(compatible.toUpperCase())) {
      return 'compatible'
    }
  }

  return 'unknown'
}

function checkSubmission(submissionPath: string): {
  name: string
  license: string | null
  status: 'compatible' | 'restricted' | 'unknown'
} {
  const packagePath = join(submissionPath, 'package.json')

  if (!existsSync(packagePath)) {
    return {
      name: submissionPath.split('/').pop() || 'unknown',
      license: null,
      status: 'unknown'
    }
  }

  const content = readFileSync(packagePath, 'utf-8')
  const pkg: PackageJson = JSON.parse(content)
  const license = detectLicense(pkg.license)

  return {
    name: pkg.name || submissionPath.split('/').pop() || 'unknown',
    license,
    status: checkLicenseCompatibility(license)
  }
}

function main() {
  const submissionsDir = process.env.SUBMISSIONS_DIR || join(process.cwd(), '..', 'certification', 'submissions')

  console.log('📜 Checking license compatibility...\n')

  let results: ReturnType<typeof checkSubmission>[] = []
  let hasRestricted = false
  let hasUnknown = false

  try {
    const entries = readdirSync(submissionsDir, { withFileTypes: true })

    for (const entry of entries) {
      if (entry.isDirectory()) {
        const submissionPath = join(submissionsDir, entry.name)
        const result = checkSubmission(submissionPath)
        results.push(result)

        if (result.status === 'restricted') hasRestricted = true
        if (result.status === 'unknown') hasUnknown = true
      }
    }
  } catch {
    console.log('⚠️  No submissions directory found')
    process.exit(0)
  }

  // Print results
  results.forEach(r => {
    const statusIcon = r.status === 'compatible' ? '✅' : r.status === 'restricted' ? '🚫' : '⚠️'
    const licenseText = r.license || 'None specified'
    console.log(`${statusIcon} ${r.name}: ${licenseText}`)
  })

  console.log()

  // Summary
  const compatible = results.filter(r => r.status === 'compatible').length
  const restricted = results.filter(r => r.status === 'restricted').length
  const unknown = results.filter(r => r.status === 'unknown').length

  console.log(`📊 Summary: ${compatible} compatible, ${restricted} restricted, ${unknown} unknown\n`)

  // Exit code
  if (hasRestricted) {
    console.log('❌ Restricted licenses detected. Submissions with SSPL or non-OSI licenses cannot be certified.')
    process.exit(1)
  }

  if (hasUnknown) {
    console.log('⚠️  Some submissions have unknown or missing licenses. Please specify an OSI-approved license in package.json.')
    console.log('   Compatible licenses: MIT, Apache-2.0, BSD-2-Clause, BSD-3-Clause, GPL-3.0, LGPL-3.0, etc.')
  }

  console.log('✅ License check passed')
  process.exit(0)
}

main()
