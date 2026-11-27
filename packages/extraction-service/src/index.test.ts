import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createApp } from './app.ts'
import { exchangeAuthCode } from './oauth.ts'
import { extractProfile } from './extract.ts'
import type { IdiomarkFile } from '@idiomark/core'

/**
 * Contract tests for the frozen extraction API. No network: platform
 * exchanges/extraction are injected as fakes; the one pipeline test mocks
 * global fetch for OAuth + adapter API traffic.
 */

interface JobView {
  status: string
  profile?: { idiomark?: string }
  error?: string
}

async function waitForStatus(
  app: ReturnType<typeof createApp>['app'],
  jobId: string,
  statuses: string[]
): Promise<JobView> {
  for (let i = 0; i < 100; i++) {
    const res = await app.request(`/v1/extract/${jobId}`)
    const body = (await res.json()) as JobView
    if (statuses.includes(body.status)) return body
    await new Promise(r => setTimeout(r, 5))
  }
  throw new Error(`Job ${jobId} never reached ${statuses.join('/')}`)
}

describe('extraction service contract', () => {
  it('boots and answers /healthz with zero env vars set', async () => {
    const { app } = createApp()
    const res = await app.request('/healthz')
    expect(res.status).toBe(200)
    expect(await res.text()).toBe('ok')
  })

  it('POST /v1/extract returns a jobId', async () => {
    const { app } = createApp({
      exchange: async () => 'token',
      extract: async () => ({ idiomark: '1.0.0' }) as unknown as IdiomarkFile
    })
    const res = await app.request('/v1/extract', {
      method: 'POST',
      body: JSON.stringify({ platform: 'github', authCode: 'code123' })
    })
    expect(res.status).toBe(200)
    const body = (await res.json()) as { jobId: string }
    expect(typeof body.jobId).toBe('string')
    expect(body.jobId.length).toBeGreaterThan(0)
  })

  it('rejects platform x with deferred', async () => {
    const { app } = createApp()
    const res = await app.request('/v1/extract', {
      method: 'POST',
      body: JSON.stringify({ platform: 'x', authCode: 'code123' })
    })
    expect(res.status).toBe(400)
    expect(((await res.json()) as { error: string }).error).toBe('deferred')
  })

  it('rejects unsupported platforms', async () => {
    const { app } = createApp()
    for (const platform of ['twitter', null, undefined, 42]) {
      const res = await app.request('/v1/extract', {
        method: 'POST',
        body: JSON.stringify({ platform, authCode: 'code123' })
      })
      expect(res.status).toBe(400)
    }
  })

  it('rejects missing/empty authCode', async () => {
    const { app } = createApp()
    for (const authCode of [undefined, '', 123]) {
      const res = await app.request('/v1/extract', {
        method: 'POST',
        body: JSON.stringify({ platform: 'github', authCode })
      })
      expect(res.status).toBe(400)
    }
  })

  it('rejects malformed JSON bodies', async () => {
    const { app } = createApp()
    const res = await app.request('/v1/extract', { method: 'POST', body: 'not json' })
    expect(res.status).toBe(400)
    expect(((await res.json()) as { error: string }).error).toBe('Invalid JSON body')
  })

  it('job transitions queued/running -> done and GET returns the profile', async () => {
    const { app } = createApp({
      exchange: async () => 'token',
      extract: async () => ({ idiomark: '1.0.0', personality: { voice: {} } }) as unknown as IdiomarkFile
    })
    const { jobId } = (await (
      await app.request('/v1/extract', {
        method: 'POST',
        body: JSON.stringify({ platform: 'reddit', authCode: 'code' })
      })
    ).json()) as { jobId: string }

    const final = await waitForStatus(app, jobId, ['done', 'error'])
    expect(final.status).toBe('done')
    expect(final.profile?.idiomark).toBe('1.0.0')
    expect(final.error).toBeUndefined()
  })

  it('job errors with a clear message when extraction throws', async () => {
    const { app } = createApp({
      exchange: async () => 'token',
      extract: async () => {
        throw new Error('github authentication failed — the access token was rejected')
      }
    })
    const { jobId } = (await (
      await app.request('/v1/extract', {
        method: 'POST',
        body: JSON.stringify({ platform: 'github', authCode: 'code' })
      })
    ).json()) as { jobId: string }

    const final = await waitForStatus(app, jobId, ['done', 'error'])
    expect(final.status).toBe('error')
    expect(final.error).toContain('access token was rejected')
    expect(final.profile).toBeUndefined()
  })

  it('missing OAuth creds -> job error naming the env vars; service still boots', async () => {
    delete process.env.GITHUB_OAUTH_CLIENT_ID
    delete process.env.GITHUB_OAUTH_CLIENT_SECRET
    const { app } = createApp() // real oauth impl, no creds
    const res = await app.request('/healthz')
    expect(res.status).toBe(200)

    const { jobId } = (await (
      await app.request('/v1/extract', {
        method: 'POST',
        body: JSON.stringify({ platform: 'github', authCode: 'code' })
      })
    ).json()) as { jobId: string }
    const final = await waitForStatus(app, jobId, ['done', 'error'])
    expect(final.status).toBe('error')
    expect(final.error).toContain('GITHUB_OAUTH_CLIENT_ID')
  })

  it('GET unknown jobId -> 404', async () => {
    const { app } = createApp()
    const res = await app.request('/v1/extract/does-not-exist')
    expect(res.status).toBe(404)
  })
})

