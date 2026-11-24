/**
 * Idiomark Version History API Routes
 *
 * GET /api/versions/:fileId/branches - List branches
 */

import { NextRequest, NextResponse } from 'next/server'

const mockBranches = [
  {
    name: 'main',
    sha: 'e5f67890123456789012345678901234567890ab',
    createdAt: '2026-01-15T10:00:00.000Z',
    lastCommit: 'Refine personality trait weights',
    isDefault: true
  },
  {
    name: 'feature/github-integration',
    sha: 'd4e5f6789012345678901234567890123456789a',
    createdAt: '2026-01-16T14:00:00.000Z',
    lastCommit: 'Add GitHub contribution patterns',
    isDefault: false
  },
  {
    name: 'experiment/personality-v2',
    sha: 'c3d4e5f678901234567890123456789012345678',
    createdAt: '2026-01-17T09:00:00.000Z',
    lastCommit: 'Update communication style analysis',
    isDefault: false
  }
]

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ fileId: string }> }
): Promise<NextResponse> {
  try {
    return NextResponse.json(mockBranches)
  } catch (error) {
    return NextResponse.json({
      error: 'Failed to list branches',
      message: (error as Error).message
    }, { status: 500 })
  }
}
