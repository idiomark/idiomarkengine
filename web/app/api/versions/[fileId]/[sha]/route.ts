/**
 * Idiomark Version History API Routes
 *
 * GET /api/versions/:fileId/:sha - Get specific version
 */

import { NextRequest, NextResponse } from 'next/server'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ fileId: string; sha: string }> }
): Promise<NextResponse> {
  try {
    const { fileId, sha } = await params

    // In production, this would fetch the actual version from storage
    const version = {
      sha,
      shortSha: sha.substring(0, 7),
      message: 'Personality snapshot',
      author: { name: 'System', email: 'system@idiomark.protocol' },
      timestamp: new Date().toISOString(),
      file: {
        id: fileId,
        idiomark: '1.0.0',
        personality: {
          core: {
            openness: 0.75,
            conscientiousness: 0.68,
            extraversion: 0.52,
            agreeableness: 0.61,
            neuroticism: 0.45
          },
          voice: {
            tone: 'analytical',
            formality: 'moderate',
            humor: 'dry',
            emojiUsage: 'selective'
          }
        },
        metadata: {
          version: '1.0.0',
          createdAt: new Date().toISOString(),
          platforms: ['twitter', 'github']
        }
      }
    }

    return NextResponse.json(version)
  } catch (error) {
    return NextResponse.json({
      error: 'Failed to get version',
      message: (error as Error).message
    }, { status: 500 })
  }
}
