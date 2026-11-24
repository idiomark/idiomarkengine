/**
 * Telegram Adapter for Idiomark
 *
 * Fetches messages, edits, forwarded content, and channel posts from Telegram Bot API
 * Extracts personality signals for Idiomark analysis
 *
 * Telegram API Documentation: https://core.telegram.org/bots/api
 * Rate Limits: 30 messages/second overall (higher for groups)
 */

import type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent
} from '@idiomark/core'

// ============================================
// Error Classes
// ============================================

export class TelegramAdapterError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode?: number,
    public retryAfter?: number
  ) {
    super(message)
    this.name = 'TelegramAdapterError'
  }
}

export class TelegramRateLimitError extends TelegramAdapterError {
  constructor(retryAfter?: number) {
    super(
      'Rate limit exceeded. Please wait before making more requests.',
      'RATE_LIMIT_EXCEEDED',
      429,
      retryAfter
    )
    this.name = 'TelegramRateLimitError'
  }
}

export class TelegramAuthError extends TelegramAdapterError {
  constructor(message = 'Authentication failed') {
    super(message, 'AUTH_FAILED', 401)
    this.name = 'TelegramAuthError'
  }
}

export class TelegramFetchError extends TelegramAdapterError {
  constructor(message: string, statusCode?: number) {
    super(message, 'FETCH_FAILED', statusCode)
    this.name = 'TelegramFetchError'
  }
}

// ============================================
// Telegram API Types
// ============================================

export interface TelegramAuth {
  botToken: string
  userId?: string
  username?: string
}

export interface TelegramUser {
  id: number
  is_bot: boolean
  first_name: string
  last_name?: string
  username?: string
  language_code?: string
  is_premium?: boolean
  added_to_attachment_menu?: boolean
}

export interface TelegramChat {
  id: number
  type: 'private' | 'group' | 'supergroup' | 'channel'
  title?: string
  username?: string
  first_name?: string
  last_name?: string
  photo?: unknown
  bio?: string
  description?: string
  invite_link?: string
  pinned_message?: TelegramMessage
  permissions?: TelegramChatPermissions
  slow_mode_delay?: number
  message_auto_delete_time?: number
  has_protected_content?: boolean
  sticker_set_name?: string
  can_set_sticker_set?: boolean
  linked_chat_id?: number
  location?: TelegramChatLocation
}

export interface TelegramChatPermissions {
  can_change_info: boolean
  can_invite_users: boolean
  can_pin_messages: boolean
  can_manage_topics?: boolean
}

export interface TelegramChatLocation {
  location: {
    longitude: number
    latitude: number
  }
  address: string
}

export interface TelegramMessage {
  message_id: number
  message_thread_id?: number
  from?: TelegramUser
  sender_chat?: TelegramChat
  date: number
  chat: TelegramChat
  forward_from?: TelegramUser
  forward_from_chat?: TelegramChat
  forward_from_message_id?: number
  forward_signature?: string
  forward_sender_name?: string
  forward_date?: number
  is_topic_message?: boolean
  is_automatic_forward?: boolean
  reply_to_message?: TelegramMessage
  via_bot?: TelegramUser
  edit_date?: number
  has_protected_content?: boolean
  media_group_id?: string
  author_signature?: string
  text?: string
  entities?: TelegramMessageEntity[]
  caption?: string
  caption_entities?: TelegramMessageEntity[]
  photo?: unknown[]
  video?: unknown
  audio?: unknown
  document?: unknown
  sticker?: unknown
  animation?: unknown
  voice?: unknown
  video_note?: unknown
  contact?: TelegramContact
  dice?: TelegramDice
  poll?: TelegramPoll
  venue?: TelegramVenue
  location?: TelegramLocation
  new_chat_members?: TelegramUser[]
  left_chat_member?: TelegramUser
  new_chat_title?: string
  new_chat_photo?: unknown[]
  delete_chat_photo?: boolean
  group_chat_created?: boolean
  supergroup_chat_created?: boolean
  channel_chat_created?: boolean
  migrate_to_chat_id?: number
  migrate_from_chat_id?: number
  pinned_message?: TelegramMessage
  invoice?: unknown
  successful_payment?: unknown
  user_shared?: TelegramUserShared
  chat_shared?: TelegramChatShared
  connected_website?: string
  write_access_allowed?: TelegramWriteAccessAllowed
  passport_data?: unknown
  proximity_alert_triggered?: TelegramProximityAlertTriggered
  forum_topic_created?: TelegramForumTopicCreated
  forum_topic_edited?: TelegramForumTopicEdited
  forum_topic_closed?: TelegramForumTopicClosed
  forum_topic_reopened?: TelegramForumTopicReopened
  general_forum_topic_hidden?: TelegramGeneralForumTopicHidden
  general_forum_topic_unhidden?: TelegramGeneralForumTopicUnhidden
  video_chat_started?: TelegramVideoChatStarted
  video_chat_ended?: TelegramVideoChatEnded
  video_chat_scheduled?: TelegramVideoChatScheduled
  video_chat_participants_invited?: TelegramVideoChatParticipantsInvited
  web_app_data?: TelegramWebAppData
  reply_markup?: TelegramReplyMarkup
}

