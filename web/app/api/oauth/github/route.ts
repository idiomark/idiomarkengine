/**
 * POST /api/oauth/github
 *
 * Initiates GitHub OAuth authorization flow.
 * Returns an authorization URL to redirect the user to GitHub.
 */

import { NextRequest, NextResponse } from 'next/server'
import {
  buildGitHubAuthUrl,
  generateState,
  oauthConfig
} from '@/lib/oauth-config'

export const runtime = 'nodejs'

interface GitHubOAuthResponse {
  authUrl: string
  state: string
}

interface ErrorResponse {
  error: string
  details?: string
}

export async function POST(
  request: NextRequest
): Promise<NextResponse<GitHubOAuthResponse | ErrorResponse>> {
  try {
    // Check if GitHub OAuth is configured
    if (!oauthConfig.github.clientId) {
      return NextResponse.json(
        {
          error: 'GitHub OAuth is not configured',
          details: 'GITHUB_CLIENT_ID environment variable is missing'
        },
        { status: 500 }
      )
    }

    // Generate OAuth security parameters
    const state = generateState()

    // Build authorization URL
    const authUrl = buildGitHubAuthUrl(state)

    // In a production app, store the state in session/Redis for callback verification
    // TODO: Store in session or database for callback verification

    return NextResponse.json({
      authUrl,
      state
    })

  } catch (error) {
    console.error('GitHub OAuth error:', error)
    return NextResponse.json(
      {
        error: 'Failed to initiate GitHub OAuth',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
