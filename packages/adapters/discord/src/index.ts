/**
 * Discord Adapter for Idiomark
 *
 * Extracts user messages, thread activity, guild membership, and reaction
 * patterns from Discord for personality analysis via the Idiomark protocol.
 *
 * Authentication: Discord Bot Token (v10 API)
 * Rate limits: Per-route buckets + 50 req/s global
 *
 * @see https://discord.com/developers/docs/reference
 */

import type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent,
} from '@idiomark/core'

export type {
  DiscordUser,
  DiscordGuild,
  DiscordGuildMember,
  DiscordChannel,
  DiscordMessage,
  DiscordReaction,
  DiscordEmoji,
  DiscordAttachment,
  DiscordEmbed,
  DiscordThreadMetadata,
  DiscordThreadsResponse,
  DiscordSearchResponse,
  DiscordRateLimit,
  DiscordError,
  DiscordAuth,
  DiscordAdapterOutput,
} from './types.js'

export { CHANNEL_TYPE } from './types.js'

import type {
  DiscordUser,
  DiscordGuild,
  DiscordGuildMember,
  DiscordChannel,
  DiscordMessage,
  DiscordAuth,
  DiscordAdapterOutput,
  DiscordThreadsResponse,
} from './types.js'

import { CHANNEL_TYPE } from './types.js'

// ─── Rate Limit Tracker ───────────────────────────────────────────────────────

interface RateLimitBucket {
  remaining: number
  reset: number
  limit: number
}

// ─── Adapter ──────────────────────────────────────────────────────────────────

export class DiscordAdapter implements PlatformAdapter {
  readonly name = 'discord'

  private readonly auth: DiscordAuth
  private readonly baseURL = 'https://discord.com/api/v10'

  /** Per-route rate limit buckets, keyed by route signature */
  private readonly buckets = new Map<string, RateLimitBucket>()

  /** Global rate limit state */
  private globalRateLimitReset = 0

  /** Cached authenticated user */
  private userData?: DiscordUser

  constructor(auth: DiscordAuth) {
    this.auth = auth
  }

  // ─── Authentication ─────────────────────────────────────────────────────────

  /**
   * Authenticate with Discord Bot Token and resolve the bot's own user identity.
   * For analysing a *specific* user, set `auth.userId` before calling this.
   */
  async authenticate(): Promise<boolean> {
    try {
      const response = await this.request<DiscordUser>('GET', '/users/@me')
      if (!response.ok || !response.data) return false

      this.userData = response.data
      // Only set userId from bot identity if not already provided
      if (!this.auth.userId) {
        this.auth.userId = this.userData.id
      }
      return true
    } catch (err) {
      console.error('[Idiomark Discord] Authentication error:', err)
      return false
    }
  }

  // ─── Main Data Fetch ────────────────────────────────────────────────────────

  /**
   * Fetch all relevant Discord data for Idiomark personality analysis.
   *
   * Collects:
   * - User profile
   * - Guild membership & roles
   * - Text messages (with date filtering + cursor pagination)
   * - Thread activity
   * - Message content from DM channels (if accessible via bot)
   */
  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    const {
      limit = 100,
      startDate,
      endDate,
      includeReplies = true,
    } = options

    if (!this.auth.userId) {
      const ok = await this.authenticate()
      if (!ok || !this.auth.userId) {
        throw new Error('[Idiomark Discord] Authentication failed — provide a valid botToken')
      }
    }

    const all: RawContent[] = []

    // 1. Profile
    const profile = await this.fetchUserProfile()
    if (profile) {
      all.push(this.profileToRaw(profile))
    }

    // 2. Guilds + per-guild activity
    const guilds = await this.fetchGuilds()

    for (const guild of guilds) {
      // Guild metadata (interest signal)
      all.push(this.guildToRaw(guild))

      // Member record for this guild (nickname, roles)
      const member = await this.fetchGuildMember(guild.id, this.auth.userId!)
      if (member) {
        all.push(this.memberToRaw(member, guild))
      }

      if (all.length >= limit * 3) break // guard against over-fetching guilds
    }

