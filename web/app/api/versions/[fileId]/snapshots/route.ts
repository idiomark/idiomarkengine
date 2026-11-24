/**
 * Idiomark Version History API Routes
 *
 * GET /api/versions/:fileId/snapshots - List snapshots
 */

import { NextRequest, NextResponse } from 'next/server'

const mockSnapshots = [
  {
    id: 'snap_001',
    name: 'Before GitHub integration',
    sha: 'a1b2c3d4e5f6789012345678901234567890abcd',
    createdAt: '2026-01-15T10:00:00.000Z',
    description: 'Clean state before adding GitHub data'
  },
  {
    id: 'snap_002',
    name: 'Stable personality v1',
    sha: 'c3d4e5f678901234567890123456789012345678',
    createdAt: '2026-01-17T12:00:00.000Z',
    description: 'First stable personality profile'
  },
  {
    id: 'snap_003',
    name: 'Post Reddit merge',
    sha: 'e5f67890123456789012345678901234567890ab',
    createdAt: '2026-01-18T16:00:00.000Z',
    description: 'After merging Reddit engagement patterns'
  }
]

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ fileId: string }> }
): Promise<NextResponse> {
  try {
    return NextResponse.json(mockSnapshots)
  } catch (error) {
    return NextResponse.json({
      error: 'Failed to list snapshots',
      message: (error as Error).message
    }, { status: 500 })
  }
}
