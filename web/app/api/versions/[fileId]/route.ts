/**
 * Idiomark Version History API Routes
 *
 * GET /api/versions/:fileId - Get commit history
 * POST /api/versions/:fileId - Create commit
 */

import { NextRequest, NextResponse } from 'next/server'

// Mock data for development
const mockCommits: any[] = [
  {
    sha: 'a1b2c3d4e5f6789012345678901234567890abcd',
    shortSha: 'a1b2c3d',
    message: 'Initial personality extraction from Twitter data',
    author: { name: 'System', email: 'system@idiomark.protocol' },
    timestamp: '2026-01-15T10:30:00.000Z'
  },
  {
    sha: 'b2c3d4e5f6789012345678901234567890abcdef',
    shortSha: 'b2c3d4e',
    message: 'Add GitHub contribution patterns',
    author: { name: 'System', email: 'system@idiomark.protocol' },
    timestamp: '2026-01-16T14:22:00.000Z'
  },
  {
    sha: 'c3d4e5f678901234567890123456789012345678',
    shortSha: 'c3d4e5f',
    message: 'Update communication style analysis',
    author: { name: 'System', email: 'system@idiomark.protocol' },
    timestamp: '2026-01-17T09:15:00.000Z'
  },
  {
    sha: 'd4e5f6789012345678901234567890123456789a',
    shortSha: 'd4e5f67',
    message: 'Merge Reddit engagement data',
    author: { name: 'System', email: 'system@idiomark.protocol' },
    timestamp: '2026-01-18T16:45:00.000Z'
  },
  {
    sha: 'e5f67890123456789012345678901234567890ab',
    shortSha: 'e5f6789',
    message: 'Refine personality trait weights',
    author: { name: 'System', email: 'system@idiomark.protocol' },
    timestamp: '2026-01-19T11:30:00.000Z'
  }
]

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ fileId: string }> }
): Promise<NextResponse> {
  try {
    const { fileId } = await params
    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = parseInt(searchParams.get('offset') || '0')
    const order = searchParams.get('order') || 'desc'

    // In production, this would query the versioning package
    // For now, return mock data
    let history = [...mockCommits]
    if (order === 'desc') {
      history.reverse()
    }

    const paginatedHistory = history.slice(offset, offset + limit)

    return NextResponse.json(paginatedHistory)
  } catch (error) {
    return NextResponse.json({
      error: 'Failed to get history',
      message: (error as Error).message
    }, { status: 500 })
  }
}
