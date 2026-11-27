/**
 * OAuth authorization-code exchange for the extraction service.
 *
 * Credentials are read from the environment at call time — never hardcoded,
 * never cached at module scope. The service boots and serves /healthz with
 * zero env vars set; missing credentials surface as a per-job error.
 */

export type Platform = 'github' | 'reddit'

export interface OAuthConfig {
  clientId?: string
  clientSecret?: string
}

export function getOAuthConfig(platform: Platform): OAuthConfig {
  if (platform === 'github') {
    return {
      clientId: process.env.GITHUB_OAUTH_CLIENT_ID,
      clientSecret: process.env.GITHUB_OAUTH_CLIENT_SECRET
    }
  }
  return {
    clientId: process.env.REDDIT_OAUTH_CLIENT_ID,
    clientSecret: process.env.REDDIT_OAUTH_CLIENT_SECRET
  }
}

export function missingCredentialVars(platform: Platform): string[] {
  const prefix = platform === 'github' ? 'GITHUB_OAUTH' : 'REDDIT_OAUTH'
  const config = getOAuthConfig(platform)
  const missing: string[] = []
  if (!config.clientId) missing.push(`${prefix}_CLIENT_ID`)
  if (!config.clientSecret) missing.push(`${prefix}_CLIENT_SECRET`)
  return missing
}

/**
 * Exchange an OAuth authorization code for an access token.
 * Throws with a clear message when credentials are missing or the
 * provider rejects the code.
 */
export async function exchangeAuthCode(
  platform: Platform,
  authCode: string
): Promise<string> {
  const missing = missingCredentialVars(platform)
  if (missing.length > 0) {
    throw new Error(
      `Missing OAuth credentials for ${platform}: set ${missing.join(' and ')} in the environment`
    )
  }

  const config = getOAuthConfig(platform)
  let response: Response

  if (platform === 'github') {
    response = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        client_id: config.clientId,
        client_secret: config.clientSecret,
        code: authCode
      })
    })
  } else {
    const basic = Buffer.from(`${config.clientId}:${config.clientSecret}`).toString('base64')
    const body = new URLSearchParams({
      grant_type: 'authorization_code',
      code: authCode
    })
    if (process.env.REDDIT_OAUTH_REDIRECT_URI) {
      body.set('redirect_uri', process.env.REDDIT_OAUTH_REDIRECT_URI)
    }
    response = await fetch('https://www.reddit.com/api/v1/access_token', {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${basic}`,
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': 'idiomark-extraction-service/1.0'
      },
      body: body.toString()
    })
  }

  if (!response.ok) {
    throw new Error(`${platform} OAuth token endpoint returned ${response.status}`)
  }

  const data = (await response.json()) as { access_token?: string; error?: string }
  if (!data.access_token) {
    throw new Error(
      `${platform} OAuth exchange failed${data.error ? `: ${data.error}` : ' — no access_token in response'}`
    )
  }
  return data.access_token
}
