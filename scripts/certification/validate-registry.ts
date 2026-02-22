#!/usr/bin/env tsx
/**
 * Validate certification registry.json format and content
 */

import { readFileSync } from 'fs'
import { join } from 'path'

interface CertificationLevel {
  level: 'bronze' | 'silver' | 'gold' | 'official'
  version: string
  date: string
  vectorsPassed: number
  vectorsTotal: number
}

interface Maintainer {
  name: string
  contact: string
}

interface RegistryEntry {
  id: string
  name: string
  language: string
  repository: string
  package: string
  certification: CertificationLevel
  maintainer: Maintainer
}

interface Registry {
  version: string
  lastUpdated: string
  implementations: RegistryEntry[]
  pending: RegistryEntry[]
  revoked: RegistryEntry[]
}

const VALID_LEVELS = ['bronze', 'silver', 'gold', 'official']
const VALID_LANGUAGES = [
  'typescript', 'javascript', 'python', 'java', 'go', 'rust',
  'csharp', 'php', 'ruby', 'swift', 'kotlin', 'dart', 'cpp'
]

function validateEntry(entry: RegistryEntry, path: string): string[] {
  const errors: string[] = []

  // Required fields
  if (!entry.id) errors.push(`${path}.id: missing`)
  if (!entry.name) errors.push(`${path}.name: missing`)
  if (!entry.language) errors.push(`${path}.language: missing`)
  if (!entry.repository) errors.push(`${path}.repository: missing`)
  if (!entry.package) errors.push(`${path}.package: missing`)

  // ID format (lowercase alphanumeric with hyphens)
  if (entry.id && !/^[a-z0-9-]+$/.test(entry.id)) {
    errors.push(`${path}.id: invalid format (use lowercase alphanumeric with hyphens)`)
  }

  // Repository URL
  if (entry.repository && !entry.repository.startsWith('https://')) {
    errors.push(`${path}.repository: must be HTTPS URL`)
  }

  // Language
  if (entry.language && !VALID_LANGUAGES.includes(entry.language.toLowerCase())) {
    errors.push(`${path}.language: unknown language "${entry.language}"`)
  }

  // Certification object
  if (!entry.certification) {
    errors.push(`${path}.certification: missing`)
  } else {
    const cert = entry.certification
    if (!cert.level) errors.push(`${path}.certification.level: missing`)
    if (cert.level && !VALID_LEVELS.includes(cert.level)) {
      errors.push(`${path}.certification.level: invalid level "${cert.level}"`)
    }
    if (!cert.version) errors.push(`${path}.certification.version: missing`)
    if (!cert.date) errors.push(`${path}.certification.date: missing`)
    if (typeof cert.vectorsPassed !== 'number') errors.push(`${path}.certification.vectorsPassed: must be number`)
    if (typeof cert.vectorsTotal !== 'number') errors.push(`${path}.certification.vectorsTotal: must be number`)
    if (cert.vectorsPassed > cert.vectorsTotal) {
      errors.push(`${path}.certification: vectorsPassed cannot exceed vectorsTotal`)
    }
  }

  // Maintainer object
  if (!entry.maintainer) {
    errors.push(`${path}.maintainer: missing`)
  } else {
    if (!entry.maintainer.name) errors.push(`${path}.maintainer.name: missing`)
    if (!entry.maintainer.contact) errors.push(`${path}.maintainer.contact: missing`)
  }

  return errors
}

function validateRegistry(registry: Registry): string[] {
  const errors: string[] = []

  // Top-level fields
  if (!registry.version) errors.push('version: missing')
  if (!registry.lastUpdated) errors.push('lastUpdated: missing')

  // Validate date format
  if (registry.lastUpdated) {
    const date = new Date(registry.lastUpdated)
    if (isNaN(date.getTime())) {
      errors.push('lastUpdated: invalid ISO date format')
    }
  }

  // Arrays
  if (!Array.isArray(registry.implementations)) {
    errors.push('implementations: must be array')
  } else {
    registry.implementations.forEach((entry, i) => {
      errors.push(...validateEntry(entry, `implementations[${i}]`))
    })
  }

  if (!Array.isArray(registry.pending)) {
    errors.push('pending: must be array')
  } else {
    registry.pending.forEach((entry, i) => {
      errors.push(...validateEntry(entry, `pending[${i}]`))
    })
  }

  if (!Array.isArray(registry.revoked)) {
    errors.push('revoked: must be array')
  } else {
    registry.revoked.forEach((entry, i) => {
      errors.push(...validateEntry(entry, `revoked[${i}]`))
    })
  }

  // Check for duplicate IDs
  const allIds = [
    ...registry.implementations.map(e => e.id),
    ...registry.pending.map(e => e.id),
    ...registry.revoked.map(e => e.id)
  ]

  const duplicates = allIds.filter((id, i) => allIds.indexOf(id) !== i)
  if (duplicates.length > 0) {
    errors.push(`duplicate IDs found: ${[...new Set(duplicates)].join(', ')}`)
  }

  return errors
}

function main() {
  const registryPath = process.env.REGISTRY_PATH || join(process.cwd(), '..', 'certification', 'registry.json')

  try {
    const content = readFileSync(registryPath, 'utf-8')
    const registry: Registry = JSON.parse(content)

    const errors = validateRegistry(registry)

    if (errors.length > 0) {
      console.error('❌ Registry validation failed')
      console.error('\nErrors found:')
      errors.forEach(err => console.error(`  - ${err}`))
      process.exit(1)
    }

    console.log('✅ Registry validation passed')
    console.log(`   - ${registry.implementations.length} certified implementations`)
    console.log(`   - ${registry.pending.length} pending submissions`)
    console.log(`   - ${registry.revoked.length} revoked certifications`)

    process.exit(0)
  } catch (error) {
    if (error instanceof SyntaxError) {
      console.error('❌ Invalid JSON syntax')
      process.exit(1)
    }
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      console.error('❌ Registry file not found:', registryPath)
      process.exit(1)
    }
    throw error
  }
}

main()
