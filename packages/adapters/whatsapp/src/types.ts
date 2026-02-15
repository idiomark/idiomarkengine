/**
 * WhatsApp Data Types
 *
 * Types for WhatsApp chat data exported from various sources:
 * - Email chat export (txt format from WhatsApp)
 * - Third-party database exports (e.g., WhatsApp Viewer, etc.)
 * - Unofficial library formats (whatsapp-web.js compatible)
 */

// ============================================================================
// Authentication Types
// ============================================================================

export type WhatsAppAuthType = 'local-export' | 'session-file' | 'qr-code' | 'paired-device'

export interface WhatsAppAuth {
  type: WhatsAppAuthType
  // For local-export: path to exported chat file
  exportPath?: string
  // For session-file: path to saved session data
  sessionPath?: string
  // For qr-code/paired-device: phone number to link
  phoneNumber?: string
  // Optional: client ID for tracking sessions
  clientId?: string
}

// ============================================================================
// Message Types (from various export formats)
// ============================================================================

/**
 * Raw WhatsApp message from exported chat file
 * Format: [Date, Time] Author: Message
 */
export interface WhatsAppMessage {
  id: string
  timestamp: number
  date: string
  time: string
  author: string
  text: string
  isFromMe: boolean
  chatId: string
  metadata?: {
    hasMedia?: boolean
    mediaType?: 'image' | 'video' | 'audio' | 'document' | 'sticker' | 'location' | 'contact'
    isQuoted?: boolean
    quotedMessageId?: string
    isForwarded?: boolean
    forwardCount?: number
    editCount?: number
  }
}

/**
 * Chat conversation metadata
 */
export interface WhatsAppChat {
  id: string
  name: string
  isGroup: boolean
  participants?: string[]
  participantCount?: number
  createdAt?: number
  lastMessageAt?: number
  messageCount: number
  unreadCount?: number
  isPinned?: boolean
  isArchived?: boolean
  isMuted?: boolean
  metadata?: {
    groupName?: string
    groupDescription?: string
    groupInviteLink?: string
    broadcastList?: boolean
  }
}

/**
 * Contact information
 */
export interface WhatsAppContact {
  id: string
  name: string
  phoneNumber?: string
  profilePicUrl?: string
  status?: string
  isBusiness?: boolean
  businessDescription?: string
  businessCategory?: string
  about?: string
  lastSeen?: number
  isBlocked?: boolean
  isMyContact?: boolean
}

/**
 * Profile information for the authenticated user
 */
export interface WhatsAppProfile {
  id: string
  name: string
  phoneNumber: string
  status?: string
  profilePicUrl?: string
  about?: string
  isBusiness?: boolean
  businessProfile?: {
    description?: string
    category?: string
    email?: string
    websites?: string[]
    address?: string
  }
}

// ============================================================================
// Export Format Types
// ============================================================================

/**
 * Parsed WhatsApp email export (txt format)
 * Lines like:
 * [12/31/23, 9:41:23 AM] John Doe: This is a message
 * [12/31/23, 9:42:15 AM] Messages to this chat are now secured with end-to-end encryption.
 */
export interface WhatsAppExport {
  source: 'email-export' | 'database-export' | 'api'
  format: 'txt' | 'json' | 'db'
  chats: WhatsAppChat[]
  contacts: WhatsAppContact[]
  profile?: WhatsAppProfile
  messages: WhatsAppMessage[]
  metadata?: {
    exportDate?: string
    startDate?: string
    endDate?: string
    totalMessages?: number
    totalChats?: number
    exportTool?: string
    version?: string
  }
}

/**
 * Line parsed from WhatsApp export text file
 */
export interface ParsedExportLine {
  raw: string
  timestamp: number
  date: string
  time: string
  author: string
  text: string
  isSystemMessage: boolean
  isValid: boolean
}

// ============================================================================
// WhatsApp Web.js Compatible Types
// ============================================================================

/**
 * Message structure compatible with whatsapp-web.js library
 * Used when users provide session data from whatsapp-web.js
 */
