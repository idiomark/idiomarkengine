/**
 * Idiomark Version History API Routes
 *
 * POST /api/versions/:fileId/branch - Create branch
 */

import { NextRequest, NextResponse } from 'next/server'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ fileId: string }> }
): Promise<NextResponse> {
  try {
    const { fileId } = await params
    const body = await request.json()
    const name = body?.name
    const from = body?.from

    if (!name) {
      return NextResponse.json({
        error: 'Branch name is required'
      }, { status: 400 })
    }

    // In production, this would create actual branch
    const branch = {
      name,
      sha: from || 'e5f67890123456789012345678901234567890ab',
      createdAt: new Date().toISOString(),
      isDefault: false
    }

    return NextResponse.json(branch)
  } catch (error) {
    return NextResponse.json({
      error: 'Failed to create branch',
      message: (error as Error).message
    }, { status: 500 })
  }
}
