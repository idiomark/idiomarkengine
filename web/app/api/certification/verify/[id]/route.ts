import { NextRequest, NextResponse } from 'next/server'
import { readFile } from 'fs/promises'
import { join } from 'path'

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
  implementations: RegistryEntry[]
  pending: RegistryEntry[]
  revoked: RegistryEntry[]
}

async function getRegistry(): Promise<Registry> {
  try {
    const content = await readFile(join(process.cwd(), '..', 'certification', 'registry.json'), 'utf-8')
    const data = JSON.parse(content)
    return {
      implementations: data.implementations || [],
      pending: data.pending || [],
      revoked: data.revoked || []
    }
  } catch {
    return { implementations: [], pending: [], revoked: [] }
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const id = (await params).id
  const registry = await getRegistry()

  // Check all sections
  const certified = registry.implementations.find(e => e.id === id)
  if (certified) {
    return NextResponse.json({
      found: true,
      status: 'certified',
      ...certified
    })
  }

  const pending = registry.pending.find(e => e.id === id)
  if (pending) {
    return NextResponse.json({
      found: true,
      status: 'pending',
      ...pending
    })
  }

  const revoked = registry.revoked.find(e => e.id === id)
  if (revoked) {
    return NextResponse.json({
      found: true,
      status: 'revoked',
      ...revoked
    })
  }

  return NextResponse.json({
    found: false,
    status: 'not-found',
    error: 'Implementation not found in registry'
  }, { status: 404 })
}
