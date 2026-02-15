/**
 * Slack API Types
 *
 * Type definitions for Slack Web API responses
 * https://api.slack.com/web-api
 */

// ============================================
// Authentication Types
// ============================================

export interface SlackAuth {
  botToken: string
  userId?: string
  teamId?: string
}

// ============================================
// User Types
// ============================================

export interface SlackUser {
  id: string
  team_id: string
  name: string
  deleted: boolean
  color: string
  real_name: string
  tz: string
  tz_label: string
  tz_offset: number
  profile: {
    avatar_hash: string
    status_text: string
    status_emoji: string
    real_name: string
    display_name: string
    real_name_normalized: string
    display_name_normalized: string
    email: string
    first_name: string
    last_name: string
    image_original?: string
    is_custom_image: boolean
    title: string
    phone: string
    skype: string
    team: string
  }
  is_admin: boolean
  is_owner: boolean
  is_primary_owner: boolean
  is_restricted: boolean
  is_ultra_restricted: boolean
  is_bot: boolean
  updated: number
  is_app_user: boolean
  has_2fa: boolean
}

// ============================================
// Channel Types
// ============================================

export interface SlackChannel {
  id: string
  name: string
  is_channel: boolean
  created: number
  is_archived: boolean
  is_general: boolean
  unlinked: number
  creator: string
  name_normalized: string
  shared_team_ids: string[]
  num_members: number
  is_member: boolean
  is_private: boolean
  is_mpim: boolean
  last_read?: string
  latest?: SlackMessage
  unread_count?: number
  unread_count_display?: number
  topic: {
    value: string
    creator: string
    last_set: number
  }
  purpose: {
    value: string
    creator: string
    last_set: number
  }
}

// ============================================
// Message Types
// ============================================

export interface SlackMessage {
  type: 'message' | 'file' | 'file_comment'
  subtype?: string
  ts: string
  client_msg_id?: string
  team?: string
  user?: string
  bot_id?: string
  username?: string
  text: string
  blocks?: SlackBlock[]
  attachments?: SlackAttachment[]
  files?: SlackFile[]
  upload?: boolean
  display_as_bot?: boolean
  x_reply_broadcast?: boolean
  thread_ts?: string
  reply_count?: number
  reply_users?: string[]
  reply_users_count?: number
  latest_reply?: string
  is_locked?: boolean
  parent_user_id?: string
  edited?: {
    user: string
    ts: string
  }
  reactions?: SlackReaction[]
}

export interface SlackBlock {
  type: string
  block_id?: string
  text?: {
    type: string
    text: string
    emoji?: boolean
    verbatim?: boolean
  }
  elements?: any[]
  fields?: any[]
}

export interface SlackAttachment {
  msg_subtype: string
  fallback: string
  color?: string
  pretext?: string
  author_name?: string
  author_link?: string
  author_icon?: string
  title?: string
  title_link?: string
  text?: string
  image_url?: string
  thumb_url?: string
  footer?: string
  footer_icon?: string
  ts?: string
  fields?: SlackAttachmentField[]
  actions?: any[]
}

export interface SlackAttachmentField {
  title: string
  value: string
  short?: boolean
}

// ============================================
// Reaction Types
// ============================================

export interface SlackReaction {
  name: string
  count: number
  users: string[]
}

// ============================================
// File Types
// ============================================

export interface SlackFile {
  id: string
  created: number
  timestamp: number
  name: string
  title: string
  mimetype: string
  filetype: string
  pretty_type: string
  user: string
  mode: string
  editable: boolean
  is_public: boolean
  public_url_shared: boolean
  display_as_bot: boolean
  username?: string
  size: number
  url_private: string
  url_private_download: string
  thumb_64?: string
  thumb_80?: string
  thumb_360?: string
  thumb_360_w?: number
  thumb_360_h?: number
  thumb_480?: string
  thumb_480_w?: number
  thumb_480_h?: number
  thumb_160?: string
  thumb_720?: string
  thumb_720_w?: number
  thumb_720_h?: number
  original_w?: number
  original_h?: number
  thumb_video?: string
  external_type: string
  is_external: boolean
  external_url: string
  has_rich_preview: boolean
}

// ============================================
// Thread Types
// ============================================

export interface SlackThread {
  messages: SlackMessage[]
  thread_ts: string
  reply_count: number
  reply_users: string[]
  reply_users_count: number
  latest_reply: string
}

// ============================================
// API Response Types
// ============================================

export interface SlackAPIResponse<T = unknown> {
  ok: boolean
  error?: string
  warning?: string
  response_metadata?: {
    next_cursor?: string
    messages?: string[]
    scopes?: string[]
    acceptedScopes?: string[]
  }
  data?: T
  [key: string]: any
}

export interface SlackAuthTestResponse {
  ok: boolean
  url: string
  team: string
  user: string
  team_id: string
  user_id: string
  bot_id?: string
  error?: string
}

export interface SlackConversationsListResponse extends SlackAPIResponse {
  channels: SlackChannel[]
}

export interface SlackConversationsHistoryResponse extends SlackAPIResponse {
  messages: SlackMessage[]
  has_more: boolean
  pin_count?: number
  channel_actions_ts?: string
  channel_actions_count?: number
}

export interface SlackConversationsRepliesResponse extends SlackAPIResponse {
  messages: SlackMessage[]
  has_more: boolean
  thread_ts?: string
  reply_count?: number
  reply_users?: string[]
  reply_users_count?: number
  latest_reply?: string
}

export interface SlackUsersListResponse extends SlackAPIResponse {
  members: SlackUser[]
  cache_ts?: number
  response_metadata?: {
    next_cursor?: string
  }
}

export interface SlackFilesListResponse extends SlackAPIResponse {
  files: SlackFile[]
  paging: {
    count: number
    total: number
    page: number
    pages: number
  }
}

// ============================================
// Rate Limit Types
// ============================================

export interface SlackRateLimitInfo {
  retryAfter: number
  scope: string
}

// ============================================
// Adapter-specific Types
// ============================================

export interface SlackAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: {
      from: string
      to: string
    }
    sources: string[]
    messageCount: number
    channelCount: number
    reactionCount: number
    threadCount: number
    fileCount: number
  }
  personalitySignals?: {
    voice: {
      emojiUsage: Array<{ emoji: string; count: number }>
      commonPhrases: string[]
    }
    communication: {
      threadCount: number
      replyCount: number
      reactionCount: number
    }
    interests: {
      channels: string[]
      mentions: string[]
      domains: string[]
    }
    collaboration: {
      sharedFiles: number
      channelsParticipated: number
    }
  }
}

export interface SlackFetchOptions {
  limit?: number
  startDate?: Date
  endDate?: Date
  includeReplies?: boolean
  includeReactions?: boolean
  includeThreads?: boolean
  channelIds?: string[]
  maxRepliesPerMessage?: number
  excludeArchivedChannels?: boolean
}
