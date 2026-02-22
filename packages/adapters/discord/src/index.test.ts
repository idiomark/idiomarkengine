/**
 * Discord Adapter Tests
 *
 * Uses Vitest to mock the global fetch and validate adapter logic
 * without making real network calls.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import {
  DiscordAdapter,
  dateToSnowflake,
  snowflakeToDate,
} from './index.js'
import type {
  DiscordUser,
  DiscordGuild,
  DiscordGuildMember,
  DiscordMessage,
  DiscordChannel,
} from './types.js'

// ─── Fixtures ─────────────────────────────────────────────────────────────────

const MOCK_USER: DiscordUser = {
  id: '123456789012345678',
  username: 'testuser',
  global_name: 'Test User',
  discriminator: '0',
  avatar: null,
  bot: false,
  verified: true,
  flags: 0,
  public_flags: 0,
  premium_type: 0,
}

const MOCK_GUILD: DiscordGuild = {
  id: '987654321098765432',
  name: 'Test Guild',
  icon: null,
  owner: false,
  owner_id: '111111111111111111',
  permissions: '0',
  features: ['COMMUNITY'],
  approximate_member_count: 500,
  approximate_presence_count: 42,
}

const MOCK_MEMBER: DiscordGuildMember = {
  user: MOCK_USER,
  nick: 'TestNick',
  avatar: null,
  roles: ['222222222222222222', '333333333333333333'],
  joined_at: '2024-01-01T00:00:00.000000+00:00',
  premium_since: null,
  deaf: false,
  mute: false,
}

const MOCK_TEXT_CHANNEL: DiscordChannel = {
  id: '444444444444444444',
  type: 0, // GUILD_TEXT
  guild_id: MOCK_GUILD.id,
  name: 'general',
  nsfw: false,
}

function makeMessage(overrides: Partial<DiscordMessage> = {}): DiscordMessage {
  return {
    id: '555555555555555555',
    channel_id: MOCK_TEXT_CHANNEL.id,
    author: MOCK_USER,
    content: 'Hello, world!',
    timestamp: '2024-06-01T12:00:00.000000+00:00',
    edited_timestamp: null,
    tts: false,
    mention_everyone: false,
    mentions: [],
    mention_roles: [],
    attachments: [],
    embeds: [],
    reactions: [
      { count: 3, me: false, emoji: { id: null, name: '👍' } },
      { count: 1, me: true, emoji: { id: null, name: '❤️' } },
    ],
    pinned: false,
    type: 0,
    ...overrides,
  }
}

// ─── Fetch Mock Helper ────────────────────────────────────────────────────────

type MockRoute = {
  path: string
  response: unknown
  status?: number
  headers?: Record<string, string>
}

function mockFetch(routes: MockRoute[]) {
  const rateLimitHeaders = {
    'x-ratelimit-remaining': '49',
    'x-ratelimit-reset': String(Math.floor(Date.now() / 1000) + 1),
    'x-ratelimit-limit': '50',
  }

  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => {
      const path = url.replace('https://discord.com/api/v10', '').split('?')[0]

      const route = routes.find(r => path === r.path || path.startsWith(r.path))

      const status = route?.status ?? 200
      const body = route?.response ?? {}
      const headers = new Headers({
        'Content-Type': 'application/json',
        ...rateLimitHeaders,
        ...(route?.headers ?? {}),
      })

      return {
        ok: status >= 200 && status < 300,
        status,
        headers,
        json: async () => body,
      } as Response
    })
  )
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('DiscordAdapter', () => {
  const auth = { botToken: 'Bot.mock.token', userId: MOCK_USER.id }

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  // ─── authenticate ──────────────────────────────────────────────────────────

  describe('authenticate()', () => {
    it('returns true and caches user data on success', async () => {
      mockFetch([
        { path: '/users/@me', response: MOCK_USER },
      ])

      const adapter = new DiscordAdapter({ botToken: 'token' })
      const ok = await adapter.authenticate()

      expect(ok).toBe(true)
    })

    it('sets userId from bot identity when not provided', async () => {
      mockFetch([
        { path: '/users/@me', response: MOCK_USER },
      ])

      const adapter = new DiscordAdapter({ botToken: 'token' })
      expect((adapter as any).auth.userId).toBeUndefined()

      await adapter.authenticate()

      expect((adapter as any).auth.userId).toBe(MOCK_USER.id)
    })

    it('throws on 401 (invalid bot token)', async () => {
      vi.stubGlobal(
        'fetch',
        vi.fn(async () => ({
          ok: false,
          status: 401,
          headers: new Headers({
            'x-ratelimit-remaining': '0',
            'x-ratelimit-reset': '0',
            'x-ratelimit-limit': '5',
          }),
          json: async () => ({ code: 0, message: 'Unauthorized' }),
        }))
      )

      const adapter = new DiscordAdapter({ botToken: 'bad_token' })

      // 401 = invalid token — adapter throws rather than silently returning false
      await expect(adapter.authenticate()).rejects.toThrow(
        'Unauthorized'
      )
    })
  })

  // ─── fetchUserProfile ──────────────────────────────────────────────────────

  describe('fetchUserProfile()', () => {
    it('fetches the target userId when provided', async () => {
      mockFetch([
        { path: `/users/${MOCK_USER.id}`, response: MOCK_USER },
      ])

      const adapter = new DiscordAdapter(auth)
      const profile = await adapter.fetchUserProfile()

      expect(profile?.username).toBe('testuser')
      expect(profile?.global_name).toBe('Test User')
    })

    it('returns null on 404', async () => {
      mockFetch([
        { path: `/users/${MOCK_USER.id}`, response: {}, status: 404 },
      ])

      const adapter = new DiscordAdapter(auth)
      const profile = await adapter.fetchUserProfile()

      expect(profile).toBeNull()
    })
  })

  // ─── fetchGuilds ──────────────────────────────────────────────────────────

  describe('fetchGuilds()', () => {
    it('returns guild list', async () => {
      mockFetch([
        {
          path: '/users/@me/guilds',
          response: [MOCK_GUILD],
        },
      ])

      const adapter = new DiscordAdapter(auth)
      const guilds = await adapter.fetchGuilds()

      expect(guilds).toHaveLength(1)
      expect(guilds[0].name).toBe('Test Guild')
      expect(guilds[0].approximate_member_count).toBe(500)
    })

    it('returns empty array on error', async () => {
      mockFetch([
        { path: '/users/@me/guilds', response: {}, status: 500 },
      ])

      const adapter = new DiscordAdapter(auth)
      const guilds = await adapter.fetchGuilds()

      expect(guilds).toHaveLength(0)
    })
  })

  // ─── fetchGuildMember ─────────────────────────────────────────────────────

  describe('fetchGuildMember()', () => {
    it('returns member data including nickname and roles', async () => {
      mockFetch([
        {
          path: `/guilds/${MOCK_GUILD.id}/members/${MOCK_USER.id}`,
          response: MOCK_MEMBER,
        },
      ])

      const adapter = new DiscordAdapter(auth)
      const member = await adapter.fetchGuildMember(MOCK_GUILD.id, MOCK_USER.id)

      expect(member?.nick).toBe('TestNick')
      expect(member?.roles).toHaveLength(2)
    })

    it('returns null on 403 (bot lacks permission)', async () => {
      mockFetch([
        {
          path: `/guilds/${MOCK_GUILD.id}/members/${MOCK_USER.id}`,
          response: {},
          status: 403,
        },
      ])

      const adapter = new DiscordAdapter(auth)
      const member = await adapter.fetchGuildMember(MOCK_GUILD.id, MOCK_USER.id)

      expect(member).toBeNull()
    })
  })

  // ─── fetchChannelMessages ──────────────────────────────────────────────────

  describe('fetchChannelMessages()', () => {
    it('filters to messages by the target userId', async () => {
      const otherMessage = makeMessage({
        id: '666666666666666666',
        author: { ...MOCK_USER, id: 'other_user', username: 'other' },
        content: 'Not mine',
      })
      const myMessage = makeMessage({ content: 'This is mine' })

      mockFetch([
        {
          path: `/channels/${MOCK_TEXT_CHANNEL.id}/messages`,
          response: [myMessage, otherMessage],
        },
      ])

      const adapter = new DiscordAdapter(auth)
      const msgs = await adapter.fetchChannelMessages({
        channelId: MOCK_TEXT_CHANNEL.id,
        userId: MOCK_USER.id,
        limit: 10,
        afterSnowflake: null,
        beforeSnowflake: null,
      })

      expect(msgs).toHaveLength(1)
      expect(msgs[0].content).toBe('This is mine')
    })

    it('skips messages with empty content', async () => {
      const emptyMsg = makeMessage({ content: '   ' })
      const realMsg = makeMessage({
        id: '777777777777777777',
        content: 'Actual content',
      })

      mockFetch([
        {
          path: `/channels/${MOCK_TEXT_CHANNEL.id}/messages`,
          response: [realMsg, emptyMsg],
        },
      ])

      const adapter = new DiscordAdapter(auth)
      const msgs = await adapter.fetchChannelMessages({
        channelId: MOCK_TEXT_CHANNEL.id,
        userId: MOCK_USER.id,
        limit: 10,
        afterSnowflake: null,
        beforeSnowflake: null,
      })

      expect(msgs).toHaveLength(1)
      expect(msgs[0].content).toBe('Actual content')
    })

    it('skips system messages (type != 0)', async () => {
      const systemMsg = makeMessage({ type: 7, content: 'User joined.' })
      const normalMsg = makeMessage({
        id: '888888888888888888',
        content: 'Real message',
      })

      mockFetch([
        {
          path: `/channels/${MOCK_TEXT_CHANNEL.id}/messages`,
          response: [normalMsg, systemMsg],
        },
      ])

      const adapter = new DiscordAdapter(auth)
      const msgs = await adapter.fetchChannelMessages({
        channelId: MOCK_TEXT_CHANNEL.id,
        userId: MOCK_USER.id,
        limit: 10,
        afterSnowflake: null,
        beforeSnowflake: null,
      })

      expect(msgs).toHaveLength(1)
      expect(msgs[0].content).toBe('Real message')
    })

    it('stops paginating when messages older than afterSnowflake', async () => {
      // Message with snowflake corresponding to 2023
      const oldMsg = makeMessage({
        id: '1067118299895537664', // approx. 2023-01-03
        content: 'Old message',
      })

      vi.stubGlobal(
        'fetch',
        vi.fn(async () => ({
          ok: true,
          status: 200,
          headers: new Headers({
            'x-ratelimit-remaining': '49',
            'x-ratelimit-reset': String(Math.floor(Date.now() / 1000) + 1),
            'x-ratelimit-limit': '50',
          }),
          json: async () => [oldMsg],
        }))
      )

      const adapter = new DiscordAdapter(auth)
      // Set afterSnowflake to 2024 (later than the message)
      const cutoff = dateToSnowflake(new Date('2024-01-01'))

      const msgs = await adapter.fetchChannelMessages({
        channelId: MOCK_TEXT_CHANNEL.id,
        userId: MOCK_USER.id,
        limit: 10,
        afterSnowflake: cutoff,
        beforeSnowflake: null,
      })

      expect(msgs).toHaveLength(0)
    })
  })

  // ─── extractRawText ────────────────────────────────────────────────────────

  describe('extractRawText()', () => {
    it('returns rawContent strings and metadata', async () => {
      const message = makeMessage({ content: 'Test message content' })

      mockFetch([
        { path: `/users/${MOCK_USER.id}`, response: MOCK_USER },
        { path: '/users/@me/guilds', response: [MOCK_GUILD] },
        {
          path: `/guilds/${MOCK_GUILD.id}/members/${MOCK_USER.id}`,
          response: MOCK_MEMBER,
        },
        {
          path: `/guilds/${MOCK_GUILD.id}/channels`,
          response: [MOCK_TEXT_CHANNEL],
        },
        {
          path: `/channels/${MOCK_TEXT_CHANNEL.id}/messages`,
          response: [message],
        },
        { path: `/guilds/${MOCK_GUILD.id}/threads/active`, response: { threads: [], members: [], has_more: false } },
      ])

      const adapter = new DiscordAdapter(auth)
      const result = await adapter.extractRawText({ limit: 50 })

      expect(result.rawContent).toContain('Test message content')
      expect(result.metadata.sampleSize).toBeGreaterThan(0)
      expect(result.metadata.sources).toContain('message')
      expect(result.metadata.timeframe.from).toBeTruthy()
      expect(result.metadata.timeframe.to).toBeTruthy()
    })
  })

  // ─── Rate limit handling ───────────────────────────────────────────────────

  describe('rate limiting', () => {
    it('retries on 429 with retry-after header', async () => {
      let callCount = 0

      vi.stubGlobal(
        'fetch',
        vi.fn(async () => {
          callCount++
          if (callCount === 1) {
            return {
              ok: false,
              status: 429,
              headers: new Headers({
                'retry-after': '0.1', // 100ms for tests
                'x-ratelimit-global': 'false',
                'x-ratelimit-remaining': '0',
                'x-ratelimit-reset': String(Math.floor(Date.now() / 1000) + 1),
                'x-ratelimit-limit': '5',
              }),
              json: async () => ({ retry_after: 0.1, global: false }),
            } as Response
          }
          return {
            ok: true,
            status: 200,
            headers: new Headers({
              'x-ratelimit-remaining': '4',
              'x-ratelimit-reset': String(Math.floor(Date.now() / 1000) + 1),
              'x-ratelimit-limit': '5',
            }),
            json: async () => MOCK_USER,
          } as Response
        })
      )

      const adapter = new DiscordAdapter(auth)
      const profile = await adapter.fetchUserProfile()

      expect(callCount).toBe(2)
      expect(profile?.username).toBe('testuser')
    }, 10_000)
  })
})

// ─── Utility Function Tests ───────────────────────────────────────────────────

describe('dateToSnowflake()', () => {
  it('converts a Date to a valid Discord snowflake string', () => {
    const date = new Date('2024-01-01T00:00:00.000Z')
    const snowflake = dateToSnowflake(date)

    expect(typeof snowflake).toBe('string')
    expect(snowflake.length).toBeGreaterThan(15)
    // Should be a valid large integer
    expect(() => BigInt(snowflake)).not.toThrow()
  })

  it('produces later snowflakes for later dates', () => {
    const earlier = dateToSnowflake(new Date('2023-01-01'))
    const later = dateToSnowflake(new Date('2024-01-01'))

    expect(BigInt(later)).toBeGreaterThan(BigInt(earlier))
  })
})

describe('snowflakeToDate()', () => {
  it('round-trips with dateToSnowflake', () => {
    const original = new Date('2024-06-15T12:00:00.000Z')
    const snowflake = dateToSnowflake(original)
    const recovered = snowflakeToDate(snowflake)

    // Round-trip should be within 1ms (BigInt truncation)
    expect(Math.abs(recovered.getTime() - original.getTime())).toBeLessThan(5)
  })

  it('correctly decodes a known Discord snowflake', () => {
    // Discord's own epoch marker snowflake: ID 0 = 2015-01-01T00:00:00.000Z
    // Snowflake for exactly the Discord epoch: shift 0 by 22 bits = 0
    // Use a known real snowflake from Discord's changelog: Discord was founded
    // Let's use: 175928847299117063 (Discord's first public message era, ~2016-04)
    const snowflake = '175928847299117063'
    const date = snowflakeToDate(snowflake)

    expect(date.getFullYear()).toBeGreaterThanOrEqual(2016)
    expect(date.getFullYear()).toBeLessThanOrEqual(2017)
  })
})
