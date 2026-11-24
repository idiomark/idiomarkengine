/**
 * Idiomark Version History API Routes
 *
 * GET /api/versions/:fileId/diff - Get diff between versions
 */

import { NextRequest, NextResponse } from 'next/server'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ fileId: string }> }
): Promise<NextResponse> {
  try {
    const { fileId } = await params
    const { searchParams } = new URL(request.url)
    const from = searchParams.get('from')
    const to = searchParams.get('to')

    if (!from || !to) {
      return NextResponse.json({
        error: 'Both from and to parameters are required'
      }, { status: 400 })
    }

    // In production, this would compute actual diff
    const diff = {
      from,
      to,
      changes: [
        {
          path: 'personality.core.openness',
          type: 'modified' as const,
          before: 0.65,
          after: 0.75
        },
        {
          path: 'personality.voice.humor',
          type: 'modified' as const,
          before: 'witty',
          after: 'dry'
        },
        {
          path: 'metadata.platforms',
          type: 'modified' as const,
          before: ['twitter'],
          after: ['twitter', 'github']
        }
      ]
    }

    return NextResponse.json(diff)
  } catch (error) {
    return NextResponse.json({
      error: 'Failed to get diff',
      message: (error as Error).message
    }, { status: 500 })
  }
}
