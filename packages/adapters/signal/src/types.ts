/**
 * Signal Adapter Types
 *
 * Types for Signal Desktop local data export (SQLite database)
 * Signal Desktop stores data in a SQLite database at:
 * - Windows: %AppData%\Signal\sql\db.sqlite
 * - macOS: ~/Library/Application Support/Signal/sql/db.sqlite
 * - Linux: ~/.config/Signal/sql/db.sqlite
 */

// ============================================
// Authentication Types
// ============================================

export interface SignalAuth {
  /** Path to the Signal Desktop SQLite database file */
  databasePath: string
  /** Optional phone number for filtering */
  phoneNumber?: string
  /** Optional profile name */
  profileName?: string
}

// ============================================
// Signal Database Schema Types
// ============================================

/**
 * Raw message from Signal database
 * Based on Signal Desktop's SQLite schema
 */
export interface SignalDbMessage {
  id: string
  json?: string
  body?: string
  conversationId: string
  type: 'incoming' | 'outgoing'
  sent_at: number
  received_at: number
  expires_at: number
  read_status: number
  schemaVersion?: number
  /** For group messages */
  group_v2?: {
    id: string
    revision: number
    masterKey: string
  }
  /** For edited messages */
  editState?: {
    targetSentTimestamp?: number
    dataMessage?: {
      body?: string
    }
  }
  /** Quote/reply information */
  quote?: {
    id: number
    author: string
    text?: string
    referencedMessageNotFound: boolean
  }
  /** Attachments */
  attachments?: Array<{
    contentType: string
    fileName?: string
    fileSize?: number
    flags?: number
    key?: string
    digest?: Array<number>
    url?: string
    thumbnail?: {
      contentType: string
      width: number
      height: number
    }
  }>
  /** Reactions */
  reactions?: Array<{
    emoji: string
    removed: boolean
    from: {
      id: string
      name?: string
      phoneNumber?: string
    }
    timestamp: number
  }>
  /** Mentions */
  bodyRanges?: Array<{
    start: number
    length: number
    mentionUuid?: string
  }>
  /** Stickers */
  sticker?: {
    packId: string
    stickerId: number
    data?: {
      packId?: string
      stickerId?: number
      emoji?: string
      hash?: Array<number>
    }
  }
  /** Contact info */
  contact?: {
    name?: string
    number?: string
    avatar?: {
      path?: string
    }
  }
  /** Call information */
  call?: {
    callId?: string
    type: 'audio' | 'video'
    direction: 'incoming' | 'outgoing'
    state: 'incoming' | 'outgoing' | 'accepted' | 'not-accepted' | 'missed' | 'ended_by_remote' | 'ended_by_timeout'
    timestamp?: number
  }
  /** Payment info */
  payment?: {
    note?: string
    state?: string
  }
}

/**
 * Raw conversation from Signal database
 */
export interface SignalDbConversation {
  id: string
  activeAt: number
  type: 'private' | 'group' | 'note' | 'story'
  e164?: string
  username?: string
  serviceId?: string
  groupId?: string
  name?: string
  profileName?: string
  avatarPath?: string
  /** Group specific fields */
  groupVersion?: number
  members?: string[]
  left?: boolean
  expireTimer?: number
  /** Story related */
  isArchived?: boolean
  isPinned?: boolean
  /** Messages statistics */
  unreadCount?: number
  mentionedUs?: boolean
  /** Last message preview */
  lastMessage?: {
    status: string
    text?: string
    timestamp?: number
  }
}

/**
 * Raw contact from Signal database
 */
export interface SignalDbContact {
  id: string
  name?: string
  profileName?: string
  profileAvatar?: {
    path?: string
  }
  identityKey?: string
  identityState?: 'default' | 'verified' | 'unverified'
  e164?: string
  serviceId?: string
  blocked?: boolean
  whitelisted?: boolean
}

/**
 * Raw group from Signal database
 */
export interface SignalDbGroup {
  id: string
  name?: string
  masterKey: string
  revision: number
  members: string[]
  admins: string[]
  description?: string
  avatarPath?: string
  expireTimer?: number
  inviteLinkPassword?: string
  accessControl?: {
    attributes?: 'all' | 'members' | 'admins'
    members?: 'all' | 'members' | 'admins'
    addFromInviteLink?: 'all' | 'members' | 'admins'
  }
}

/**
 * Reaction data from Signal messages
 */
export interface SignalReaction {
  emoji: string
  removed: boolean
  authorId: string
  authorName?: string
  timestamp: number
}

/**
 * Attachment metadata from Signal messages
 */
export interface SignalAttachment {
  contentType: string
  fileName?: string
  fileSize?: number
  width?: number
  height?: number
  thumbnail?: boolean
  voiceNote?: boolean
  borderless?: boolean
  gif?: boolean
}

