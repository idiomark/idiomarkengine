import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { RedditAdapter } from '../index.ts'

/**
 * Tests run entirely against a mocked global fetch — no network in CI.
 * Routes cover every endpoint fetchData() touches: /api/v1/me, submitted,
 * comments, subscribed subreddits, and upvoted.
 */

const NOW_SEC = Math.floor(Date.now() / 1000)

const redditUser = {
  id: '1a2b',
  name: 'spez',
  created_utc: 1600000000,
  link_karma: 100,
  comment_karma: 500,
  awardee_karma: 0,
  awarder_karma: 0,
  total_karma: 600,
  subreddit_karma: {},
  has_verified_email: true,
  is_gold: false,
  is_mod: false,
  has_subscribed: false,
  snoovatar_size: null,
  coins: 0,
  over_18: false
}

const post = {
  id: 'p1',
  title: 'What is your favorite editor?',
  author: 'spez',
  created_utc: NOW_SEC - 3600,
  subreddit: 'programming',
  selftext: 'I have been using vim for years...',
  selftext_html: null,
  url: 'https://reddit.com/r/programming/p1',
  permalink: '/r/programming/p1',
  ups: 10,
  downs: 0,
  upvote_ratio: 0.95,
  score: 10,
  num_comments: 3,
  over_18: false,
  spoiler: false,
  locked: false,
  distinguished: null,
  stickied: false,
  gilded: 0,
  post_hint: null,
  link_flair_text: null,
  link_flair_css_class: null
}

const comment = {
  id: 'c1',
  author: 'spez',
  body: 'Honestly vim bindings changed how I think about text.',
  body_html: '<div>vim</div>',
  created_utc: NOW_SEC - 1800,
  subreddit: 'programming',
  parent_id: 't3_p1',
  link_id: 't3_p1',
  score: 5,
  ups: 5,
  downs: 0,
  controversiality: 0,
  depth: 1,
  is_submitter: false,
  edited: false,
  distinguished: null,
  stickied: false,
  replies: '',
  gilded: 0,
  collapsed: false,
  collapsed_because_crowd_control: null
}

const subreddit = {
  id: 's1',
  display_name: 'programming',
  title: 'Programming',
  description: 'all about code',
  subscribers: 5000000,
  created_utc: 1200000000,
  over18: false,
  public_description: 'all about code',
  user_is_subscriber: true
}

const listing = (children: unknown[]) => ({
  kind: 'Listing',
  data: { modhash: null, dist: children.length, children: children.map(d => ({ kind: 't3', data: d })), after: null, before: null }
})

function makeRouter() {
  const calls: string[] = []

  const router = async (input: RequestInfo | URL): Promise<Response> => {
    const url = new URL(String(input))
    calls.push(url.pathname)
    const json = (data: unknown, status = 200) =>
      new Response(JSON.stringify(data), {
        status,
        headers: {
          'content-type': 'application/json',
          'x-ratelimit-remaining': '59',
          'x-ratelimit-used': '1',
          'x-ratelimit-reset': '60'
        }
      })

    if (url.pathname === '/api/v1/me') return json(redditUser)
    if (url.pathname === '/user/spez/submitted') return json(listing([post]))
    if (url.pathname === '/user/spez/comments') return json(listing([comment]))
    if (url.pathname === '/subreddits/mine/subscriber') return json(listing([subreddit]))
    if (url.pathname === '/user/spez/upvoted') return json(listing([]))

    return json({ message: 'Not Found', error: 404 }, 404)
  }

  return { router, calls }
}

describe('RedditAdapter', () => {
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
    const adapter = new RedditAdapter({ accessToken: 't', username: 'spez' })
    expect(adapter.name).toBe('reddit')
    expect(typeof adapter.authenticate).toBe('function')
    expect(typeof adapter.fetchData).toBe('function')
    expect(typeof adapter.normalize).toBe('function')
  })

  it('sends the access token as a Bearer header', async () => {
    const adapter = new RedditAdapter({ accessToken: 'rd_test_token', username: 'spez' })
    await adapter.fetchUserProfile()
    const fetchMock = vi.mocked(globalThis.fetch)
    const init = fetchMock.mock.calls[0][1] as RequestInit | undefined
    expect((init?.headers as Record<string, string>)['Authorization']).toBe('Bearer rd_test_token')
  })

  it('authenticate() returns true and resolves the username', async () => {
    const adapter = new RedditAdapter({ accessToken: 't' })
    expect(await adapter.authenticate()).toBe(true)
    expect(adapter['auth'].username).toBe('spez')
  })

  it('authenticate() returns false on 401', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('{}', { status: 401 })))
    const adapter = new RedditAdapter({ accessToken: 'expired' })
    expect(await adapter.authenticate()).toBe(false)
  })

  it('fetchData() collects content from profile, posts, comments, subreddits and upvoted', async () => {
    const adapter = new RedditAdapter({ accessToken: 't', username: 'spez' })
    const content = await adapter.fetchData({ limit: 50 })
    const types = content.map(c => c.type)
    expect(types).toContain('profile')
    expect(types).toContain('post')
    expect(types).toContain('comment')
    expect(types).toContain('subreddit')
    for (const item of content) {
      expect(typeof item.text).toBe('string')
      expect(item.created_at).toBeTruthy()
    }
  })

  it('fetchData() throws when authentication fails', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('{}', { status: 401 })))
    const adapter = new RedditAdapter({ accessToken: 'expired' })
    await expect(adapter.fetchData()).rejects.toThrow('authentication failed')
  })

  describe('normalize()', () => {
    const adapter = new RedditAdapter({ accessToken: 't', username: 'spez' })

    it('maps comments to type "comment"', () => {
      const n = adapter.normalize({
        id: 'c1', type: 'comment', text: 'nice', created_at: new Date().toISOString(),
        author: { id: '1a2b', username: 'spez', name: 'spez' }
      } as any)
      expect(n.type).toBe('comment')
    })

    it('maps authored content (post, profile, subreddit) to type "post"', () => {
      for (const type of ['post', 'profile', 'subreddit']) {
        const n = adapter.normalize({
          id: 'x1', type, text: 'body', created_at: new Date().toISOString(),
          author: { id: '1a2b', username: 'spez', name: 'spez' }
        } as any)
        expect(n.type).toBe('post')
      }
    })

    it('produces the full NormalizedContent contract consumed by IdiomarkExtractor.extractFromContent()', () => {
      const n = adapter.normalize({
        id: 'p1', type: 'post', text: 'favorite editor?', created_at: new Date().toISOString(),
        author: { id: '1a2b', username: 'spez', name: 'spez' },
        metrics: { likes: 10 }
      } as any)
      expect(n.id).toBe('p1')
      expect(n.platform).toBe('reddit')
      expect(n.text).toBe('favorite editor?')
      expect(n.timestamp).toBeTruthy()
      expect(n.author).toEqual({ id: '1a2b', username: 'spez', name: 'spez' })
      expect(n.metrics).toEqual({ likes: 10 })
      expect(n.raw).toBeTruthy()
    })
  })

  it('extractRawText() returns plain strings and source kinds', async () => {
    const adapter = new RedditAdapter({ accessToken: 't', username: 'spez' })
    const out = await adapter.extractRawText({ limit: 50 })
    expect(out.rawContent.length).toBeGreaterThan(0)
    expect(out.metadata.sampleSize).toBe(out.rawContent.length)
    expect(out.metadata.sources).toContain('post')
    expect(out.metadata.sources).toContain('comment')
  })
})
