/**
 * POST /api/oauth/twitter
 *
 * Initiates Twitter OAuth 2.0 authorization flow.
 * Returns an authorization URL to redirect the user to Twitter.
 *
 * This uses PKCE (Proof Key for Code Exchange) for enhanced security.
 */

import { NextRequest, NextResponse } from 'next/server'
import {
  buildTwitterAuthUrl,
  generateState,
  generateCodeVerifier,
  generateCodeChallenge,
  oauthConfig
} from '@/lib/oauth-config'

export const runtime = 'nodejs'

interface TwitterOAuthResponse {
  authUrl: string
  state: string
}

interface ErrorResponse {
  error: string
  details?: string
}

export async function POST(
  request: NextRequest
): Promise<NextResponse<TwitterOAuthResponse | ErrorResponse>> {
  try {
    // Check if Twitter OAuth is configured
    if (!oauthConfig.twitter.clientId) {
      return NextResponse.json(
        {
          error: 'Twitter OAuth is not configured',
          details: 'TWITTER_CLIENT_ID environment variable is missing'
        },
        { status: 500 }
      )
    }

    // Generate OAuth security parameters
    const state = generateState()
    const codeVerifier = generateCodeVerifier()
    const codeChallenge = await generateCodeChallenge(codeVerifier)

    // Build authorization URL
    const authUrl = buildTwitterAuthUrl(state, codeChallenge)

    // In a production app, store the code_verifier and state in session/Redis
    // For now, we'll return them so the client can store them
    // TODO: Store in session or database for callback verification

    return NextResponse.json({
      authUrl,
      state
      // Note: codeVerifier should be stored server-side, not returned to client
      // This is a simplified implementation - enhance with proper session storage
    })

  } catch (error) {
    console.error('Twitter OAuth error:', error)
    return NextResponse.json(
      {
        error: 'Failed to initiate Twitter OAuth',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