/**
 * Edit state for messages
 */
export interface SignalEditState {
  originalSentTimestamp?: number
  editedBody?: string
}

// ============================================
// Normalized Types for Idiomark
// ============================================

/**
 * Normalized message content for Idiomark analysis
 */
export interface SignalMessage {
  id: string
  conversationId: string
  type: 'incoming' | 'outgoing'
  text: string
  timestamp: number
  editedAt?: number
  expiresAt?: number
  read: boolean
  author?: {
    id: string
    name?: string
    phoneNumber?: string
  }
  quote?: {
    text: string
    author: string
  }
  reactions: SignalReaction[]
  attachments: SignalAttachment[]
  hasMentions: boolean
  hasSticker: boolean
  isGroupMessage: boolean
  isEdited: boolean
  callType?: 'audio' | 'video' | null
  callDirection?: 'incoming' | 'outgoing' | null
}

/**
 * Normalized conversation for Idiomark analysis
 */
export interface SignalConversation {
  id: string
  type: 'private' | 'group' | 'note' | 'story'
  name?: string
  profileName?: string
  phoneNumber?: string
  username?: string
  memberCount?: number
  isGroup: boolean
  isActive: boolean
  lastActivity?: number
  messageCount?: number
  unreadCount?: number
  isArchived: boolean
  isPinned: boolean
}

/**
 * Normalized contact for Idiomark analysis
 */
export interface SignalContact {
  id: string
  name?: string
  profileName?: string
  phoneNumber?: string
  username?: string
  hasAvatar: boolean
  isBlocked: boolean
  isWhitelisted: boolean
  verificationStatus: 'default' | 'verified' | 'unverified'
}

// ============================================
// Export Options
// ============================================

export interface SignalFetchOptions {
  /** Include direct messages (1-on-1 conversations) */
  includeDirectMessages?: boolean
  /** Include group conversations */
  includeGroupMessages?: boolean
  /** Include story replies */
  includeStories?: boolean
  /** Include reactions in the data */
  includeReactions?: boolean
  /** Include attachment metadata */
  includeAttachments?: boolean
  /** Include quote/reply information */
  includeQuotes?: boolean
  /** Include message edits */
  includeEdits?: boolean
  /** Maximum messages per conversation */
  maxMessagesPerConversation?: number
  /** Filter by conversation IDs */
  conversationIds?: string[]
  /** Filter by date range */
  startDate?: Date
  endDate?: Date
  /** Minimum message length (to filter out noise) */
  minMessageLength?: number
  /** Include deleted messages (expiring messages) */
  includeExpiredMessages?: boolean
}

// ============================================
// Statistics Types
// ============================================

export interface SignalMessageStatistics {
  totalMessages: number
  incomingMessages: number
  outgoingMessages: number
  editedMessages: number
  messagesWithReactions: number
  messagesWithAttachments: number
  messagesWithQuotes: number
  directMessages: number
  groupMessages: number
  averageMessageLength: number
  mostActiveConversations: Array<{
    conversationId: string
    name?: string
    messageCount: number
  }>
  hourlyDistribution: Array<{
    hour: number
    count: number
  }>
  dailyDistribution: Array<{
    day: number
    count: number
  }>
}

export interface SignalConversationStatistics {
  totalConversations: number
  directConversations: number
  groupConversations: number
  activeConversations: number
  archivedConversations: number
  pinnedConversations: number
  totalUnreadMessages: number
}

// ============================================
// Adapter Output Types
// ============================================

export interface SignalAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: {
      from: string
      to: string
    }
    sources: string[]
    statistics: {
      messages: SignalMessageStatistics
      conversations: SignalConversationStatistics
    }
  }
}

// ============================================
// Error Types
// ============================================

export class SignalAdapterError extends Error {
  constructor(
    message: string,
    public code: string,
    public details?: unknown
  ) {
    super(message)
    this.name = 'SignalAdapterError'
  }
}

export class SignalDatabaseError extends SignalAdapterError {
  constructor(message: string, details?: unknown) {
    super(message, 'DATABASE_ERROR', details)
    this.name = 'SignalDatabaseError'
  }
}

export class SignalAuthError extends SignalAdapterError {
  constructor(message = 'Signal database authentication failed') {
    super(message, 'AUTH_FAILED')
    this.name = 'SignalAuthError'
  }
}

export class SignalParseError extends SignalAdapterError {
  constructor(message: string, details?: unknown) {
    super(message, 'PARSE_ERROR', details)
    this.name = 'SignalParseError'
  }
}

export class SignalConfigError extends SignalAdapterError {
  constructor(message: string) {
    super(message, 'CONFIG_ERROR')
    this.name = 'SignalConfigError'
  }
}
