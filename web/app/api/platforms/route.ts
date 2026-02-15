import { NextResponse } from 'next/server'
import { readFileSync } from 'fs'
import { join } from 'path'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    // Resolve path to registry.json relative to the API route
    // From web/app/api/platforms/route.ts, go up to web/ then to packages/adapters/
    const registryPath = join(process.cwd(), '../packages/adapters/registry.json')

    console.log('Looking for registry at:', registryPath)
    console.log('Current working directory:', process.cwd())

    const registryContent = readFileSync(registryPath, 'utf-8')
    const registry = JSON.parse(registryContent)

    // Transform into platform config format
    const platforms = registry.adapters.map((adapter: any) => ({
      id: adapter.name,
      name: adapter.platform.name,
      website: adapter.platform.website,
      category: adapter.platform.category,
      description: adapter.coverage.data_types.join(', '),
      status: adapter.status
    }))

    console.log(`Returning ${platforms.length} platforms`)

    return NextResponse.json({ platforms })
  } catch (error) {
    console.error('Failed to load platforms:', error)
    return NextResponse.json(
      { platforms: [], error: String(error) },
      { status: 500 }
    )
  }
}
