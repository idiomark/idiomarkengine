import { NextResponse } from 'next/server'
import { readFile } from 'fs/promises'
import { join } from 'path'

export const dynamic = 'force-dynamic'

/**
 * GET /api/docs/[slug]
 * Serve markdown documentation files from docs-site
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params

    // Map slugs to actual file names
    const fileMap: Record<string, string> = {
      'prd': 'prd.md',
      'adapter-framework': 'adapter-framework.md',
      'spec': 'spec.md',
      'quickstart': 'quickstart.md',
      'intro': 'intro.md',
      'adapters': 'adapters.md',
      'cli': 'cli.md',
      'format': 'format.md'
    }

    const fileName = fileMap[slug]
    if (!fileName) {
      console.log('[Docs API] File not found for slug:', slug)
      return NextResponse.json(
        { error: 'Document not found' },
        { status: 404 }
      )
    }

    // Read markdown file from docs-site (using absolute path from project root)
    // Project root is parent of both web/ and docs-site/
    const projectRoot = join(process.cwd(), '../')
    const docsPath = join(projectRoot, 'docs-site/docs', fileName)

    console.log('[Docs API] Reading file:', docsPath)

    const content = await readFile(docsPath, 'utf-8')

    console.log('[Docs API] Successfully loaded, content length:', content.length)

    return NextResponse.json({
      slug,
      title: slug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
      content
    })
  } catch (error) {
    console.error('[Docs API] Failed to load doc:', error)
    return NextResponse.json(
      { error: 'Failed to load document' },
      { status: 500 }
    )
  }
}
