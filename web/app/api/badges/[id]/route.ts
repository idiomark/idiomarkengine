import { NextRequest, NextResponse } from 'next/server'
import { readFile } from 'fs/promises'
import { join } from 'path'

const REGISTRY_PATH = join(process.cwd(), '..', 'certification', 'registry.json')

interface RegistryEntry {
  id: string
  name: string
  language: string
  repository: string
  package: string
  certification: {
    level: 'bronze' | 'silver' | 'gold' | 'official'
    version: string
    date: string
    vectorsPassed: number
    vectorsTotal: number
  }
  maintainer: {
    name: string
    contact: string
  }
}

interface Registry {
  version: string
  lastUpdated: string
  implementations: RegistryEntry[]
  pending: RegistryEntry[]
  revoked: RegistryEntry[]
}

async function getRegistry(): Promise<Registry> {
  try {
    const content = await readFile(REGISTRY_PATH, 'utf-8')
    return JSON.parse(content)
  } catch {
    return {
      version: '1.0.0',
      lastUpdated: new Date().toISOString(),
      implementations: [],
      pending: [],
      revoked: []
    }
  }
}

function findImplementation(registry: Registry, id: string): RegistryEntry | null {
  const all = [...registry.implementations, ...registry.pending, ...registry.revoked]
  return all.find(impl => impl.id === id) || null
}

function getStatusColor(level: string, isRevoked: boolean): string {
  if (isRevoked) return '#ef4444'
  const colors = {
    bronze: '#cd7f32',
    silver: '#c0c0c0',
    gold: '#ffd700',
    official: '#8b5cf6'
  }
  return colors[level as keyof typeof colors] || '#6b7280'
}

function generateSVG(
  implementation: RegistryEntry,
  isRevoked: boolean
): string {
  const { name, certification, maintainer } = implementation
  const level = certification.level.toUpperCase()
  const statusColor = getStatusColor(certification.level, isRevoked)
  const statusText = isRevoked ? 'REVOKED' : 'CERTIFIED'
  const subtext = isRevoked ? 'Certification Revoked' : `${level} Level • v${certification.version}`

  return `<svg width="240" height="70" viewBox="0 0 240 70" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:${statusColor}"/>
      <stop offset="100%" style="stop-color:${statusColor}dd"/>
    </linearGradient>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="2" stdDeviation="2" flood-opacity="0.2"/>
    </filter>
  </defs>

  <rect x="1" y="1" width="238" height="68" rx="10" fill="#0f0f1a" stroke="${statusColor}" stroke-width="2" filter="url(#shadow)"/>

  ${!isRevoked ? `<circle cx="30" cy="35" r="16" fill="url(#grad)"/>
  <path d="M20 35 L27 42 L40 27" stroke="#0f0f1a" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
: `<circle cx="30" cy="35" r="16" fill="#ef4444"/>
  <path d="M23 28 L37 42 M37 28 L23 42" stroke="#0f0f1a" stroke-width="3" fill="none" stroke-linecap="round"/>`}

  <text x="56" y="24" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="9" font-weight="700" fill="${statusColor}">
    ${name}
  </text>
  <text x="56" y="42" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="11" font-weight="600" fill="#e2e8f0">
    Idiomark ${statusText}
  </text>
  <text x="56" y="58" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="8" fill="#64748b">
    ${subtext}
  </text>
</svg>`
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const id = (await params).id

  // Handle static badge redirects
  if (id === 'certified-bronze' || id === 'certified-silver' || id === 'certified-gold' || id === 'certified-official') {
    const level = id.replace('certified-', '') as 'bronze' | 'silver' | 'gold' | 'official'
    try {
      const svgPath = join(process.cwd(), 'web', 'public', 'badges', `${id}.svg`)
      const svg = await readFile(svgPath, 'utf-8')
      return new NextResponse(svg, {
        headers: {
          'Content-Type': 'image/svg+xml',
          'Cache-Control': 'public, max-age=3600'
        }
      })
    } catch {
      return NextResponse.json({ error: 'Badge not found' }, { status: 404 })
    }
  }

  // Handle dynamic implementation badges
  const registry = await getRegistry()
  const implementation = findImplementation(registry, id)

  if (!implementation) {
    // Not found badge
    const svg = `<svg width="200" height="60" viewBox="0 0 200 60" xmlns="http://www.w3.org/2000/svg">
      <rect x="1" y="1" width="198" height="58" rx="8" fill="#1a1a2e" stroke="#ef4444" stroke-width="2"/>
      <circle cx="30" cy="30" r="14" fill="#ef4444"/>
      <text x="30" y="35" text-anchor="middle" font-family="sans-serif" font-size="14" fill="#1a1a2e">?</text>
      <text x="52" y="25" font-family="sans-serif" font-size="11" font-weight="600" fill="#ef4444">Not Found</text>
      <text x="52" y="42" font-family="sans-serif" font-size="10" fill="#a0a0a0">${id}</text>
    </svg>`
    return new NextResponse(svg, {
      headers: {
        'Content-Type': 'image/svg+xml',
        'Cache-Control': 'public, max-age=300'
      }
    })
  }

  const isRevoked = registry.revoked.some(r => r.id === id)
  const svg = generateSVG(implementation, isRevoked)

  return new NextResponse(svg, {
    headers: {
      'Content-Type': 'image/svg+xml',
      'Cache-Control': 'public, max-age=600',
      'X-Idiomark-Certification': implementation.certification.level,
      'X-Idiomark-Version': implementation.certification.version
    }
  })
}