export interface TelegramMessageEntity {
  type: 'mention' | 'hashtag' | 'cashtag' | 'bot_command' | 'url' | 'email' |
        'phone_number' | 'bold' | 'italic' | 'underline' | 'strikethrough' |
        'spoiler' | 'code' | 'pre' | 'text_link' | 'text_mention' | 'custom_emoji'
  offset: number
  length: number
  url?: string
  language?: string
  custom_emoji_id?: string
  user?: TelegramUser
}

export interface TelegramContact {
  phone_number: string
  first_name: string
  last_name?: string
  user_id?: number
  vcard?: string
}

export interface TelegramDice {
  emoji: string
  value: number
}

export interface TelegramPoll {
  id: string
  question: string
  options: TelegramPollOption[]
  total_voter_count: number
  is_closed: boolean
  is_anonymous: boolean
  type: 'regular' | 'quiz'
  allows_multiple_answers: boolean
  correct_option_id?: number
  explanation?: string
  explanation_entities?: TelegramMessageEntity[]
  open_period?: number
  close_date?: number
}

export interface TelegramPollOption {
  text: string
  voter_count: number
}

export interface TelegramVenue {
  location: TelegramLocation
  title: string
  address: string
  foursquare_id?: string
  foursquare_type?: string
  google_place_id?: string
  google_place_type?: string
}

export interface TelegramLocation {
  longitude: number
  latitude: number
  horizontal_accuracy?: number
  live_period?: number
  heading?: number
  proximity_alert_radius?: number
}

export interface TelegramUserShared {
  request_id: number
  user_id: number
}

export interface TelegramChatShared {
  request_id: number
  chat_id: number
}

export interface TelegramWriteAccessAllowed {
  from_request: boolean
  web_app_name: string
  from_attachment_menu: boolean
}

export interface TelegramProximityAlertTriggered {
  traveler: TelegramUser
  watcher: TelegramUser
  distance: number
}

export interface TelegramForumTopicCreated {
  name: string
  icon_color: number
  icon_custom_emoji_id?: string
}

export interface TelegramForumTopicEdited {
  name?: string
  icon_custom_emoji_id?: string
}

export interface TelegramForumTopicClosed {
}

export interface TelegramForumTopicReopened {
}

export interface TelegramGeneralForumTopicHidden {
}

export interface TelegramGeneralForumTopicUnhidden {
}

export interface TelegramVideoChatStarted {
}

export interface TelegramVideoChatEnded {
  duration: number
}

export interface TelegramVideoChatScheduled {
  start_date: number
}

export interface TelegramVideoChatParticipantsInvited {
  users: TelegramUser[]
}

export interface TelegramWebAppData {
  data: string
  button_text: string
}

export interface TelegramReplyMarkup {
  inline_keyboard?: TelegramInlineKeyboardButton[][]
  keyboard?: TelegramKeyboardButton[][]
  remove_keyboard?: boolean
  selective?: boolean
  placeholder?: string
  resize_keyboard?: boolean
  one_time_keyboard?: boolean
  is_persistent?: boolean
  input_field_placeholder?: string
}

export interface TelegramInlineKeyboardButton {
  text: string
  url?: string
  callback_data?: string
  web_app?: unknown
  login_url?: unknown
  switch_inline_query?: string
  switch_inline_query_current_chat?: string
  callback_game?: unknown
  pay?: boolean
}

export interface TelegramKeyboardButton {
  text: string
  request_user?: unknown
  request_chat?: unknown
  request_contact?: boolean
  request_location?: boolean
  request_poll?: TelegramKeyboardButtonPollType
  web_app?: unknown
}

