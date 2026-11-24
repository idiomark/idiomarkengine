/**
 * Gmail Adapter for Idiomark
 *
 * Fetches emails, threads, drafts, and labels from Gmail
 * for personality analysis via the Idiomark protocol.
 *
 * Gmail API Documentation: https://developers.google.com/gmail/api/guides/
 */

import type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent
} from '@idiomark/core'

export type {
  GmailProfile,
  GmailUser,
  GmailMessage,
  GmailMessagePayload,
  GmailMessageHeader,
  GmailMessageBody,
  GmailMessageListResponse,
  GmailMessageListItem,
  GmailThread,
  GmailThreadListResponse,
  GmailThreadListItem,
  GmailLabel,
  GmailLabelColor,
  GmailDraft,
  GmailDraftListResponse,
  GmailAttachment,
  GmailMessagePart,
  GmailHistory,
  GmailParsedContent,
  GmailPersonalitySignals,
  GmailError
} from './types'

import type {
  GmailProfile,
  GmailMessage,
  GmailMessageListResponse,
  GmailMessageListItem,
  GmailThread,
  GmailThreadListResponse,
  GmailThreadListItem,
  GmailLabel,
  GmailDraft,
  GmailDraftListResponse,
  GmailMessagePart,
  GmailParsedContent,
  GmailPersonalitySignals,
  GmailAttachmentInfo,
  GmailError
} from './types'

export interface GmailAuth {
  accessToken: string
  userId?: string // 'me' for authenticated user (default)
}

export interface GmailAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
  }
}

export class GmailAdapter implements PlatformAdapter {
  readonly name = 'gmail'
  private auth: GmailAuth
  private baseURL = 'https://gmail.googleapis.com/gmail/v1/users'

  // Rate limiting state - Gmail: 250 quota units per day per user
  // Cost breakdown: get (1), list (1-100), getAttachment (5), etc.
  private rateLimiter = {
    quotaUsed: 0,
    quotaLimit: 250,
    resetTime: new Date().setHours(24, 0, 0, 0), // Reset at midnight
    requestCount: 0
  }

  // Cached user data
  private userProfile?: GmailProfile
  private labels: Map<string, GmailLabel> = new Map()

  constructor(auth: GmailAuth) {
    this.auth = {
      accessToken: auth.accessToken,
      userId: auth.userId || 'me'
    }
  }

  /**
   * Authenticate with Gmail and fetch user profile
   */
  async authenticate(): Promise<boolean> {
    try {
      const profile = await this.fetchUserProfile()

      if (!profile) {
        return false
      }

      this.userProfile = profile
      return true
    } catch (error) {
      console.error('Gmail authentication error:', error)
      return false
    }
  }

  /**
   * Fetch all relevant data from Gmail for personality analysis
   */
  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    const { limit = 100, startDate, endDate, includeReplies = true } = options

    // Ensure we're authenticated
    if (!this.userProfile) {
      const authenticated = await this.authenticate()
      if (!authenticated) {
        throw new Error('Gmail authentication failed')
      }
    }

    const allContent: RawContent[] = []
    const sources: string[] = []

