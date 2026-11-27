/**
 * Extraction service entrypoint.
 *
 * Env:
 *   PORT                        — listen port (default 4600)
 *   GITHUB_OAUTH_CLIENT_ID / GITHUB_OAUTH_CLIENT_SECRET
 *   REDDIT_OAUTH_CLIENT_ID / REDDIT_OAUTH_CLIENT_SECRET
 *   REDDIT_OAUTH_REDIRECT_URI   — optional; sent on the Reddit token exchange
 *
 * Boot does not require any of the OAuth vars; a missing pair surfaces as
 * a per-job error when that platform is requested.
 */

import { serve } from '@hono/node-server'
import { createApp } from './app'

const port = parseInt(process.env.PORT || '4600', 10)

const { app } = createApp()

serve({ fetch: app.fetch, port }, info => {
  console.log(`[extraction-service] listening on http://localhost:${info.port}`)
  const missing: string[] = []
  for (const [p, vars] of [
    ['github', ['GITHUB_OAUTH_CLIENT_ID', 'GITHUB_OAUTH_CLIENT_SECRET']],
    ['reddit', ['REDDIT_OAUTH_CLIENT_ID', 'REDDIT_OAUTH_CLIENT_SECRET']]
  ] as const) {
    for (const v of vars) {
      if (!process.env[v]) missing.push(`${p}:${v}`)
    }
  }
  if (missing.length > 0) {
    console.warn(`[extraction-service] missing OAuth env (jobs will error until set): ${missing.join(', ')}`)
  }
})