export interface TelegramKeyboardButtonPollType {
  type: 'quiz' | 'regular'
}

export interface TelegramUpdate {
  update_id: number
  message?: TelegramMessage
  edited_message?: TelegramMessage
  channel_post?: TelegramMessage
  edited_channel_post?: TelegramMessage
  inline_query?: unknown
  chosen_inline_result?: unknown
  callback_query?: unknown
  shipping_query?: unknown
  pre_checkout_query?: unknown
  poll?: TelegramPoll
  poll_answer?: unknown
  my_chat_member?: unknown
  chat_member?: unknown
  chat_join_request?: unknown
}

export interface TelegramWebhookInfo {
  url: string
  has_custom_certificate: boolean
  pending_update_count: number
  last_error_date?: number
  last_error_message?: string
  max_connections?: number
  allowed_updates?: string[]
  ip_address?: string
}

export interface TelegramChatMember {
  user: TelegramUser
  status: 'creator' | 'administrator' | 'member' | 'restricted' | 'left' | 'banned'
  custom_title?: string
  is_anonymous?: boolean
  until_date?: number
  can_be_edited?: boolean
  can_manage_chat?: boolean
  can_post_messages?: boolean
  can_edit_messages?: boolean
  can_delete_messages?: boolean
  can_manage_video_chats?: boolean
  can_restrict_members?: boolean
  can_promote_members?: boolean
  can_change_info?: boolean
  can_invite_users?: boolean
  can_pin_messages?: boolean
  is_member?: boolean
  can_send_messages?: boolean
  can_send_media_messages?: boolean
  can_send_polls?: boolean
  can_send_other_messages?: boolean
  can_add_web_page_previews?: boolean
}

export interface TelegramChatMemberUpdated {
  chat: TelegramChat
  from: TelegramUser
  date: number
  old_chat_member: TelegramChatMember
  new_chat_member: TelegramChatMember
  invite_link?: unknown
  via_chat_folder_invite_link?: boolean
}

export interface TelegramChatAdministrators {
  status: string
  user: TelegramUser
}

export interface TelegramChatInviteLink {
  invite_link: string
  creator: TelegramUser
  creates_join_request: boolean
  is_primary: boolean
  is_revoked: boolean
  name?: string
  expire_date?: number
  member_limit?: number
  pending_join_request_count?: number
  subscription_period?: number
  subscription_price?: number
}

export interface TelegramChatMemberCount {
  count: number
}

export interface TelegramUserProfilePhotos {
  total_count: number
  photos: TelegramPhotoSize[][]
}

export interface TelegramPhotoSize {
  file_id: string
  file_unique_id: string
  file_size?: number
  width: number
  height: number
}

export interface TelegramResponse<T> {
  ok: boolean
  result?: T
  error_code?: number
  description?: string
  parameters?: TelegramResponseParameters
}

export interface TelegramResponseParameters {
  migrate_to_chat_id?: number
  retry_after?: number
}

export interface TelegramFetchOptions extends FetchOptions {
  channelIds?: string[]
  includeChannelPosts?: boolean
  includeEditedMessages?: boolean
  includeForwarded?: boolean
  limit?: number
  startDate?: Date
  endDate?: Date
}

export interface TelegramAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
    messageCount: number
    editedMessageCount: number
    channelPostCount: number
    forwardedMessageCount: number
  }
}

// ============================================
// Rate Limiter
// ============================================

interface RateLimiterConfig {
  maxRequests: number
  windowDuration: number
  tier: 'bot' | 'userbot'
}

const TIER_LIMITS: Record<string, RateLimiterConfig> = {
  bot: { maxRequests: 30, windowDuration: 1000, tier: 'bot' },       // 30 requests/sec for bots
  userbot: { maxRequests: 50, windowDuration: 1000, tier: 'userbot' } // Higher for userbots
}

class RateLimiter {
  private requests: number = 0
  private windowStart: number = Date.now()
  private config: RateLimiterConfig
  private lastResetTime: number = Date.now()

  constructor(tier: 'bot' | 'userbot' = 'bot') {
    this.config = TIER_LIMITS[tier]
  }

