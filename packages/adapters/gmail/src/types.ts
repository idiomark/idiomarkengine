/**
 * Gmail API Response Types
 *
 * Types for Gmail REST API v1 responses
 * https://developers.google.com/gmail/api/reference/rest
 */

// User Profile Types
export interface GmailProfile {
  emailAddress: string
  messagesTotal: number
  threadsTotal: number
  historyId: string
}

export interface GmailUser {
  id: string
  emailAddress: string
  displayName?: string
  pictureUrl?: string
  threadsTotal: number
  messagesTotal: number
  historyId: string
}

// Message Types
export interface GmailMessage {
  id: string
  threadId: string
  labelIds: string[]
  snippet: string
  historyId: string
  internalDate: string
  payload?: GmailMessagePayload
  sizeEstimate: number
  raw?: string
}

export interface GmailMessagePayload {
  partId: string
  mimeType: string
  filename: string
  headers: GmailMessageHeader[]
  body: GmailMessageBody
  parts?: GmailMessagePayload[]
}

export interface GmailMessageHeader {
  name: string
  value: string
}

export interface GmailMessageBody {
  attachmentId?: string
  size: number
  data?: string
}

export interface GmailMessageListResponse {
  messages: GmailMessageListItem[]
  nextPageToken?: string
  resultSizeEstimate: number
}

export interface GmailMessageListItem {
  id: string
  threadId: string
  snippet?: string
}

// Thread Types
export interface GmailThread {
  id: string
  historyId: string
  messages: GmailMessage[]
  snippet?: string
}

export interface GmailThreadListResponse {
  threads: GmailThreadListItem[]
  nextPageToken?: string
  resultSizeEstimate: number
}

export interface GmailThreadListItem {
  id: string
  snippet?: string
  historyId?: string
}

// Label Types
export interface GmailLabel {
  id: string
  name: string
  messageListVisibility: 'show' | 'hide'
  labelListVisibility: 'labelShow' | 'labelHide'
  type: 'user' | 'system'
  messagesTotal?: number
  threadsTotal?: number
  color?: GmailLabelColor
  messagesUnread?: number
  threadsUnread?: number
}

export interface GmailLabelColor {
  textColor: string
  backgroundColor: string
}

// Draft Types
export interface GmailDraft {
  id: string
  message: GmailMessage
}

export interface GmailDraftListResponse {
  drafts: GmailDraft[]
  nextPageToken?: string
  resultSizeEstimate: number
}

// Attachment Types
export interface GmailAttachment {
  attachmentId: string
  size: number
  data: string
}

export interface GmailMessagePart {
  partId?: string
  mimeType?: string
  filename?: string
  headers?: GmailMessageHeader[]
  body?: {
    attachmentId?: string
    size: number
    data?: string
  }
  parts?: GmailMessagePart[]
}

// History Types
export interface GmailHistory {
  id: string
  messagesAdded?: GmailMessageAdded[]
  messagesDeleted?: GmailMessageDeleted[]
  labelsAdded?: GmailLabelChange[]
  labelsRemoved?: GmailLabelChange[]
}

export interface GmailMessageAdded {
  message: GmailMessage
}

export interface GmailMessageDeleted {
  message: GmailMessage
}

export interface GmailLabelChange {
  message: GmailMessage
  labelIds: string[]
}

// Batch Request Types
export interface GmailBatchRequest {
  path: string
  method: string
  headers?: Record<string, string>
}

export interface GmailBatchResponse {
  status: number
  headers?: Record<string, string>
  body?: string
}

// Search/Query Types
export interface GmailSearchQuery {
  q?: string
  labelIds?: string[]
  includeSpamTrash?: boolean
  maxResults?: number
  pageToken?: string
}

// Parsed Email Content (for analysis)
export interface GmailParsedContent {
  from: string
  to: string[]
  cc?: string[]
  bcc?: string[]
  subject: string
  bodyPlain?: string
  bodyHtml?: string
  date: string
  inReplyTo?: string
  references?: string[]
  messageId: string
  threadId: string
  labels: string[]
  attachments: GmailAttachmentInfo[]
  signature?: string
}

export interface GmailAttachmentInfo {
  filename: string
  mimeType: string
  size: number
  attachmentId?: string
}

// Personality Analysis Types
export interface GmailPersonalitySignals {
  communicationPatterns: {
    averageResponseTime?: number
    emailFrequency: number
    timeOfDayPreferences: Record<string, number>
    dayOfWeekPreferences: Record<string, number>
  }
  writingStyle: {
    greetingPatterns: string[]
    closingPatterns: string[]
    signatureUsage: string[]
    formalityLevel: 'formal' | 'casual' | 'mixed'
    typicalLength: { min: number; max: number; average: number }
  }
  interactionPatterns: {
    toRecipients: string[]
    ccRecipients: string[]
    replyFrequency: number
    forwardFrequency: number
    threadInitiationRate: number
  }
  topicPreferences: {
    subjects: string[]
    commonKeywords: string[]
    domains: string[]
  }
}

// Error Types
export interface GmailError {
  error: {
    code: number
    message: string
    status: string
    errors?: Array<{
      message: string
      domain: string
      reason: string
    }>
  }
}

// Watch/Push Notification Types
export interface GmailWatchRequest {
  labelIds: string[]
  topicName: string
}

export interface GmailWatchResponse {
  historyId: string
  expiration: string
}

// SMTP Settings Types
export interface GmailSmtpInfo {
  host: string
  port: number
  username: string
  security: string
}

export interface GmailSmtpSettings {
  host: string
  port: number
  username: string
  password: string
  securityMode: string
}

// Send As Settings Types
export interface GmailSendAs {
  sendAsEmail: string
  displayName?: string
  replyToAddress?: string
  signature?: string
  isDefault: boolean
  treatAsAlias: boolean
  smtpMsa?: GmailSmtpInfo
  verificationStatus: string
}

// Filter Types
export interface GmailFilter {
  id: string
  criteria: GmailFilterCriteria
  action: GmailFilterAction
}

export interface GmailFilterCriteria {
  from?: string
  to?: string
  subject?: string
  query?: string
  hasAttachment?: boolean
  negatedQuery?: string
}

export interface GmailFilterAction {
  addLabelIds?: string[]
  removeLabelIds?: string[]
  forward?: string
}

// Auto-forwarding Types
export interface GmailAutoForwarding {
  enabled: boolean
  emailAddress?: string
  disposition: string
}

// IMAP Settings Types
export interface GmailImapSettings {
  enabled: boolean
  autoExpunge: boolean
  expungeBehavior: string
  maxFolderSize: number
}

// POP Settings Types
export interface GmailPopSettings {
  accessWindow: string
  disposition: string
}

// Vacation Responder Types
export interface GmailVacationResponder {
  enableAutoReply: boolean
  responseBodyPlainText?: string
  responseBodyHtml?: string
  subject?: string
  restrictToContacts: boolean
  restrictToDomain: boolean
  startTime?: string
  endTime?: string
}

// Pagination Types
export interface GmailPaginationParams {
  maxResults?: number
  pageToken?: string
}

export interface GmailPaginationResponse {
  nextPageToken?: string
  resultSizeEstimate: number
}

// Delegation Types
export interface GmailDelegate {
  delegateEmail: string
  verificationStatus: string
}
