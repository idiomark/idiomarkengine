/**
 * Idiomark Version History API Routes
 *
 * DELETE /api/snapshots/:id - Delete snapshot
 */

import { NextRequest, NextResponse } from 'next/server'

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  try {
    const { id } = await params

    // In production, this would delete actual snapshot
    return NextResponse.json({
      deleted: true,
      id,
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    return NextResponse.json({
      error: 'Failed to delete snapshot',
      message: (error as Error).message
    }, { status: 500 })
  }
}