  async acquire(): Promise<void> {
    const now = Date.now()
    const windowElapsed = now - this.windowStart

    // Reset window if time has passed
    if (windowElapsed > this.config.windowDuration) {
      this.requests = 0
      this.windowStart = now
      this.lastResetTime = now
    }

    // Check if we've hit the limit
    if (this.requests >= this.config.maxRequests) {
      const waitTime = this.config.windowDuration - windowElapsed
      console.warn(`Rate limit reached. Waiting ${Math.ceil(waitTime / 1000)}s...`)
      await new Promise(resolve => setTimeout(resolve, waitTime))
      this.requests = 0
      this.windowStart = Date.now()
    }

    this.requests++
  }

  getRemainingRequests(): number {
    return Math.max(0, this.config.maxRequests - this.requests)
  }

  getResetTime(): Date {
    return new Date(this.windowStart + this.config.windowDuration)
  }

  getStats() {
    return {
      tier: this.config.tier,
      requestsMade: this.requests,
      maxRequests: this.config.maxRequests,
      remaining: this.getRemainingRequests(),
      resetsAt: this.getResetTime()
    }
  }
}

// ============================================
// Main Adapter Class
// ============================================

export class TelegramAdapter implements PlatformAdapter {
  readonly name = 'telegram'
  private auth: TelegramAuth
  private baseURL = 'https://api.telegram.org'
  private rateLimiter: RateLimiter
  private currentUser?: TelegramUser

  // Offset for getting updates
  private updateOffset: number = 0
  private cachedUpdates: TelegramUpdate[] = []

  constructor(auth: TelegramAuth, tier: 'bot' | 'userbot' = 'bot') {
    this.auth = auth
    this.rateLimiter = new RateLimiter(tier)
  }

  /**
   * Authenticate with Telegram Bot API and verify bot token
   */
  async authenticate(): Promise<boolean> {
    try {
      await this.rateLimiter.acquire()

      const response = await this.makeRequest<TelegramUser>('getMe')

      if (!response.ok || !response.data) {
        throw new TelegramAuthError('Invalid bot token')
      }

      this.currentUser = response.data
      this.auth.userId = response.data.id.toString()
      this.auth.username = response.data.username

      return true
    } catch (error) {
      if (error instanceof TelegramAdapterError) {
        throw error
      }
      throw new TelegramAuthError(`Authentication error: ${(error as Error).message}`)
    }
  }

  /**
   * Fetch all relevant data from Telegram for personality analysis
   */
  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    const telegramOptions = options as TelegramFetchOptions

    if (!this.currentUser) {
      const authenticated = await this.authenticate()
      if (!authenticated) {
        throw new TelegramAuthError('Telegram authentication failed')
      }
    }

    const allContent: RawContent[] = []

