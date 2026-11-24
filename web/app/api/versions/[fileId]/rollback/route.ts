/**
 * Idiomark Version History API Routes
 *
 * POST /api/versions/:fileId/rollback - Rollback to version
 */

import { NextRequest, NextResponse } from 'next/server'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ fileId: string }> }
): Promise<NextResponse> {
  try {
    const { fileId } = await params
    const body = await request.json()
    const sha = body?.sha
    const message = body?.message

    if (!sha) {
      return NextResponse.json({
        error: 'Target SHA is required'
      }, { status: 400 })
    }

    // In production, this would perform actual rollback
    const commit = {
      sha: `rollback_${Date.now()}`.padEnd(40, '0'),
      shortSha: `rollback_${Date.now()}`.substring(0, 7),
      message: message || `Rollback to ${sha.substring(0, 7)}`,
      author: { name: 'System', email: 'system@idiomark.protocol' },
      timestamp: new Date().toISOString()
    }

    return NextResponse.json(commit)
  } catch (error) {
    return NextResponse.json({
      error: 'Failed to rollback',
      message: (error as Error).message
    }, { status: 500 })
  }
}
