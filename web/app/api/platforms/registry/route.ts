import { NextResponse } from 'next/server'
import { readFile } from 'fs/promises'
import { join } from 'path'

// ============================================================================
// GET /api/platforms/registry - Get the adapter registry
// ============================================================================

export async function GET() {
  try {
    // In production, read from the actual registry file
    const registryPath = join(process.cwd(), '../packages/adapters/registry.json')

    try {
      const fileContents = await readFile(registryPath, 'utf8')
      const data = JSON.parse(fileContents)

      return NextResponse.json({
        adapters: data.adapters || [],
        version: data.version || '1.0.0',
        lastUpdated: data.lastUpdated || new Date().toISOString(),
      })
    } catch (fileError) {
      // Fallback: return mock registry if file doesn't exist
      console.warn('Registry file not found, using mock data')

      return NextResponse.json({
        version: '1.0.0',
        lastUpdated: new Date().toISOString(),
        adapters: [
          {
            id: 'github',
            platform: 'github',
            name: 'GitHub',
            author: 'an0n',
            authors: ['an0n'],
            status: 'stable',
            repository: 'https://github.com/idiomark/idiomarkengine',
            createdAt: '2024-01-15T00:00:00Z',
          },
          {
            id: 'twitter',
            platform: 'twitter',
            name: 'Twitter',
            author: 'an0n',
            authors: ['an0n'],
            status: 'stable',
            createdAt: '2024-01-18T00:00:00Z',
          },
          {
            id: 'reddit',
            platform: 'reddit',
            name: 'Reddit',
            author: 'idiomark_builder',
            authors: ['idiomark_builder'],
            status: 'beta',
            createdAt: '2024-01-20T00:00:00Z',
          },
          {
            id: 'discord',
            platform: 'discord',
            name: 'Discord',
            author: 'code_warrior',
            authors: ['code_warrior'],
            status: 'stable',
            createdAt: '2024-02-01T00:00:00Z',
          },
          {
            id: 'youtube',
            platform: 'youtube',
            name: 'YouTube',
            author: 'adapter_king',
            authors: ['adapter_king'],
            status: 'beta',
            createdAt: '2024-02-10T00:00:00Z',
          },
        ],
      })
    }
  } catch (error) {
    console.error('Error loading registry:', error)
    return NextResponse.json(
      { error: 'Failed to load registry' },
      { status: 500 }
    )
  }
}