export interface WhatsAppWebMessage {
  id: string
  body: string
  type: 'chat' | 'image' | 'video' | 'audio' | 'document' | 'sticker' | 'location' | 'contact' | 'unknown'
  from: string
  to: string
  fromMe: boolean
  timestamp: number
  hasMedia: boolean
  acknowledgment?: number
  ack?: 0 | 1 | 2 | 3
  mentions?: string[]
  hasQuotedMsg?: boolean
  quotedMsg?: WhatsAppWebMessage
  forwardedScore?: number
  isForwarded?: boolean
  author?: string
  chatId: string
}

/**
 * Chat structure compatible with whatsapp-web.js
 */
export interface WhatsAppWebChat {
  id: string
  name: string
  isGroup: boolean
  isReadOnly: boolean
  unreadCount: number
  timestamp: number
  archived: boolean
  pinned: boolean
  lastMessage?: WhatsAppWebMessage
  participants?: WhatsAppWebParticipant[]
}

export interface WhatsAppWebParticipant {
  id: {
    server: string
    user: string
    _serialized: string
  }
  isAdmin?: boolean
}

/**
 * Contact structure compatible with whatsapp-web.js
 */
export interface WhatsAppWebContact {
  id: {
    server: string
    user: string
    _serialized: string
  }
  number: string
  isBusiness: boolean
  isEnterprise: boolean
  isMyContact: boolean
  isBlocked: boolean
  isWAContact: boolean
  profilePicUrl?: string
  pushname?: string
  statusMute?: boolean
  name?: string
  verifyLevel?: number
}

/**
 * Client info from whatsapp-web.js
 */
export interface WhatsAppWebClientInfo {
  id: string
  name: string
  pushname: string
  phoneNumber: string
  waId: string
  profilePicUrl?: string
  isBusiness: boolean
}

// ============================================================================
// Database Export Types
// ============================================================================

/**
 * Schema for exported WhatsApp database
 * (e.g., from Android backup using WhatsApp Viewer or similar tools)
 */
export interface WhatsAppDatabaseExport {
  version: number
  exportDate: string
  messages: WhatsAppMessage[]
  chats: WhatsAppChat[]
  contacts: WhatsAppContact[]
  metadata?: {
    sourceDevice?: string
    waVersion?: string
    exportMethod?: string
  }
}

// ============================================================================
// Analysis Types
// ============================================================================

/**
 * Communication pattern metrics for personality analysis
 */
export interface WhatsAppCommunicationPattern {
  messageFrequency: {
    daily: number
    hourly: Map<number, number>
    weekly: Map<number, number>
  }
  responseTime: {
    average: number
    median: number
    distribution: number[]
  }
  messageLength: {
    average: number
    median: number
    max: number
    min: number
  }
  emojiUsage: {
    count: number
    frequency: number
    topEmojis: Array<{ emoji: string; count: number }>
  }
  timeOfDay: {
    morning: number
    afternoon: number
    evening: number
    night: number
  }
  conversationStarters: number
  questionsAsked: number
  exclamationCount: number
}

/**
 * Group chat participation metrics
 */
export interface WhatsAppGroupMetrics {
  totalGroups: number
  messagesByGroup: Map<string, number>
  groupLeadership: {
    groupsCreated: number
    groupsAdmin: number
  }
  groupParticipation: {
    messagesInGroups: number
    messagesInDirect: number
    ratio: number
  }
}

// ============================================================================
// Error Types
// ============================================================================

export interface WhatsAppError {
  code: string
  message: string
  details?: unknown
  timestamp: number
}

export type WhatsAppErrorCode =
  | 'INVALID_EXPORT_FORMAT'
  | 'FILE_NOT_FOUND'
  | 'PARSE_ERROR'
  | 'AUTH_FAILED'
  | 'SESSION_EXPIRED'
  | 'CONNECTION_ERROR'
  | 'PERMISSION_DENIED'
  | 'UNSUPPORTED_FORMAT'
  | 'INVALID_DATA'

export class WhatsAppAdapterError extends Error {
  code: WhatsAppErrorCode
  details?: unknown

  constructor(code: WhatsAppErrorCode, message: string, details?: unknown) {
    super(message)
    this.name = 'WhatsAppAdapterError'
    this.code = code
    this.details = details
  }
}