    try {
      // 1. Fetch user profile (basic info)
      const profile = await this.fetchUserProfile()
      if (profile) {
        allContent.push(this.profileToRawContent(profile))
        sources.push('profile')
      }

      // 2. Fetch sent emails (primary source for personality analysis)
      const sentMessages = await this.fetchMessages({
        query: 'in:sent',
        limit: Math.floor(limit * 0.5), // 50% from sent
        startDate,
        endDate
      })
      allContent.push(...sentMessages.map(m => this.messageToRawContent(m)))
      sources.push('sent_messages')

      // 3. Fetch received emails (for reply patterns, greeting analysis)
      if (includeReplies) {
        const receivedMessages = await this.fetchMessages({
          query: 'in:inbox -in:spam -in:trash',
          limit: Math.floor(limit * 0.3), // 30% from inbox
          startDate,
          endDate
        })
        allContent.push(...receivedMessages.map(m => this.messageToRawContent(m)))
        sources.push('received_messages')
      }

      // 4. Fetch threads (for conversation patterns)
      const threads = await this.fetchThreads({
        query: 'in:sent OR in:inbox',
        limit: Math.floor(limit * 0.2), // 20% from threads
        startDate,
        endDate
      })
      allContent.push(...threads.map(t => this.threadToRawContent(t)))
      sources.push('threads')

      // 5. Fetch drafts (for incomplete thoughts, email drafting style)
      const drafts = await this.fetchDrafts({ limit: 10 })
      allContent.push(...drafts.map(d => this.draftToRawContent(d)))
      sources.push('drafts')

      // 6. Fetch labels (for organizational patterns)
      const userLabels = await this.fetchLabels()
      if (userLabels.length > 0) {
        allContent.push(...userLabels.map(l => this.labelToRawContent(l)))
        sources.push('labels')
      }

      return allContent
    } catch (error) {
      throw new Error(`Failed to fetch Gmail data: ${(error as Error).message}`)
    }
  }

  /**
   * Normalize raw Gmail content to standard format
   */
  normalize(raw: RawContent): NormalizedContent {
    return raw as unknown as NormalizedContent
  }

  /**
   * Fetch user profile data
   */
  async fetchUserProfile(): Promise<GmailProfile | null> {
    try {
      const response = await this.makeRequest<GmailProfile>('/profile')

      if (!response.ok || !response.data) {
        return null
      }

      this.userProfile = response.data
      return response.data
    } catch {
      return null
    }
  }

  /**
   * Fetch messages with optional query
   */
  async fetchMessages(options: {
    query?: string
    limit?: number
    startDate?: Date
    endDate?: Date
    pageToken?: string
  } = {}): Promise<GmailMessage[]> {
    const { query = '', limit = 100, startDate, endDate, pageToken } = options

    // Build query string with date range
    let finalQuery = query
    if (startDate) {
      finalQuery += ` after:${Math.floor(startDate.getTime() / 1000)}`
    }
    if (endDate) {
      finalQuery += ` before:${Math.floor(endDate.getTime() / 1000)}`
    }

    const messages: GmailMessage[] = []

    try {
      // First, get the list of message IDs
      const queryParams = new URLSearchParams({
        q: finalQuery,
        maxResults: limit.toString()
      })

      if (pageToken) {
        queryParams.set('pageToken', pageToken)
      }

      const listResponse = await this.makeRequest<GmailMessageListResponse>(
        `/messages?${queryParams.toString()}`
      )

      if (!listResponse.ok || !listResponse.data) {
        return []
      }

      const messageList = listResponse.data

      // Fetch full message details for each
      const batchSize = 10
      for (let i = 0; i < messageList.messages.length; i += batchSize) {
        const batch = messageList.messages.slice(i, i + batchSize)

        const fullMessages = await Promise.all(
          batch.map(msg => this.fetchMessageById(msg.id))
        )

        messages.push(...fullMessages.filter((m): m is GmailMessage => m !== null))

        // Check rate limit between batches
        if (i + batchSize < messageList.messages.length) {
          await this.checkRateLimit()
        }
      }

      // Pagination
      if (messageList.nextPageToken && messages.length < limit) {
        const remaining = limit - messages.length
        const nextPageMessages = await this.fetchMessages({
          query: finalQuery,
          limit: remaining,
          startDate,
          endDate,
          pageToken: messageList.nextPageToken
        })
        messages.push(...nextPageMessages)
      }

      return messages.slice(0, limit)
    } catch {
      return []
    }
  }

  /**
   * Fetch a single message by ID
   */
  async fetchMessageById(messageId: string): Promise<GmailMessage | null> {
    try {
      const response = await this.makeRequest<GmailMessage>(
        `/messages/${messageId}`
      )

      return response.ok ? response.data || null : null
    } catch {
      return null
    }
  }

  /**
   * Fetch threads with optional query
   */
  async fetchThreads(options: {
    query?: string
    limit?: number
    startDate?: Date
    endDate?: Date
    pageToken?: string
  } = {}): Promise<GmailThread[]> {
    const { query = '', limit = 50, startDate, endDate, pageToken } = options

    // Build query string with date range
    let finalQuery = query
    if (startDate) {
      finalQuery += ` after:${Math.floor(startDate.getTime() / 1000)}`
    }
    if (endDate) {
      finalQuery += ` before:${Math.floor(endDate.getTime() / 1000)}`
    }

    const threads: GmailThread[] = []

    try {
      const queryParams = new URLSearchParams({
        q: finalQuery,
        maxResults: limit.toString()
      })

      if (pageToken) {
        queryParams.set('pageToken', pageToken)
      }

      const listResponse = await this.makeRequest<GmailThreadListResponse>(
        `/threads?${queryParams.toString()}`
      )

      if (!listResponse.ok || !listResponse.data) {
        return []
      }

      const threadList = listResponse.data

      // Fetch full thread details for each (expensive operation)
      const batchSize = 5 // Smaller batch for thread details
      for (let i = 0; i < threadList.threads.length; i += batchSize) {
        const batch = threadList.threads.slice(i, i + batchSize)

        const fullThreads = await Promise.all(
          batch.map(thread => this.fetchThreadById(thread.id))
        )

        threads.push(...fullThreads.filter((t): t is GmailThread => t !== null))

        // Check rate limit between batches
        if (i + batchSize < threadList.threads.length) {
          await this.checkRateLimit()
        }
      }

      return threads.slice(0, limit)
    } catch {
      return []
    }
  }

  /**
   * Fetch a single thread by ID
   */
  async fetchThreadById(threadId: string): Promise<GmailThread | null> {
    try {
      const response = await this.makeRequest<GmailThread>(
        `/threads/${threadId}`
      )

      return response.ok ? response.data || null : null
    } catch {
      return null
    }
  }

  /**
   * Fetch drafts
   */
  async fetchDrafts(options: { limit?: number } = {}): Promise<GmailDraft[]> {
    const { limit = 10 } = options

    try {
      const queryParams = new URLSearchParams({
        maxResults: limit.toString()
      })

      const response = await this.makeRequest<GmailDraftListResponse>(
        `/drafts?${queryParams.toString()}`
      )

      if (!response.ok || !response.data) {
        return []
      }

      return response.data.drafts.slice(0, limit)
    } catch {
      return []
    }
  }

  /**
   * Fetch all labels (for organizational patterns)
   */
  async fetchLabels(): Promise<GmailLabel[]> {
    try {
      const response = await this.makeRequest<GmailLabel[]>('/labels')

      if (!response.ok || !response.data) {
        return []
      }

      // Cache labels
      response.data.forEach(label => {
        this.labels.set(label.id, label)
      })

      // Return only user labels (exclude system labels like INBOX, SENT, etc.)
      return response.data.filter(label => label.type === 'user')
    } catch {
      return []
    }
  }

  /**
   * Parse message content for personality analysis
   */
  parseMessageContent(message: GmailMessage): GmailParsedContent | null {
    if (!message.payload) {
      return null
    }

    const headers = message.payload.headers || []
    const getHeader = (name: string) => headers.find(h => h.name.toLowerCase() === name.toLowerCase())?.value || ''

    const from = getHeader('From')
    const to = getHeader('To').split(',').map(e => e.trim()).filter(Boolean)
    const cc = getHeader('Cc').split(',').map(e => e.trim()).filter(Boolean)
    const bcc = getHeader('Bcc').split(',').map(e => e.trim()).filter(Boolean)
    const subject = getHeader('Subject')
    const date = getHeader('Date')
    const inReplyTo = getHeader('In-Reply-To')
    const references = getHeader('References').split(/[\s,]+/).filter(Boolean)
    const messageId = getHeader('Message-ID')

    // Extract body text
    let bodyPlain: string | undefined
    let bodyHtml: string | undefined

    const extractBody = (part: GmailMessagePart): void => {
      if (part.mimeType === 'text/plain' && part.body?.data) {
        bodyPlain = this.base64UrlDecode(part.body.data)
      } else if (part.mimeType === 'text/html' && part.body?.data) {
        bodyHtml = this.base64UrlDecode(part.body.data)
      }

      // Recursively check nested parts
      if (part.parts) {
        for (const subPart of part.parts) {
          extractBody(subPart)
        }
      }
    }

    if (message.payload) {
      extractBody(message.payload)
    }

    // Extract labels
    const labels = message.labelIds || []

    // Extract attachment info
    const attachments: GmailAttachmentInfo[] = []
    const extractAttachments = (part: GmailMessagePart): void => {
      if (part.filename && part.body?.attachmentId) {
        attachments.push({
          filename: part.filename,
          mimeType: part.mimeType || 'application/octet-stream',
          size: part.body.size,
          attachmentId: part.body.attachmentId
        })
      }

      if (part.parts) {
        for (const subPart of part.parts) {
          extractAttachments(subPart)
        }
      }
    }

    if (message.payload) {
      extractAttachments(message.payload)
    }

    // Extract signature
    const signature = this.extractSignature(bodyPlain || '')

    return {
      from,
      to,
      cc: cc.length > 0 ? cc : undefined,
      bcc: bcc.length > 0 ? bcc : undefined,
      subject,
      bodyPlain,
      bodyHtml,
      date,
      inReplyTo,
      references: references.length > 0 ? references : undefined,
      messageId,
      threadId: message.threadId,
      labels,
      attachments,
      signature
    }
  }

  /**
   * Decode base64url encoded content
   */
  private base64UrlDecode(data: string): string {
    // Replace base64url characters
    let base64 = data.replace(/-/g, '+').replace(/_/g, '/')

    // Add padding if needed
    while (base64.length % 4) {
      base64 += '='
    }

    // Decode
    try {
      return Buffer.from(base64, 'base64').toString('utf-8')
    } catch {
      return ''
    }
  }

  /**
   * Extract email signature from body text
   */
  private extractSignature(body: string): string | undefined {
    if (!body) return undefined

    // Common signature patterns
    const signaturePatterns = [
      /--\s*[\r\n]+(.+)/, // "--" followed by content
      /Best regards,[\r\n]+(.+)/i,
      /Regards,[\r\n]+(.+)/i,
      /Cheers,[\r\n]+(.+)/i,
      /Thanks,[\r\n]+(.+)/i,
      /Thank you,[\r\n]+(.+)/i,
      /Sincerely,[\r\n]+(.+)/i
    ]

    for (const pattern of signaturePatterns) {
      const match = body.match(pattern)
      if (match) {
        const signatureStart = body.indexOf(match[0])
        return body.substring(signatureStart).trim()
      }
    }

    return undefined
  }

  /**
   * Extract personality signals from Gmail content
   */
  extractPersonalitySignals(messages: GmailMessage[], threads: GmailThread[]): GmailPersonalitySignals {
    const parsedMessages = messages
      .map(m => this.parseMessageContent(m))
      .filter((m): m is GmailParsedContent => m !== null)

    // Communication patterns
    const responseTimes: number[] = []
    const timeOfDayPreferences: Record<string, number> = {}
    const dayOfWeekPreferences: Record<string, number> = {}

    // Writing style
    const greetingPatterns: string[] = []
    const closingPatterns: string[] = []
    const signatureUsage: string[] = []
    const emailLengths: number[] = []

    // Interaction patterns
    const toRecipients: string[] = []
    const ccRecipients: string[] = []
    let replyCount = 0
    let forwardCount = 0

    for (const msg of parsedMessages) {
      // Time analysis
      const date = new Date(msg.date)
      if (!isNaN(date.getTime())) {
        const hour = date.getHours().toString()
        const day = date.toLocaleDateString('en-US', { weekday: 'long' })

        timeOfDayPreferences[hour] = (timeOfDayPreferences[hour] || 0) + 1
        dayOfWeekPreferences[day] = (dayOfWeekPreferences[day] || 0) + 1
      }

      // Body length
      if (msg.bodyPlain) {
        emailLengths.push(msg.bodyPlain.length)
      }

      // Greeting patterns (from body start)
      if (msg.bodyPlain) {
        const lines = msg.bodyPlain.split('\n')
        const firstLine = lines[0].trim()
        const greetingPatternsFound = [
          /^Hi\s+\w+/i,
          /^Hello\s+\w+/i,
          /^Hey\s+\w+/i,
          /^Dear\s+\w+/i,
          /^Good\s+(morning|afternoon|evening)/i
        ]

        for (const pattern of greetingPatternsFound) {
          const match = firstLine.match(pattern)
          if (match && !greetingPatterns.includes(match[0])) {
            greetingPatterns.push(match[0])
            break
          }
        }
      }

      // Signature usage
      if (msg.signature && !signatureUsage.includes(msg.signature)) {
        signatureUsage.push(msg.signature)
      }

      // Recipients
      toRecipients.push(...msg.to)
      if (msg.cc) ccRecipients.push(...msg.cc)

      // Reply detection
      if (msg.inReplyTo) replyCount++

      // Forward detection
      if (msg.subject.toLowerCase().startsWith('fwd:') || msg.subject.toLowerCase().includes('fwd:')) {
        forwardCount++
      }
    }

    // Calculate typical length
    const typicalLength = emailLengths.length > 0 ? {
      min: Math.min(...emailLengths),
      max: Math.max(...emailLengths),
      average: emailLengths.reduce((a, b) => a + b, 0) / emailLengths.length
    } : { min: 0, max: 0, average: 0 }

    // Topic preferences (from subjects)
    const subjects = parsedMessages.map(m => m.subject)

    // Common keywords
    const allText = parsedMessages.map(m => m.bodyPlain || '').join(' ')
    const words = allText.toLowerCase().match(/\b[a-z]{4,}\b/g) || []
    const wordFrequency = new Map<string, number>()
    for (const word of words) {
      wordFrequency.set(word, (wordFrequency.get(word) || 0) + 1)
    }
    const commonKeywords = Array.from(wordFrequency.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 50)
      .map(([word]) => word)

    // Extract domains from recipients
    const domains = Array.from(new Set(
      [...toRecipients, ...ccRecipients]
        .map(email => email.split('@')[1])
        .filter(Boolean)
    ))

    return {
      communicationPatterns: {
        emailFrequency: messages.length,
        timeOfDayPreferences,
        dayOfWeekPreferences,
        averageResponseTime: responseTimes.length > 0
          ? responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length
          : undefined
      },
      writingStyle: {
        greetingPatterns,
        closingPatterns,
        signatureUsage,
        formalityLevel: this.detectFormalityLevel(parsedMessages),
        typicalLength
      },
      interactionPatterns: {
        toRecipients: Array.from(new Set(toRecipients)),
        ccRecipients: Array.from(new Set(ccRecipients)),
        replyFrequency: replyCount,
        forwardFrequency: forwardCount,
        threadInitiationRate: threads.filter(t =>
          t.messages[0] && !this.parseMessageContent(t.messages[0])?.inReplyTo
        ).length
      },
      topicPreferences: {
        subjects,
        commonKeywords,
        domains
      }
    }
  }

  /**
   * Detect formality level from messages
   */
  private detectFormalityLevel(messages: GmailParsedContent[]): 'formal' | 'casual' | 'mixed' {
    let formalCount = 0
    let casualCount = 0

    for (const msg of messages) {
      if (!msg.bodyPlain) continue

      const text = msg.bodyPlain.toLowerCase()

      // Formal indicators
      const formalIndicators = [
        /sincerely/i,
        /regards/i,
        /respectfully/i,
        /dear\s+\w+/i,
        /faithfully/i,
        /cordially/i
      ]

      // Casual indicators
      const casualIndicators = [
        /hey/i,
        /hi\s+\w+/i,
        /cheers/i,
        /best,/i,
        /thanks!/i,
        /lol/i,
        /haha/i
      ]

      const hasFormal = formalIndicators.some(pattern => pattern.test(text))
      const hasCasual = casualIndicators.some(pattern => pattern.test(text))

      if (hasFormal) formalCount++
      if (hasCasual) casualCount++
    }

    if (formalCount > casualCount * 1.5) return 'formal'
    if (casualCount > formalCount * 1.5) return 'casual'
    return 'mixed'
  }

  /**
   * Convert profile to raw content
   */
  private profileToRawContent(profile: GmailProfile): RawContent {
    return {
      id: 'profile',
      type: 'profile',
      text: `Email: ${profile.emailAddress} - Messages: ${profile.messagesTotal} - Threads: ${profile.threadsTotal}`,
      created_at: new Date().toISOString(),
      author: {
        id: profile.emailAddress,
        username: profile.emailAddress.split('@')[0],
        name: profile.emailAddress
      },
      metadata: {
        profile: {
          emailAddress: profile.emailAddress,
          messagesTotal: profile.messagesTotal,
          threadsTotal: profile.threadsTotal,
          historyId: profile.historyId
        }
      }
    }
  }

  /**
   * Convert message to raw content
   */
  private messageToRawContent(message: GmailMessage): RawContent {
    const parsed = this.parseMessageContent(message)

    // Build text content from parsed data
    const textParts = [
      parsed?.subject || '',
      parsed?.bodyPlain || message.snippet || '',
      parsed?.signature || ''
    ].filter(Boolean).join('\n\n')

    return {
      id: message.id,
      type: 'message',
      text: textParts,
      created_at: message.internalDate,
      author: {
        id: parsed?.from || this.userProfile?.emailAddress || 'unknown',
        username: parsed?.from.split('@')[0] || this.userProfile?.emailAddress?.split('@')[0] || 'unknown',
        name: parsed?.from || this.userProfile?.emailAddress || 'unknown'
      },
      metadata: {
        threadId: message.threadId,
        labelIds: message.labelIds,
        snippet: message.snippet,
        sizeEstimate: message.sizeEstimate,
        parsed
      }
    }
  }

  /**
   * Convert thread to raw content
   */
  private threadToRawContent(thread: GmailThread): RawContent {
    // Combine all messages in thread for conversation analysis
    const threadText = thread.messages.map(msg => {
      const parsed = this.parseMessageContent(msg)
      return [
        `From: ${parsed?.from || 'Unknown'}`,
        `Subject: ${parsed?.subject || '(no subject)'}`,
        parsed?.bodyPlain || msg.snippet || ''
      ].join('\n')
    }).join('\n\n---\n\n')

    return {
      id: `thread_${thread.id}`,
      type: 'thread',
      text: threadText,
      created_at: thread.messages[0]?.internalDate || new Date().toISOString(),
      author: {
        id: this.userProfile?.emailAddress || 'unknown',
        username: this.userProfile?.emailAddress?.split('@')[0] || 'unknown',
        name: this.userProfile?.emailAddress || 'unknown'
      },
      metadata: {
        threadId: thread.id,
        historyId: thread.historyId,
        messageCount: thread.messages.length,
        snippet: thread.snippet
      }
    }
  }

  /**
   * Convert draft to raw content
   */
  private draftToRawContent(draft: GmailDraft): RawContent {
    const parsed = draft.message ? this.parseMessageContent(draft.message) : null

    const textContent = [
      parsed?.subject || '(no subject)',
      parsed?.bodyPlain || draft.message?.snippet || ''
    ].filter(Boolean).join('\n\n')

    return {
      id: `draft_${draft.id}`,
      type: 'draft',
      text: textContent,
      created_at: draft.message?.internalDate || new Date().toISOString(),
      author: {
        id: this.userProfile?.emailAddress || 'unknown',
        username: this.userProfile?.emailAddress?.split('@')[0] || 'unknown',
        name: this.userProfile?.emailAddress || 'unknown'
      },
      metadata: {
        draftId: draft.id,
        parsed
      }
    }
  }

  /**
   * Convert label to raw content
   */
  private labelToRawContent(label: GmailLabel): RawContent {
    return {
      id: `label_${label.id}`,
      type: 'label',
      text: label.name,
      created_at: new Date().toISOString(),
      author: {
        id: this.userProfile?.emailAddress || 'unknown',
        username: this.userProfile?.emailAddress?.split('@')[0] || 'unknown',
        name: this.userProfile?.emailAddress || 'unknown'
      },
      metadata: {
        label: {
          id: label.id,
          name: label.name,
          type: label.type,
          color: label.color,
          messagesTotal: label.messagesTotal,
          threadsTotal: label.threadsTotal,
          messagesUnread: label.messagesUnread,
          threadsUnread: label.threadsUnread
        }
      }
    }
  }

  /**
   * Extract raw text content from Gmail data for personality analysis
   */
  async extractRawText(options: FetchOptions = {}): Promise<GmailAdapterOutput> {
    const content = await this.fetchData(options)
    const startDate = options.startDate || new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
    const endDate = options.endDate || new Date()

    const rawContent = content.map(item => item.text).filter(Boolean)

    const sources = Array.from(new Set(content.map(item => item.type)))

    return {
      rawContent,
      metadata: {
        sampleSize: rawContent.length,
        timeframe: {
          from: startDate.toISOString(),
          to: endDate.toISOString()
        },
        sources
      }
    }
  }

  /**
   * Make an authenticated request to Gmail API
   */
  private async makeRequest<T>(
    endpoint: string
  ): Promise<{ ok: boolean; data?: T; status: number; error?: string }> {
    await this.checkRateLimit()

    const headers: Record<string, string> = {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${this.auth.accessToken}`
    }

    try {
      const response = await fetch(`${this.baseURL}/${this.auth.userId}${endpoint}`, { headers })

      this.updateRateUsage(endpoint)

      if (response.status === 404) {
        return { ok: false, status: 404 }
      }

      if (response.status === 401 || response.status === 403) {
        const errorData = await response.json() as GmailError
        return {
          ok: false,
          status: response.status,
          error: errorData.error?.message || 'Authentication failed'
        }
      }

      if (response.status === 429) {
        // Rate limit exceeded
        await this.waitForQuotaReset()
        return this.makeRequest(endpoint)
      }

      if (!response.ok) {
        return { ok: false, status: response.status }
      }

      const data = await response.json() as T
      return { ok: true, data, status: response.status }
    } catch (error) {
      console.error('Gmail API request error:', error)
      return { ok: false, status: 0, error: (error as Error).message }
    }
  }

  /**
   * Check if we're approaching rate limits
   * Gmail: 250 quota units per day
   */
  private async checkRateLimit(): Promise<void> {
    const now = Date.now()

    // Reset if past reset time
    if (now >= this.rateLimiter.resetTime) {
      this.rateLimiter.quotaUsed = 0
      this.rateLimiter.resetTime = new Date().setHours(24, 0, 0, 0)
    }

    // If we've used 95% of our quota, warn user
    if (this.rateLimiter.quotaUsed >= this.rateLimiter.quotaLimit * 0.95) {
      console.warn(`Gmail quota nearly exhausted: ${this.rateLimiter.quotaUsed}/${this.rateLimiter.quotaLimit}`)
      await this.waitForQuotaReset()
    }
  }

  /**
   * Wait for quota to reset (at midnight)
   */
  private async waitForQuotaReset(): Promise<void> {
    const now = Date.now()
    const timeUntilReset = Math.max(0, this.rateLimiter.resetTime - now)

    if (timeUntilReset > 0) {
      const hours = Math.ceil(timeUntilReset / (1000 * 60 * 60))
      console.log(`Gmail quota exhausted. Waiting approximately ${hours} hours for reset...`)
      throw new Error(`Gmail quota exhausted. Please try again after ${new Date(this.rateLimiter.resetTime).toLocaleString()}`)
    }
  }

  /**
   * Update quota usage based on endpoint
   * Gmail API costs: https://developers.google.com/gmail/api/guides/quota
   */
  private updateRateUsage(endpoint: string): void {
    // Calculate cost based on endpoint
    let cost = 1 // Default cost

    if (endpoint.includes('/messages/')) {
      cost = endpoint.includes('/attachments/') ? 5 : 1
    } else if (endpoint.includes('/threads/')) {
      cost = 10 // Thread operations are more expensive
    } else if (endpoint.includes('/drafts/')) {
      cost = 5
    } else if (endpoint.includes('/labels/')) {
      cost = 1
    } else if (endpoint.includes('/history')) {
      cost = 2
    }

    this.rateLimiter.quotaUsed += cost
    this.rateLimiter.requestCount++
  }

  /**
   * Health check for the adapter
   */
  async healthCheck(): Promise<{ healthy: boolean; latency?: number; error?: string }> {
    const start = Date.now()

    try {
      const response = await this.makeRequest<GmailProfile>('/profile')

      if (response.ok) {
        return {
          healthy: true,
          latency: Date.now() - start
        }
      }

      return {
        healthy: false,
        latency: Date.now() - start,
        error: response.error || `Authentication failed with status ${response.status}`
      }
    } catch (error) {
      return {
        healthy: false,
        error: (error as Error).message
      }
    }
  }

  /**
   * Reset cached data
   */
  async reset(): Promise<void> {
    this.userProfile = undefined
    this.labels.clear()
    this.rateLimiter = {
      quotaUsed: 0,
      quotaLimit: 250,
      resetTime: new Date().setHours(24, 0, 0, 0),
      requestCount: 0
    }
  }

  /**
   * Get metrics for monitoring
   */
  getMetrics(): {
    quotaUsed: number
    quotaLimit: number
    quotaRemaining: number
    requests: number
    resetTime: string
  } {
    return {
      quotaUsed: this.rateLimiter.quotaUsed,
      quotaLimit: this.rateLimiter.quotaLimit,
      quotaRemaining: this.rateLimiter.quotaLimit - this.rateLimiter.quotaUsed,
      requests: this.rateLimiter.requestCount,
      resetTime: new Date(this.rateLimiter.resetTime).toISOString()
    }
  }

  /**
   * Dispose of resources
   */
  async dispose(): Promise<void> {
    await this.reset()
  }
}