describe('oauth exchange (mocked fetch)', () => {
  beforeEach(() => {
    process.env.GITHUB_OAUTH_CLIENT_ID = 'gh_id'
    process.env.GITHUB_OAUTH_CLIENT_SECRET = 'gh_secret'
    process.env.REDDIT_OAUTH_CLIENT_ID = 'rd_id'
    process.env.REDDIT_OAUTH_CLIENT_SECRET = 'rd_secret'
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    delete process.env.GITHUB_OAUTH_CLIENT_ID
    delete process.env.GITHUB_OAUTH_CLIENT_SECRET
    delete process.env.REDDIT_OAUTH_CLIENT_ID
    delete process.env.REDDIT_OAUTH_CLIENT_SECRET
  })

  it('github: posts client credentials + code, returns access_token', async () => {
    const fetchMock = vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
      expect(String(input)).toBe('https://github.com/login/oauth/access_token')
      const body = JSON.parse(String(init?.body))
      expect(body.client_id).toBe('gh_id')
      expect(body.client_secret).toBe('gh_secret')
      expect(body.code).toBe('abc')
      return new Response(JSON.stringify({ access_token: 'gho_token' }), { status: 200 })
    })
    vi.stubGlobal('fetch', fetchMock)
    expect(await exchangeAuthCode('github', 'abc')).toBe('gho_token')
  })

  it('reddit: basic-auth token exchange returns access_token', async () => {
    const fetchMock = vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
      expect(String(input)).toBe('https://www.reddit.com/api/v1/access_token')
      const headers = init?.headers as Record<string, string>
      expect(headers['Authorization']).toBe(
        `Basic ${Buffer.from('rd_id:rd_secret').toString('base64')}`
      )
      expect(String(init?.body)).toContain('grant_type=authorization_code')
      return new Response(JSON.stringify({ access_token: 'rd_token' }), { status: 200 })
    })
    vi.stubGlobal('fetch', fetchMock)
    expect(await exchangeAuthCode('reddit', 'abc')).toBe('rd_token')
  })

  it('surfaces provider errors as a thrown message', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ error: 'bad_verification_code' }), { status: 200 })))
    await expect(exchangeAuthCode('github', 'bad')).rejects.toThrow('bad_verification_code')
  })
})

describe('extraction pipeline (mocked fetch, real core)', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('adapter fetch -> normalize -> core extractFromContent -> schema-shaped v1 file', async () => {
    const NOW = '2026-11-27T00:00:00Z'
    const simpleUser = { login: 'octocat', id: 1, avatar_url: '', gravatar_id: '', type: 'User', site_admin: false }
    const fetchMock = vi.fn(async (input: string | URL | Request): Promise<Response> => {
      const url = new URL(String(input))
      const json = (data: unknown) =>
        new Response(JSON.stringify(data), {
          status: 200,
          headers: { 'content-type': 'application/json', 'x-ratelimit-remaining': '5000', 'x-ratelimit-reset': '9999999999' }
        })
      if (url.pathname === '/user') {
        return json({ id: 1, login: 'octocat', name: 'Octo', email: null, bio: 'builder', avatar_url: '', location: null, blog: null, company: null, hireable: null, twitter_username: null, public_repos: 1, public_gists: 0, followers: 1, following: 1, created_at: NOW, updated_at: NOW, type: 'User', site_admin: false })
      }
      if (url.pathname === '/users/octocat/repos') {
        return json([{ id: 1, name: 'r', full_name: 'octocat/r', owner: { login: 'octocat', id: 1 }, private: false, description: null, language: 'TS', forks_count: 0, stargazers_count: 0, watchers_count: 0, size: 1, open_issues_count: 0, created_at: NOW, updated_at: NOW, pushed_at: NOW, topics: [] }])
      }
      if (url.pathname.startsWith('/repos/octocat/r/commits')) {
        return json([{ sha: 'a1', node_id: 'n', commit: { author: { name: 'Octo', email: 'o@e.com', date: NOW }, committer: { name: 'Octo', email: 'o@e.com', date: NOW }, message: 'feat: build the thing', tree: { sha: 't' }, comment_count: 0 }, url: '', html_url: '', comments_url: '', author: simpleUser, committer: simpleUser, parents: [] }])
      }
      if (url.pathname === '/search/issues') {
        return json({ total_count: 0, incomplete_results: false, items: [] })
      }
      if (url.pathname === '/repos/octocat/r/discussions') {
        return new Response('{}', { status: 404 })
      }
      return new Response('{}', { status: 404 })
    })
    vi.stubGlobal('fetch', fetchMock)

    const profile = await extractProfile('github', 'gho_token')
    expect(profile.idiomark).toMatch(/^1\.\d+\.\d+/)
    expect(profile.id).toMatch(/^idiomark_[a-zA-Z0-9_-]+$/)
    expect(profile.created).toBeTruthy()
    expect(profile.updated).toBeTruthy()
    expect(profile.metadata.entity.sources).toContain('github')
    expect(profile.metadata.extraction.sample_size).toBeGreaterThanOrEqual(1)
    expect(profile.personality.voice.tone.primary).toBeTruthy()
    expect(typeof profile.personality.patterns.sentence_length.mean).toBe('number')
    expect(profile.personality.knowledge.topics.primary).toBeDefined()
  })
})
