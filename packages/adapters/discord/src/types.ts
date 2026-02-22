/**
 * Discord API v10 Types
 *
 * Typed responses matching the Discord REST API v10 specification.
 * https://discord.com/developers/docs/reference
 */

// ─── Emoji ────────────────────────────────────────────────────────────────────

export interface DiscordEmoji {
  /** Null for Unicode emoji */
  id: string | null
  name: string | null
  animated?: boolean
  available?: boolean
}

// ─── User ─────────────────────────────────────────────────────────────────────

export interface DiscordUser {
  id: string
  username: string
  /** Legacy 4-digit tag — "0" for pomelo users */
  discriminator: string
  /** Global display name set by user */
  global_name: string | null
  avatar: string | null
  bot?: boolean
  system?: boolean
  mfa_enabled?: boolean
  banner?: string | null
  accent_color?: number | null
  locale?: string
  verified?: boolean
  email?: string | null
  flags?: number
  premium_type?: number
  public_flags?: number
}

// ─── Guild ────────────────────────────────────────────────────────────────────

export interface DiscordGuild {
  id: string
  name: string
  icon: string | null
  owner: boolean
  owner_id: string
  permissions: string
  features: string[]
  approximate_member_count?: number
  approximate_presence_count?: number
}

// ─── GuildMember ─────────────────────────────────────────────────────────────

export interface DiscordGuildMember {
  user?: DiscordUser
  nick: string | null
  avatar: string | null
  roles: string[]
  joined_at: string
  premium_since: string | null
  deaf: boolean
  mute: boolean
  pending?: boolean
  communication_disabled_until?: string | null
}

// ─── Channel ──────────────────────────────────────────────────────────────────

/** Discord channel types we care about */
export const CHANNEL_TYPE = {
  GUILD_TEXT: 0,
  DM: 1,
  GUILD_VOICE: 2,
  GROUP_DM: 3,
  GUILD_CATEGORY: 4,
  GUILD_ANNOUNCEMENT: 5,
  ANNOUNCEMENT_THREAD: 10,
  PUBLIC_THREAD: 11,
  PRIVATE_THREAD: 12,
  GUILD_STAGE_VOICE: 13,
  GUILD_FORUM: 15,
} as const

export interface DiscordChannel {
  id: string
  type: number
  guild_id?: string
  name?: string
  topic?: string | null
  nsfw?: boolean
  last_message_id?: string | null
  parent_id?: string | null
  thread_metadata?: DiscordThreadMetadata
}

export interface DiscordThreadMetadata {
  archived: boolean
  auto_archive_duration: number
  archive_timestamp: string
  locked: boolean
  invitable?: boolean
}

// ─── Message ──────────────────────────────────────────────────────────────────

export interface DiscordMessage {
  id: string
  channel_id: string
  author: DiscordUser
  content: string
  timestamp: string
  edited_timestamp: string | null
  tts: boolean
  mention_everyone: boolean
  mentions: DiscordUser[]
  mention_roles: string[]
  attachments: DiscordAttachment[]
  embeds: DiscordEmbed[]
  reactions?: DiscordReaction[]
  pinned: boolean
  /** 0 = DEFAULT, 19 = THREAD_STARTER_MESSAGE, etc. */
  type: number
  thread?: DiscordChannel
  referenced_message?: DiscordMessage | null
}

export interface DiscordAttachment {
  id: string
  filename: string
  size: number
  url: string
  content_type?: string
}

export interface DiscordEmbed {
  title?: string
  description?: string
  url?: string
  timestamp?: string
  type?: string
}

export interface DiscordReaction {
  count: number
  me: boolean
  emoji: DiscordEmoji
}

// ─── Thread ───────────────────────────────────────────────────────────────────

export interface DiscordThreadsResponse {
  threads: DiscordChannel[]
  members: DiscordGuildMember[]
  has_more: boolean
}

// ─── Search ───────────────────────────────────────────────────────────────────

export interface DiscordSearchResponse {
  total_results: number
  messages: DiscordMessage[][]
  analytics_id?: string
}

// ─── Rate Limit ───────────────────────────────────────────────────────────────

export interface DiscordRateLimit {
  remaining: number
  reset: number
  limit: number
  /** Route-specific bucket or 'global' */
  bucket?: string
}

// ─── Error ────────────────────────────────────────────────────────────────────

export interface DiscordError {
  code: number
  message: string
  errors?: Record<string, unknown>
}

// ─── Output ───────────────────────────────────────────────────────────────────

export interface DiscordAuth {
  botToken: string
  userId?: string
}

export interface DiscordAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
    guilds: number
    channels: number
  }
}
