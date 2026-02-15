import { NextRequest, NextResponse } from 'next/server'
import { promises as fs } from 'fs'
import path from 'path'

export const runtime = 'nodejs'

/** Safe root directory for PCP files */
const PCP_ROOT = path.resolve(process.cwd(), '.pcp')

/** Allowed file extensions */
const ALLOWED_EXTENSIONS = ['.pcp.json', '.pcp']

/**
 * Read a PCP file from disk
 * GET /api/pcp/read?path=path/to/file.pcp.json
 *
 * Security: path is resolved against a fixed root directory and validated
 * to prevent path traversal attacks.
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const filePath = searchParams.get('path')

  if (!filePath) {
    return NextResponse.json(
      { error: 'No file path specified' },
      { status: 400 }
    )
  }

  // Reject path traversal sequences early
  if (filePath.includes('..') || path.isAbsolute(filePath)) {
    return NextResponse.json(
      { error: 'Invalid file path' },
      { status: 400 }
    )
  }

  // Validate file extension
  const hasValidExtension = ALLOWED_EXTENSIONS.some(ext => filePath.endsWith(ext))
  if (!hasValidExtension) {
    return NextResponse.json(
      { error: 'Only .pcp.json and .pcp files are allowed' },
      { status: 400 }
    )
  }

  // Resolve and verify the path stays within PCP_ROOT
  const resolvedPath = path.resolve(PCP_ROOT, filePath)
  if (!resolvedPath.startsWith(PCP_ROOT + path.sep) && resolvedPath !== PCP_ROOT) {
    return NextResponse.json(
      { error: 'Invalid file path' },
      { status: 400 }
    )
  }

  try {
    const content = await fs.readFile(resolvedPath, 'utf-8')
    const pcpFile = JSON.parse(content)

    return NextResponse.json({
      pcpFile,
      hasApiProvider: !!(process.env.ANTHROPIC_API_KEY || process.env.OPENAI_API_KEY)
    })
  } catch (error) {
    const isNotFound = (error as NodeJS.ErrnoException).code === 'ENOENT'
    return NextResponse.json(
      { error: isNotFound ? 'PCP file not found' : 'Failed to read PCP file' },
      { status: isNotFound ? 404 : 500 }
    )
  }
}
