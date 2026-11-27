import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { GitHubAdapter } from '../index.ts'

/**
 * Tests run entirely against a mocked global fetch — no network in CI.
 * Routes cover every endpoint fetchData() touches: profile, repos,
 * commits, issue/PR search, comment fan-out, and the discussions 404 path.
 */

const NOW = '2026-11-27T00:00:00Z'

const user = {
  id: 1,
  login: 'octocat',
  name: 'Octo Cat',
  email: null,
  bio: 'I build things',
  avatar_url: 'https://example.com/a.png',
  location: 'NYC',
  blog: 'https://example.com',
  company: 'Acme',
  hireable: null,
  twitter_username: null,
  public_repos: 1,
  public_gists: 0,
  followers: 10,
  following: 5,
  created_at: '2020-01-01T00:00:00Z',
  updated_at: NOW,
  type: 'User',
  site_admin: false
}

const repo = {
  id: 100,
  name: 'repo1',
  full_name: 'octocat/repo1',
  owner: { login: 'octocat', id: 1 },
  private: false,
  description: 'a repo',
  language: 'TypeScript',
  forks_count: 0,
  stargazers_count: 3,
  watchers_count: 3,
  size: 100,
  open_issues_count: 0,
  created_at: '2020-01-01T00:00:00Z',
  updated_at: NOW,
  pushed_at: NOW,
  topics: []
}

const simpleUser = {
  login: 'octocat',
  id: 1,
  avatar_url: '',
  gravatar_id: '',
  type: 'User',
  site_admin: false
}

const commit = {
  sha: 'abc123',
  node_id: 'n1',
  commit: {
    author: { name: 'Octo Cat', email: 'octocat@example.com', date: NOW },
    committer: { name: 'Octo Cat', email: 'octocat@example.com', date: NOW },
    message: 'feat: ship it',
    tree: { sha: 't1' },
    comment_count: 0
  },
  url: 'https://example.com/c',
  html_url: 'https://example.com/c',
  comments_url: 'https://example.com/c/comments',
  author: simpleUser,
  committer: simpleUser,
  parents: []
}

const issue = {
  id: 200,
  node_id: 'n2',
  number: 1,
  title: 'Bug: something broke',
  body: 'Steps to reproduce...',
  created_at: NOW,
  updated_at: NOW,
  closed_at: null,
  user: simpleUser,
  labels: [],
  state: 'open',
  locked: false,
  assignee: null,
  assignees: [],
  comments: 1,
  reactions: reactions(2),
  repository_url: 'https://api.github.com/repos/octocat/repo1'
}

const pullRequest = {
  id: 300,
  number: 2,
  state: 'open',
  title: 'Fix: the bug',
  body: 'Fixes #1',
  created_at: NOW,
  updated_at: NOW,
  closed_at: null,
  merged_at: null,
  merge_commit_sha: null,
  user: simpleUser,
  head: { label: 'octocat:fix', ref: 'fix', sha: 'abc', repo: null },
  base: { label: 'octocat:main', ref: 'main', sha: 'def', repo: repo as any },
  merged: false,
  mergeable: null,
  mergeable_state: 'unknown',
  merged_by: null,
  comments: 0,
  review_comments: 0,
  additions: 10,
  deletions: 2,
  changed_files: 1,
  reactions: reactions(1)
}

const ghComment = {
  id: 400,
  node_id: 'n4',
  body: 'I think we should do X',
  created_at: NOW,
  updated_at: NOW,
  user: simpleUser,
  reactions: reactions(0),
  html_url: 'https://example.com/comment',
  author_association: 'OWNER'
}

function reactions(total: number) {
  return {
    url: '', total_count: total, '+1': total, '-1': 0,
    laugh: 0, hooray: 0, confused: 0, heart: 0, rocket: 0, eyes: 0
  }
}

/** Route a request URL to a fixture, tracking calls. */
function makeRouter() {
  const calls: string[] = []

  const router = async (input: RequestInfo | URL): Promise<Response> => {
    const url = new URL(String(input))
    calls.push(url.pathname + url.search)
    const json = (data: unknown, status = 200) =>
      new Response(JSON.stringify(data), {
        status,
        headers: {
          'content-type': 'application/json',
          'x-ratelimit-remaining': '5000',
          'x-ratelimit-reset': String(Math.floor(Date.now() / 1000) + 3600)
        }
      })

    if (url.pathname === '/users/octocat') return json(user)
    if (url.pathname === '/users/octocat/repos') return json([repo])
    if (url.pathname === '/repos/octocat/repo1/commits') return json([commit])
    if (url.pathname === '/repos/octocat/repo1/discussions') return json({ message: 'Not Found' }, 404)
    if (url.pathname === '/repos/octocat/repo1/issues/1/comments') return json([ghComment])

    if (url.pathname === '/search/issues') {
      const q = url.searchParams.get('q') || ''
      if (q.includes('type:issue')) return json({ total_count: 1, incomplete_results: false, items: [issue] })
      if (q.includes('type:pr')) return json({ total_count: 1, incomplete_results: false, items: [pullRequest] })
      if (q.includes('commenter:')) return json({ total_count: 1, incomplete_results: false, items: [issue] })
    }

    if (url.pathname === '/user') {
      // authenticate() with no username hits /user
      return json(user)
    }

    return json({ message: 'Not Found' }, 404)
  }

  return { router, calls }
}