    try {
      // 1. Fetch messages (from updates)
      const messages = await this.fetchMessages(telegramOptions)
      allContent.push(...messages)

      // 2. Fetch channel posts if requested
      if (telegramOptions.includeChannelPosts) {
        const channelPosts = await this.fetchChannelPosts(telegramOptions)
        allContent.push(...channelPosts)
      }

      // 3. Fetch edited messages if requested
      if (telegramOptions.includeEditedMessages) {
        const editedMessages = await this.fetchEditedMessages(telegramOptions)
        allContent.push(...editedMessages)
      }

      return allContent.slice(0, telegramOptions.limit || 100)
    } catch (error) {
      throw new TelegramFetchError(`Failed to fetch Telegram data: ${(error as Error).message}`)
    }
  }

  /**
   * Fetch channels the bot has access to
   */
  async fetchChannels(options: TelegramFetchOptions = {}): Promise<TelegramChat[]> {
    const { channelIds } = options
    const channels: TelegramChat[] = []

    try {
      // If specific channel IDs are provided, get info for each
      if (channelIds && channelIds.length > 0) {
        for (const channelId of channelIds) {
          await this.rateLimiter.acquire()

          try {
            const response = await this.makeRequest<TelegramChat>('getChat', {
              chat_id: channelId
            })

            if (response.ok && response.data) {
              channels.push(response.data)
            }
          } catch (error) {
            console.warn(`Failed to fetch channel ${channelId}: ${(error as Error).message}`)
          }
        }
      } else {
        // Get updates to discover channels
        const updates = await this.getUpdates()
        const chatIds = new Set<number>()

        for (const update of updates) {
          const chat = update.message?.chat ||
                       update.edited_message?.chat ||
                       update.channel_post?.chat ||
                       update.edited_channel_post?.chat

          if (chat && (chat.type === 'channel' || chat.type === 'supergroup')) {
            chatIds.add(chat.id)
          }
        }

        // Fetch info for each discovered channel
        for (const chatId of chatIds) {
          await this.rateLimiter.acquire()

          try {
            const response = await this.makeRequest<TelegramChat>('getChat', {
              chat_id: chatId.toString()
            })

            if (response.ok && response.data) {
              channels.push(response.data)
            }
          } catch (error) {
            console.warn(`Failed to fetch chat ${chatId}: ${(error as Error).message}`)
          }
        }
      }
    } catch (error) {
      console.error('Error fetching channels:', error)
    }

    return channels
  }

  /**
   * Fetch messages from Telegram updates
   */
  async fetchMessages(options: TelegramFetchOptions = {}): Promise<RawContent[]> {
    const { limit = 100, startDate, endDate, includeForwarded = true } = options
    const messages: RawContent[] = []

    try {
      const updates = await this.getUpdates()

      for (const update of updates) {
        const message = update.message || update.edited_message

        if (!message) continue

        // Filter by date if specified
        const messageDate = new Date(message.date * 1000)
        if (startDate && messageDate < startDate) continue
        if (endDate && messageDate > endDate) continue

        // Filter forwarded messages if not requested
        if (!includeForwarded && message.forward_from) continue

        // Only include messages with text content
        if (!message.text && !message.caption) continue

        messages.push(this.messageToRawContent(message))

        if (messages.length >= limit) break
      }
    } catch (error) {
      console.error('Error fetching messages:', error)
    }

    return messages.slice(0, limit)
  }

  /**
   * Fetch channel posts
   */
  async fetchChannelPosts(options: TelegramFetchOptions = {}): Promise<RawContent[]> {
    const { limit = 50, startDate, endDate, channelIds } = options
    const posts: RawContent[] = []

    try {
      const updates = await this.getUpdates()

      for (const update of updates) {
        const channelPost = update.channel_post || update.edited_channel_post

        if (!channelPost) continue

        // Filter by channel if specified
        if (channelIds && channelIds.length > 0) {
          const chatIdStr = channelPost.chat.id.toString()
          if (!channelIds.includes(chatIdStr) && !channelIds.includes(channelPost.chat.username || '')) {
            continue
          }
        }

        // Filter by date if specified
        const postDate = new Date(channelPost.date * 1000)
        if (startDate && postDate < startDate) continue
        if (endDate && postDate > endDate) continue

        // Only include posts with text content
        if (!channelPost.text && !channelPost.caption) continue

        posts.push(this.messageToRawContent(channelPost))

        if (posts.length >= limit) break
      }
    } catch (error) {
      console.error('Error fetching channel posts:', error)
    }

    return posts.slice(0, limit)
  }

  /**
   * Fetch edited messages
   */
  async fetchEditedMessages(options: TelegramFetchOptions = {}): Promise<RawContent[]> {
    const { limit = 50, startDate, endDate } = options
    const editedMessages: RawContent[] = []

    try {
      const updates = await this.getUpdates()

      for (const update of updates) {
        const editedMessage = update.edited_message || update.edited_channel_post

        if (!editedMessage || !editedMessage.edit_date) continue

        // Filter by date if specified
        const editDate = new Date(editedMessage.edit_date * 1000)
        if (startDate && editDate < startDate) continue
        if (endDate && editDate > endDate) continue

        // Only include messages with text content
        if (!editedMessage.text && !editedMessage.caption) continue

        const rawContent = this.messageToRawContent(editedMessage)
        // Mark as edited
        rawContent.metadata = {
          ...rawContent.metadata,
          edited: true,
          edit_date: new Date(editedMessage.edit_date * 1000).toISOString()
        }

        editedMessages.push(rawContent)

        if (editedMessages.length >= limit) break
      }
    } catch (error) {
      console.error('Error fetching edited messages:', error)
    }

    return editedMessages.slice(0, limit)
  }

  /**
   * Get updates from Telegram
   */
  private async getUpdates(): Promise<TelegramUpdate[]> {
    try {
      await this.rateLimiter.acquire()

      // First, use any cached updates we haven't processed
      if (this.cachedUpdates.length > 0) {
        const updates = [...this.cachedUpdates]
        this.cachedUpdates = []
        return updates
      }

      const params: Record<string, string | number> = {
        timeout: 0, // Short polling for simplicity
        allowed_updates: JSON.stringify(['message', 'edited_message', 'channel_post', 'edited_channel_post'])
      }

      if (this.updateOffset > 0) {
        params.offset = this.updateOffset
      }

      const response = await this.makeRequest<TelegramUpdate[]>('getUpdates', params)

      if (!response.ok || !response.data) {
        return []
      }

      // Update offset for next poll
      if (response.data.length > 0) {
        const maxUpdateId = Math.max(...response.data.map(u => u.update_id))
        this.updateOffset = maxUpdateId + 1
      }

      return response.data
    } catch (error) {
      console.error('Error getting updates:', error)
      return []
    }
  }

  /**
   * Convert Telegram message to RawContent
   */
  private messageToRawContent(message: TelegramMessage): RawContent {
    const text = message.text || message.caption || ''

    // Extract hashtags, mentions, URLs from entities
    const hashtags: string[] = []
    const mentions: string[] = []
    const urls: string[] = []

    message.entities?.forEach(entity => {
      if (entity.type === 'hashtag' && text) {
        const tag = text.substring(entity.offset, entity.offset + entity.length)
        hashtags.push(tag)
      } else if (entity.type === 'mention' && text) {
        const mention = text.substring(entity.offset, entity.offset + entity.length)
        mentions.push(mention)
      } else if (entity.type === 'url' && entity.url) {
        urls.push(entity.url)
      } else if (entity.type === 'text_link' && entity.url) {
        urls.push(entity.url)
      }
    })

    return {
      id: `telegram_${message.chat.id}_${message.message_id}`,
      type: message.chat.type === 'channel' ? 'channel_post' : 'message',
      text,
      created_at: new Date(message.date * 1000).toISOString(),
      author: {
        id: message.from?.id.toString() || message.chat.id.toString(),
        username: message.from?.username || message.chat.username || '',
        name: this.getDisplayName(message.from, message.chat)
      },
      metrics: message.forward_date ? {
        forwarded: true,
        forward_date: new Date(message.forward_date * 1000).toISOString()
      } : undefined,
      metadata: {
        chat_id: message.chat.id,
        chat_type: message.chat.type,
        chat_title: message.chat.title,
        message_id: message.message_id,
        message_thread_id: message.message_thread_id,
        reply_to_message_id: message.reply_to_message?.message_id,
        edit_date: message.edit_date ? new Date(message.edit_date * 1000).toISOString() : undefined,
        forward_from: message.forward_from ? {
          user_id: message.forward_from.id,
          username: message.forward_from.username,
          name: this.getDisplayName(message.forward_from)
        } : undefined,
        forward_from_chat: message.forward_from_chat ? {
          chat_id: message.forward_from_chat.id,
          username: message.forward_from_chat.username,
          title: message.forward_from_chat.title
        } : undefined,
        forward_date: message.forward_date ? new Date(message.forward_date * 1000).toISOString() : undefined,
        entities: message.entities,
        hashtags,
        mentions,
        urls,
        has_media: !!(
          message.photo ||
          message.video ||
          message.audio ||
          message.document ||
          message.sticker ||
          message.animation ||
          message.voice ||
          message.video_note ||
          message.contact ||
          message.dice ||
          message.poll ||
          message.venue ||
          message.location
        )
      }
    }
  }

  /**
   * Get display name from user or chat
   */
  private getDisplayName(user?: TelegramUser, chat?: TelegramChat): string {
    if (user) {
      if (user.last_name) {
        return `${user.first_name} ${user.last_name}`
      }
      return user.first_name
    }

    if (chat) {
      return chat.title || chat.first_name || chat.username || ''
    }

    return ''
  }

  /**
   * Normalize raw Telegram content to standard format
   */
  normalize(raw: RawContent): NormalizedContent {
    const metadata = raw.metadata as {
      chat_type?: string
      chat_id?: number
      message_id?: number
      reply_to_message_id?: number
      edit_date?: string
      forward_from?: unknown
      forward_date?: string
      hashtags?: string[]
      mentions?: string[]
      urls?: string[]
      has_media?: boolean
      edited?: boolean
    }

    // Determine content type
    let type: 'post' | 'comment' | 'reply' = 'post'
    if (metadata.reply_to_message_id) {
      type = 'reply'
    } else if (metadata.chat_type === 'channel') {
      type = 'post'
    }

    return {
      id: raw.id,
      platform: this.name,
      type,
      text: raw.text,
      timestamp: raw.created_at,
      author: raw.author,
      metrics: raw.metrics ? {
        likes: 0, // Telegram doesn't have native likes
        shares: 0,
        replies: 0
      } : undefined,
      metadata: {
        chat_type: metadata.chat_type,
        chat_id: metadata.chat_id,
        message_id: metadata.message_id,
        hashtags: metadata.hashtags,
        mentions: metadata.mentions,
        urls: metadata.urls,
        has_media: metadata.has_media,
        is_edited: metadata.edited || !!metadata.edit_date,
        is_forwarded: !!metadata.forward_date,
        forward_date: metadata.forward_date
      },
      raw: raw
    }
  }

  /**
   * Extract personality signals from fetched content
   */
  extractPersonalitySignals(content: RawContent[]): {
    voice: {
      hashtags: string[]
      emojiUsage: Array<{ emoji: string; count: number }>
      commonPhrases: string[]
    }
    communication: {
      messageCount: number
      replyCount: number
      editedCount: number
      forwardedCount: number
    }
    interests: {
      hashtags: string[]
      mentions: string[]
      urls: string[]
    }
  } {
    const hashtags = new Map<string, number>()
    const mentions = new Set<string>()
    const urls = new Set<string>()
    const emojiRegex = /\p{Emoji}/gu
    const emojis = new Map<string, number>()

    let messageCount = 0
    let replyCount = 0
    let editedCount = 0
    let forwardedCount = 0

    const phrases = new Map<string, number>()

    for (const item of content) {
      const metadata = item.metadata as {
        hashtags?: string[]
        mentions?: string[]
        urls?: string[]
        reply_to_message_id?: number
        edit_date?: string
        edited?: boolean
        forward_date?: string
      }

      // Count messages
      messageCount++

      // Count replies
      if (metadata.reply_to_message_id) {
        replyCount++
      }

      // Count edited messages
      if (metadata.edit_date || metadata.edited) {
        editedCount++
      }

      // Count forwarded messages
      if (metadata.forward_date) {
        forwardedCount++
      }

      // Extract hashtags
      metadata.hashtags?.forEach(tag => {
        hashtags.set(tag, (hashtags.get(tag) || 0) + 1)
      })

      // Extract mentions
      metadata.mentions?.forEach(mention => {
        mentions.add(mention)
      })

      // Extract URLs
      metadata.urls?.forEach(url => {
        urls.add(url)
      })

      // Extract emojis
      const foundEmojis = item.text.match(emojiRegex)
      foundEmojis?.forEach((emoji: string) => {
        emojis.set(emoji, (emojis.get(emoji) || 0) + 1)
      })

      // Extract common phrases (2-3 word phrases)
      const words = item.text
        .toLowerCase()
        .replace(/[^\w\s]/g, '')
        .split(/\s+/)
        .filter((w: string) => w.length > 2)

      // 2-grams
      for (let i = 0; i < words.length - 1; i++) {
        const phrase = `${words[i]} ${words[i + 1]}`
        phrases.set(phrase, (phrases.get(phrase) || 0) + 1)
      }

      // 3-grams
      for (let i = 0; i < words.length - 2; i++) {
        const phrase = `${words[i]} ${words[i + 1]} ${words[i + 2]}`
        phrases.set(phrase, (phrases.get(phrase) || 0) + 1)
      }
    }

    // Sort hashtags and emojis by frequency
    const topHashtags = Array.from(hashtags.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 20)
      .map(([tag]) => tag)

    const topEmojis = Array.from(emojis.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([emoji, count]) => ({ emoji, count }))

    // Extract common phrases
    const commonPhrases = Array.from(phrases.entries())
      .filter(([_, count]) => count >= 2)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([phrase]) => phrase)

    return {
      voice: {
        hashtags: topHashtags,
        emojiUsage: topEmojis,
        commonPhrases
      },
      communication: {
        messageCount,
        replyCount,
        editedCount,
        forwardedCount
      },
      interests: {
        hashtags: topHashtags,
        mentions: Array.from(mentions).slice(0, 20),
        urls: Array.from(urls)
      }
    }
  }

  /**
   * Get structured output for Idiomark analysis
   */
  async getStructuredOutput(options: TelegramFetchOptions = {}): Promise<TelegramAdapterOutput> {
    const content = await this.fetchData(options)

    const startDate = options.startDate || new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
    const endDate = options.endDate || new Date()

    // Count message types
    let messageCount = 0
    let editedMessageCount = 0
    let channelPostCount = 0
    let forwardedMessageCount = 0

    for (const item of content) {
      const metadata = item.metadata as {
        chat_type?: string
        edited?: boolean
        edit_date?: string
        forward_date?: string
      }

      if (metadata.chat_type === 'channel') {
        channelPostCount++
      } else {
        messageCount++
      }

      if (metadata.edited || metadata.edit_date) {
        editedMessageCount++
      }

      if (metadata.forward_date) {
        forwardedMessageCount++
      }
    }

    return {
      rawContent: content.map(c => c.text).filter(Boolean),
      metadata: {
        sampleSize: content.length,
        timeframe: {
          from: startDate.toISOString(),
          to: endDate.toISOString()
        },
        sources: ['telegram'],
        messageCount,
        editedMessageCount,
        channelPostCount,
        forwardedMessageCount
      }
    }
  }

  /**
   * Get rate limiter stats
   */
  getRateLimitStats() {
    return this.rateLimiter.getStats()
  }

  /**
   * Make an authenticated request to Telegram Bot API
   */
  private async makeRequest<T>(
    method: string,
    params?: Record<string, string | number | boolean>
  ): Promise<{ ok: boolean; data?: T; status: number }> {
    await this.rateLimiter.acquire()

    const url = new URL(`${this.baseURL}/bot${this.auth.botToken}/${method}`)

    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        url.searchParams.append(key, value.toString())
      })
    }

    try {
      const response = await fetch(url.toString(), {
        method: 'GET',
        headers: {
          'User-Agent': 'idiomark-telegram-adapter/1.0'
        }
      })

      const data = await response.json() as TelegramResponse<T>

      if (!data.ok) {
        if (data.error_code === 401) {
          throw new TelegramAuthError('Authentication failed')
        }
        if (data.error_code === 429) {
          const retryAfter = data.parameters?.retry_after
          throw new TelegramRateLimitError(retryAfter ? retryAfter * 1000 : undefined)
        }

        return {
          ok: false,
          status: data.error_code || response.status
        }
      }

      return {
        ok: true,
        data: data.result,
        status: response.status
      }
    } catch (error) {
      if (error instanceof TelegramAdapterError) {
        throw error
      }
      console.error('Telegram API request error:', error)
      return {
        ok: false,
        status: 0
      }
    }
  }

  /**
   * Set webhook for real-time updates (optional)
   */
  async setWebhook(url: string, options?: {
    max_connections?: number
    allowed_updates?: string[]
    secret_token?: string
  }): Promise<boolean> {
    try {
      const params: Record<string, string | number> = { url }
      if (options?.max_connections) params.max_connections = options.max_connections
      if (options?.allowed_updates) params.allowed_updates = JSON.stringify(options.allowed_updates)
      if (options?.secret_token) params.secret_token = options.secret_token

      const response = await this.makeRequest<boolean>('setWebhook', params)
      return response.ok
    } catch (error) {
      console.error('Error setting webhook:', error)
      return false
    }
  }

  /**
   * Get webhook info
   */
  async getWebhookInfo(): Promise<TelegramWebhookInfo | null> {
    try {
      const response = await this.makeRequest<TelegramWebhookInfo>('getWebhookInfo')
      if (response.ok && response.data) {
        return response.data
      }
      return null
    } catch (error) {
      console.error('Error getting webhook info:', error)
      return null
    }
  }

  /**
   * Delete webhook
   */
  async deleteWebhook(dropPendingUpdates = false): Promise<boolean> {
    try {
      const params: Record<string, string | number | boolean> = { drop_pending_updates: dropPendingUpdates }
      const response = await this.makeRequest<boolean>('deleteWebhook', params)
      return response.ok
    } catch (error) {
      console.error('Error deleting webhook:', error)
      return false
    }
  }
}

// ============================================
// Convenience Factory Functions
// ============================================

/**
 * Create a Telegram adapter instance
 */
export function createTelegramAdapter(
  botToken: string,
  options?: {
    userId?: string
    username?: string
    tier?: 'bot' | 'userbot'
  }
): TelegramAdapter {
  return new TelegramAdapter(
    {
      botToken,
      userId: options?.userId,
      username: options?.username
    },
    options?.tier || 'bot'
  )
}

/**
 * Quick fetch of Telegram messages
 */
export async function fetchTelegramMessages(
  botToken: string,
  options?: TelegramFetchOptions & { tier?: 'bot' | 'userbot' }
): Promise<TelegramAdapterOutput> {
  const adapter = createTelegramAdapter(botToken, options)
  return adapter.getStructuredOutput(options)
}