    // 3. Messages from guild text channels (primary personality signal)
    if (includeReplies) {
      const messages = await this.fetchMessages({
        guilds,
        limit,
        startDate,
        endDate,
      })
      all.push(...messages.map(m => this.messageToRaw(m)))
    }

    // 4. Thread activity —  captures focused conversations
    const threads = await this.fetchActiveThreads(guilds)
    const threadMessages = await this.fetchThreadMessages({
      threads,
      userId: this.auth.userId!,
      limit: Math.floor(limit / 2),
      startDate,
      endDate,
    })
    all.push(...threadMessages.map(m => this.messageToRaw(m)))

    return all
  }

  /**
   * Normalize raw content to the standard NormalizedContent format.
   */
  normalize(raw: RawContent): NormalizedContent {
    return raw as unknown as NormalizedContent
  }

  // ─── Fetch Helpers ──────────────────────────────────────────────────────────

  /** Fetch the authenticated user's Discord profile */
  async fetchUserProfile(): Promise<DiscordUser | null> {
    try {
      // Prefer looking up the target userId directly
      const endpoint = this.auth.userId
        ? `/users/${this.auth.userId}`
        : '/users/@me'
      const res = await this.request<DiscordUser>('GET', endpoint)
      return res.ok && res.data ? res.data : null
    } catch {
      return null
    }
  }

  /** Fetch all guilds the authenticated bot is a member of */
  async fetchGuilds(): Promise<DiscordGuild[]> {
    try {
      const res = await this.request<DiscordGuild[]>(
        'GET',
        '/users/@me/guilds?with_counts=true'
      )
      return res.ok && res.data ? res.data : []
    } catch {
      return []
    }
  }

  /** Fetch a specific guild member record */
  async fetchGuildMember(
    guildId: string,
    userId: string
  ): Promise<DiscordGuildMember | null> {
    try {
      const res = await this.request<DiscordGuildMember>(
        'GET',
        `/guilds/${guildId}/members/${userId}`
      )
      return res.ok && res.data ? res.data : null
    } catch {
      return null
    }
  }

  /**
   * Fetch text messages authored by `auth.userId` across guild channels.
   * Uses cursor-based pagination (`before` snowflake) and respects date filters.
   */
  async fetchMessages(options: {
    guilds: DiscordGuild[]
    limit: number
    startDate?: Date
    endDate?: Date
  }): Promise<DiscordMessage[]> {
    const { guilds, limit, startDate, endDate } = options
    const collected: DiscordMessage[] = []

    // Convert date bounds to Discord snowflakes for efficient server-side filtering
    const afterSnowflake = startDate ? dateToSnowflake(startDate) : null
    const beforeSnowflake = endDate ? dateToSnowflake(endDate) : null

    for (const guild of guilds) {
      if (collected.length >= limit) break

      const channels = await this.fetchTextChannels(guild.id)

      for (const channel of channels) {
        if (collected.length >= limit) break

        const msgs = await this.fetchChannelMessages({
          channelId: channel.id,
          userId: this.auth.userId!,
          limit: Math.min(100, limit - collected.length),
          afterSnowflake,
          beforeSnowflake,
        })

        collected.push(...msgs)
      }
    }

    return collected.slice(0, limit)
  }

  /** Fetch only text-type channels from a guild */
  async fetchTextChannels(guildId: string): Promise<DiscordChannel[]> {
    try {
      const res = await this.request<DiscordChannel[]>(
        'GET',
        `/guilds/${guildId}/channels`
      )
      if (!res.ok || !res.data) return []
      return res.data.filter(
        ch =>
          ch.type === CHANNEL_TYPE.GUILD_TEXT ||
          ch.type === CHANNEL_TYPE.GUILD_ANNOUNCEMENT
      )
    } catch {
      return []
    }
  }

  /**
   * Fetch messages from a single channel, filtering to `userId`'s messages.
   * Paginates via `before` snowflake cursor until we have enough or run out.
   */
  async fetchChannelMessages(options: {
    channelId: string
    userId: string
    limit: number
    afterSnowflake: string | null
    beforeSnowflake: string | null
  }): Promise<DiscordMessage[]> {
    const { channelId, userId, limit, afterSnowflake, beforeSnowflake } =
      options
    const collected: DiscordMessage[] = []
    let cursor: string | null = beforeSnowflake

    while (collected.length < limit) {
      const batchSize = Math.min(100, limit - collected.length + 20) // fetch extra to allow filtering

      const params = new URLSearchParams({
        limit: String(Math.min(100, batchSize)),
      })
      if (cursor) params.set('before', cursor)

      try {
        const res = await this.request<DiscordMessage[]>(
          'GET',
          `/channels/${channelId}/messages?${params}`
        )
        if (!res.ok || !res.data || res.data.length === 0) break

        const batch = res.data

        for (const msg of batch) {
          // Filter to user's messages only
          if (msg.author.id !== userId) continue

          // Apply date lower bound
          if (afterSnowflake && msg.id < afterSnowflake) {
            // Messages are returned newest-first; once we're below the lower
            // bound every subsequent message will also be too old
            return collected
          }

          // Skip system messages (type > 0 and not default/reply)
          if (msg.type !== 0 && msg.type !== 19) continue

          // Skip empty content (attachment-only, embeds-only)
          if (!msg.content?.trim()) continue

          collected.push(msg)
          if (collected.length >= limit) break
        }

        // Advance cursor to oldest message in batch
        cursor = batch[batch.length - 1]?.id ?? null
        if (!cursor || batch.length < 100) break // no more pages
      } catch {
        break
      }
    }

    return collected
  }

  /**
   * Fetch all active (non-archived) threads across guilds.
   */
  async fetchActiveThreads(guilds: DiscordGuild[]): Promise<DiscordChannel[]> {
    const threads: DiscordChannel[] = []

    for (const guild of guilds.slice(0, 10)) {
      try {
        const res = await this.request<DiscordThreadsResponse>(
          'GET',
          `/guilds/${guild.id}/threads/active`
        )
        if (res.ok && res.data?.threads) {
          threads.push(...res.data.threads)
        }
      } catch {
        // Guild may not have threads or bot lacks access
      }
    }

    return threads
  }

  /**
   * Fetch messages from threads authored by `userId`.
   */
  async fetchThreadMessages(options: {
    threads: DiscordChannel[]
    userId: string
    limit: number
    startDate?: Date
    endDate?: Date
  }): Promise<DiscordMessage[]> {
    const { threads, userId, limit, startDate, endDate } = options
    const collected: DiscordMessage[] = []
    const afterSnowflake = startDate ? dateToSnowflake(startDate) : null
    const beforeSnowflake = endDate ? dateToSnowflake(endDate) : null

    for (const thread of threads) {
      if (collected.length >= limit) break
      const msgs = await this.fetchChannelMessages({
        channelId: thread.id,
        userId,
        limit: Math.min(50, limit - collected.length),
        afterSnowflake,
        beforeSnowflake,
      })
      collected.push(...msgs)
    }

    return collected.slice(0, limit)
  }

  /**
   * High-level extraction: fetch all data and return text + metadata.
   */
  async extractRawText(options: FetchOptions = {}): Promise<DiscordAdapterOutput> {
    const content = await this.fetchData(options)
    const startDate =
      options.startDate ?? new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
    const endDate = options.endDate ?? new Date()

    const rawContent = content.map(item => item.text).filter(Boolean)
    const sources = [...new Set(content.map(item => item.type))]

    // Derive unique guild and channel counts from metadata
    const guildIds = new Set<string>()
    const channelIds = new Set<string>()
    for (const item of content) {
      const meta = item.metadata as Record<string, unknown> | undefined
      if (meta?.guild_id) guildIds.add(meta.guild_id as string)
      if (meta?.channel_id) channelIds.add(meta.channel_id as string)
    }

    return {
      rawContent,
      metadata: {
        sampleSize: rawContent.length,
        timeframe: {
          from: startDate.toISOString(),
          to: endDate.toISOString(),
        },
        sources,
        guilds: guildIds.size,
        channels: channelIds.size,
      },
    }
  }

  // ─── Converters ─────────────────────────────────────────────────────────────

  private profileToRaw(user: DiscordUser): RawContent {
    const displayName =
      user.global_name ?? user.username

    return {
      id: `discord_profile_${user.id}`,
      type: 'profile',
      text: [
        displayName,
        user.username !== displayName ? `@${user.username}` : '',
      ]
        .filter(Boolean)
        .join(' '),
      created_at: new Date().toISOString(),
      author: {
        id: user.id,
        username: user.username,
        name: displayName,
      },
      metadata: {
        platform: 'discord',
        discriminator: user.discriminator,
        bot: user.bot ?? false,
        verified: user.verified ?? false,
        premium_type: user.premium_type ?? 0,
        public_flags: user.public_flags ?? 0,
      },
    }
  }

  private guildToRaw(guild: DiscordGuild): RawContent {
    return {
      id: `discord_guild_${guild.id}`,
      type: 'guild',
      text: guild.name,
      created_at: new Date().toISOString(),
      author: { id: 'system', username: 'Discord', name: 'Discord' },
      metrics: {
        likes: guild.approximate_member_count ?? 0,
      },
      metadata: {
        platform: 'discord',
        guild_id: guild.id,
        guild_name: guild.name,
        features: guild.features,
        is_owner: guild.owner,
        member_count: guild.approximate_member_count,
      },
    }
  }

  private memberToRaw(
    member: DiscordGuildMember,
    guild: DiscordGuild
  ): RawContent {
    const userId = member.user?.id ?? this.auth.userId ?? 'unknown'
    const username = member.user?.username ?? 'unknown'
    const displayName = member.nick ?? member.user?.global_name ?? username

    return {
      id: `discord_member_${guild.id}_${userId}`,
      type: 'guild_member',
      text: [
        member.nick ? `Nickname in ${guild.name}: ${member.nick}` : '',
        member.roles.length
          ? `Roles: ${member.roles.length} roles`
          : '',
      ]
        .filter(Boolean)
        .join('. '),
      created_at: member.joined_at,
      author: { id: userId, username, name: displayName },
      metadata: {
        platform: 'discord',
        guild_id: guild.id,
        guild_name: guild.name,
        nickname: member.nick,
        roles: member.roles,
        joined_at: member.joined_at,
        premium_since: member.premium_since,
      },
    }
  }

  private messageToRaw(msg: DiscordMessage): RawContent {
    const reactionCount =
      msg.reactions?.reduce((sum, r) => sum + r.count, 0) ?? 0

    // Collect emoji used in reactions TO this message
    const reactedEmoji =
      msg.reactions
        ?.filter(r => r.me || r.count > 0)
        .map(r => r.emoji.name ?? r.emoji.id ?? '?')
        .filter(Boolean) ?? []

    return {
      id: `discord_message_${msg.id}`,
      type: 'message',
      text: msg.content,
      created_at: msg.timestamp,
      author: {
        id: msg.author.id,
        username: msg.author.username,
        name: msg.author.global_name ?? msg.author.username,
      },
      metrics: {
        likes: reactionCount,
        replies: 0, // Discord REST doesn't expose thread reply count directly
      },
      metadata: {
        platform: 'discord',
        channel_id: msg.channel_id,
        edited: msg.edited_timestamp,
        pinned: msg.pinned,
        tts: msg.tts,
        mention_everyone: msg.mention_everyone,
        mention_count: msg.mentions.length,
        attachment_count: msg.attachments.length,
        has_embed: msg.embeds.length > 0,
        is_reply: msg.referenced_message !== undefined,
        reaction_emoji: reactedEmoji,
        // Message type: 0 = default, 19 = reply
        message_type: msg.type,
      },
    }
  }

  // ─── HTTP Layer ─────────────────────────────────────────────────────────────

  private async request<T>(
    method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
    endpoint: string,
    body?: unknown
  ): Promise<{ ok: boolean; data?: T; status: number }> {
    await this.waitForGlobalRateLimit()
    await this.waitForBucketRateLimit(endpoint)

    const headers: Record<string, string> = {
      Authorization: `Bot ${this.auth.botToken}`,
      'User-Agent':
        'Idiomark-Discord-Adapter/1.0 (https://github.com/idiomark/idiomarkengine)',
      Accept: 'application/json',
    }

    if (body) {
      headers['Content-Type'] = 'application/json'
    }

    let response: Response

    try {
      response = await fetch(`${this.baseURL}${endpoint}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
      })
    } catch (err) {
      console.error('[Idiomark Discord] Network error:', err)
      return { ok: false, status: 0 }
    }

    // Update bucket state from response headers
    this.updateBucket(endpoint, response.headers)

    // 429 Too Many Requests — retry after declared wait
    if (response.status === 429) {
      const retryAfter = Number(response.headers.get('retry-after') ?? '1')
      const isGlobal = response.headers.get('x-ratelimit-global') === 'true'

      if (isGlobal) {
        this.globalRateLimitReset = Date.now() + retryAfter * 1000
        console.warn(
          `[Idiomark Discord] Global rate limit hit. Waiting ${retryAfter}s`
        )
      } else {
        console.warn(
          `[Idiomark Discord] Route rate limit hit on ${endpoint}. Waiting ${retryAfter}s`
        )
      }

      await sleep(retryAfter * 1000 + 250)
      return this.request<T>(method, endpoint, body)
    }

    if (response.status === 401) {
      throw new Error(
        '[Idiomark Discord] Unauthorized — bot token is invalid or missing'
      )
    }

    if (response.status === 403) {
      console.warn(
        `[Idiomark Discord] Forbidden on ${endpoint} — bot lacks permission`
      )
      return { ok: false, status: 403 }
    }

    if (response.status === 404) {
      return { ok: false, status: 404 }
    }

    if (!response.ok) {
      console.warn(`[Idiomark Discord] HTTP ${response.status} on ${endpoint}`)
      return { ok: false, status: response.status }
    }

    try {
      const data = (await response.json()) as T
      return { ok: true, data, status: response.status }
    } catch {
      return { ok: false, status: response.status }
    }
  }

  private updateBucket(endpoint: string, headers: Headers) {
    const remaining = headers.get('x-ratelimit-remaining')
    const reset = headers.get('x-ratelimit-reset')

    if (remaining !== null && reset !== null) {
      const routeKey = bucketKey(endpoint)
      this.buckets.set(routeKey, {
        remaining: Number(remaining),
        reset: Number(reset) * 1000,
        limit: Number(headers.get('x-ratelimit-limit') ?? '5'),
      })
    }
  }

  private async waitForGlobalRateLimit(): Promise<void> {
    const now = Date.now()
    if (this.globalRateLimitReset > now) {
      const wait = this.globalRateLimitReset - now + 100
      console.log(`[Idiomark Discord] Waiting ${wait}ms for global rate limit`)
      await sleep(wait)
    }
  }

  private async waitForBucketRateLimit(endpoint: string): Promise<void> {
    const key = bucketKey(endpoint)
    const bucket = this.buckets.get(key)
    if (!bucket) return

    if (bucket.remaining <= 1) {
      const now = Date.now()
      const wait = Math.max(0, bucket.reset - now + 250)
      if (wait > 0) {
        console.log(
          `[Idiomark Discord] Waiting ${wait}ms for bucket ${key} rate limit`
        )
        await sleep(wait)
        // Reset optimistically
        bucket.remaining = bucket.limit
      }
    }
  }
}

// ─── Utility Functions ────────────────────────────────────────────────────────

/**
 * Convert a JavaScript Date to a Discord Snowflake ID.
 *
 * Discord Snowflake layout:
 *   bits 63-22: milliseconds since Discord epoch (2015-01-01T00:00:00.000Z)
 *   bits 21-17: internal worker ID
 *   bits 16-12: internal process ID
 *   bits 11-0:  increment
 */
export function dateToSnowflake(date: Date): string {
  const DISCORD_EPOCH = 1420070400000n
  const timestamp = BigInt(date.getTime()) - DISCORD_EPOCH
  return String(timestamp << 22n)
}

/**
 * Convert a Discord Snowflake ID back to a Date.
 */
export function snowflakeToDate(snowflake: string): Date {
  const DISCORD_EPOCH = 1420070400000n
  const timestamp = (BigInt(snowflake) >> 22n) + DISCORD_EPOCH
  return new Date(Number(timestamp))
}

/** Strip query params and dynamic IDs to get a stable bucket key */
function bucketKey(endpoint: string): string {
  return endpoint
    .replace(/\?.*/, '')                       // strip query string
    .replace(/\/\d{17,19}/g, '/:id')           // replace snowflake IDs
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}