describe('GitHubAdapter', () => {
  let restore: () => void

  beforeEach(() => {
    const { router } = makeRouter()
    restore = () => vi.unstubAllGlobals()
    vi.stubGlobal('fetch', vi.fn(router))
  })

  afterEach(() => {
    restore()
    vi.restoreAllMocks()
  })

  it('implements the PlatformAdapter interface surface', () => {
    const adapter = new GitHubAdapter({ token: 't', username: 'octocat' })
    expect(adapter.name).toBe('github')
    expect(typeof adapter.authenticate).toBe('function')
    expect(typeof adapter.fetchData).toBe('function')
    expect(typeof adapter.normalize).toBe('function')
  })

  it('sends the token as an Authorization header', async () => {
    const adapter = new GitHubAdapter({ token: 'gh_test_token', username: 'octocat' })
    await adapter.authenticate()
    // fetch called with headers containing Authorization
    const fetchMock = vi.mocked(globalThis.fetch)
    const init = fetchMock.mock.calls[0][1] as RequestInit | undefined
    expect((init?.headers as Record<string, string>)['Authorization']).toBe('token gh_test_token')
  })

  it('authenticate() returns true and resolves the username', async () => {
    const adapter = new GitHubAdapter({ token: 't' })
    expect(await adapter.authenticate()).toBe(true)
    expect(adapter['auth'].username).toBe('octocat')
    expect(adapter['userData']?.bio).toBe('I build things')
  })

  it('authenticate() returns false on auth failure', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('{}', { status: 401 })))
    const adapter = new GitHubAdapter({ token: 'bad' })
    expect(await adapter.authenticate()).toBe(false)
  })

  it('fetchData() collects content from profile, commits, issues, PRs and comments', async () => {
    const adapter = new GitHubAdapter({ token: 't', username: 'octocat' })
    const content = await adapter.fetchData({ limit: 50 })
    const types = content.map(c => c.type)
    expect(types).toContain('profile')
    expect(types).toContain('commit')
    expect(types).toContain('issue')
    expect(types).toContain('pull_request')
    expect(types).toContain('comment')
    // discussions endpoint 404s in the mock — adapter must skip, not throw
    expect(types).not.toContain('discussion')
    // every item carries non-empty text and a created_at timestamp
    for (const item of content) {
      expect(typeof item.text).toBe('string')
      expect(item.text.length).toBeGreaterThan(0)
      expect(item.created_at).toBeTruthy()
    }
  })

  it('fetchData() throws when authentication fails', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('{}', { status: 401 })))
    const adapter = new GitHubAdapter({ token: 'bad' })
    await expect(adapter.fetchData()).rejects.toThrow('authentication failed')
  })

  describe('normalize()', () => {
    const adapter = new GitHubAdapter({ token: 't', username: 'octocat' })

    it('maps authored content (profile, commit, issue, PR) to type "post"', () => {
      for (const raw of [
        { id: 'p1', type: 'profile', text: 'bio', created_at: NOW, author: { id: '1', username: 'octocat', name: 'Octo' } },
        { id: 'c1', type: 'commit', text: 'msg', created_at: NOW, author: { id: '1', username: 'octocat', name: 'Octo' } },
        { id: 'i1', type: 'issue', text: 'bug', created_at: NOW, author: { id: '1', username: 'octocat', name: 'Octo' } },
        { id: 'pr1', type: 'pull_request', text: 'fix', created_at: NOW, author: { id: '1', username: 'octocat', name: 'Octo' } }
      ]) {
        const n = adapter.normalize(raw as any)
        expect(n.type).toBe('post')
      }
    })

    it('maps comments to type "comment"', () => {
      const n = adapter.normalize({
        id: 'cm1', type: 'comment', text: 'nice', created_at: NOW,
        author: { id: '1', username: 'octocat', name: 'Octo' }
      } as any)
      expect(n.type).toBe('comment')
    })

    it('produces the full NormalizedContent contract consumed by IdiomarkExtractor.extractFromContent()', () => {
      const n = adapter.normalize({
        id: 'c1', type: 'commit', text: 'feat: ship it', created_at: NOW,
        author: { id: '1', username: 'octocat', name: 'Octo Cat' },
        metrics: { likes: 3 }
      } as any)
      expect(n.id).toBe('c1')
      expect(n.platform).toBe('github')
      expect(n.text).toBe('feat: ship it')
      expect(n.timestamp).toBe(NOW)
      expect(n.author).toEqual({ id: '1', username: 'octocat', name: 'Octo Cat' })
      expect(n.metrics).toEqual({ likes: 3 })
      expect(n.raw).toBeTruthy()
    })
  })

  it('extractRawText() returns plain strings and source kinds', async () => {
    const adapter = new GitHubAdapter({ token: 't', username: 'octocat' })
    const out = await adapter.extractRawText({ limit: 50 })
    expect(out.rawContent.length).toBeGreaterThan(0)
    expect(out.metadata.sampleSize).toBe(out.rawContent.length)
    expect(out.metadata.sources).toContain('commit')
    expect(out.metadata.timeframe.from).toBeTruthy()
  })
})
