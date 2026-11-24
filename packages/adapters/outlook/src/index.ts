/**
 * Outlook/Microsoft 365 Adapter for Idiomark
 *
 * Fetches emails, calendar events, contacts, and tasks from Microsoft 365
 * using Microsoft Graph API for personality analysis via the Idiomark protocol.
 *
 * Microsoft Graph API Documentation: https://docs.microsoft.com/graph/api/
 * Authentication: OAuth 2.0 access token
 */

import type {
  PlatformAdapter,
  NormalizedContent,
  FetchOptions,
  RawContent
} from '@idiomark/core'

export type {
  // User and Mailbox Types
  OutlookUser,
  OutlookMailboxSettings,
  OutlookAutomaticRepliesSetting,
  OutlookLocaleInfo,
  OutlookWorkingHours,
  OutlookTimeZoneBase,

  // Message/Email Types
  OutlookMessage,
  OutlookRecipient,
  OutlookEmailAddress,
  OutlookItemBody,
  OutlookAttachment,
  OutlookItem,
  OutlookMention,
  OutlookFollowupFlag,
  OutlookDateTimeTimeZone,
  OutlookInternetHeader,
  OutlookPaginationResponse,

  // Folder Types
  OutlookFolder,

  // Calendar/Event Types
  OutlookEvent,
  OutlookLocation,
  OutlookPhysicalAddress,
  OutlookGeoCoordinates,
  OutlookAttendee,
  OutlookResponseStatus,
  OutlookPatternedRecurrence,
  OutlookRecurrencePattern,
  OutlookRecurrenceRange,

  // Contact Types
  OutlookContact,
  OutlookEmailAddressDetail,
  OutlookProfilePhoto,

  // Task/Todo Types
  OutlookTask,
  OutlookTaskSource,
  OutlookTodoTask,
  OutlookLinkedResource,

  // Conversation Types
  OutlookConversation,
  OutlookConversationThread,
  OutlookPost,

  // Search Types
  OutlookSearchResponse,
  OutlookSearchResult,

  // Insight Types
  OutlookInsight,

  // Category Types
  OutlookCategory,
  OutlookCategoryColor,

  // Rule Types
  OutlookRule,
  OutlookRuleConditions,
  OutlookRuleActions,

  // Extended Types for Personality Analysis
  OutlookEmailAnalysis,
  OutlookCalendarAnalysis,
  OutlookContactAnalysis,
  OutlookTaskAnalysis,

  // Error Types
  OutlookError
} from './types'

import type {
  OutlookUser,
  OutlookMessage,
  OutlookFolder,
  OutlookEvent,
  OutlookContact,
  OutlookTask,
  OutlookTodoTask,
  OutlookEmailAddress,
  OutlookRecipient,
  OutlookItemBody,
  OutlookDateTimeTimeZone,
  OutlookLocation,
  OutlookPhysicalAddress,
  OutlookEmailAddressDetail,
  OutlookLinkedResource,
  OutlookPaginationResponse,
  OutlookError,
  OutlookRule,
  OutlookCategory
} from './types'

export interface OutlookAuth {
  accessToken: string
  userId?: string // Optional, will be fetched during authentication
  tenantId?: string // Optional, for multi-tenant scenarios
}

export interface OutlookAdapterOutput {
  rawContent: string[]
  metadata: {
    sampleSize: number
    timeframe: { from: string; to: string }
    sources: string[]
    personalityInsights?: {
      emailStyle?: {
        avgWordCount: number
        avgSentenceCount: number
        formalityScore: number
        responsePattern: string
      }
      calendarOrganization?: {
        avgMeetingsPerDay: number
        preferredMeetingTimes: string[]
        planningHorizon: string
      }
      taskManagement?: {
        completionRate: number
        priorityPattern: string
        organizationalStyle: string
      }
      communicationPreferences?: {
        directness: number
        emailFrequency: string
        contactNetworkSize: number
      }
    }
  }
}

export interface OutlookFetchOptions extends FetchOptions {
  includeSentEmails?: boolean
  includeReceivedEmails?: boolean
  includeCalendar?: boolean
  includeContacts?: boolean
  includeTasks?: boolean
  includeTodo?: boolean
  includeDrafts?: boolean
  folderNames?: string[]
  categories?: string[]
}

/**
 * Outlook/Microsoft 365 Adapter
 *
 * This adapter uses Microsoft Graph API to fetch data from Microsoft 365:
 * - Emails (sent, received, drafts) with full content and metadata
 * - Calendar events (meetings, appointments) with attendees and locations
 * - Contacts with professional and personal information
 * - Tasks and Todo items with priority and completion status
 *
 * Authentication: OAuth 2.0 access token (delegated or application permissions)
 * Rate limiting: Microsoft Graph API has generous limits (10,000 requests per 10 min for app, 20k for delegated)
 *
 * Personality signals extracted:
 * - Email writing style (formality, tone, response patterns)
 * - Calendar organization (planning habits, time preferences)
 * - Task management patterns (organization, follow-through)
 * - Contact network (professional vs personal balance)
 */
export class OutlookAdapter implements PlatformAdapter {
  readonly name = 'outlook'
  private auth: OutlookAuth
  private baseURL = 'https://graph.microsoft.com/v1.0'
  private apiVersion = 'v1.0'

  // Rate limiting state - Microsoft Graph API
  // Default: 10,000 requests per 10 minutes for app permissions
  // 20,000 requests per 10 minutes for delegated permissions
  private rateLimiter = {
    remaining: 20000,
    reset: Date.now() + 600000, // 10 minutes
    limit: 20000,
    requestCount: 0,
    windowStart: Date.now(),
    retryAfter: 0
  }

  // Cached user data
  private userData?: OutlookUser
  private mailFolders: OutlookFolder[] = []
  private calendarFolders: string[] = []
  private taskLists: { id: string; name: string }[] = []

  // Analytics cache for personality insights
  private analytics: {
    totalEmails: number
    totalWords: number
    totalSentences: number
    totalMeetings: number
    totalMeetingMinutes: number
    meetingHoursMap: Record<string, number>
    meetingDaysMap: Record<string, number>
    completedTasks: number
    totalTasks: number
    contactCount: number
  } = {
    totalEmails: 0,
    totalWords: 0,
    totalSentences: 0,
    totalMeetings: 0,
    totalMeetingMinutes: 0,
    meetingHoursMap: {},
    meetingDaysMap: {},
    completedTasks: 0,
    totalTasks: 0,
    contactCount: 0
  }

  constructor(auth: OutlookAuth) {
    this.auth = auth
  }

  /**
   * Authenticate with Microsoft Graph API and fetch user profile
   */
  async authenticate(): Promise<boolean> {
    try {
      const response = await this.makeRequest<OutlookUser>('/me')

      if (!response.ok || !response.data) {
        return false
      }

      this.userData = response.data
      this.auth.userId = this.userData.id

      // Fetch mail folders for later use
      await this.fetchMailFolders()

      return true
    } catch (error) {
      console.error('Outlook authentication error:', error)
      return false
    }
  }

  /**
   * Fetch all relevant data from Outlook/Microsoft 365 for personality analysis
   */
  async fetchData(options: FetchOptions = {}): Promise<RawContent[]> {
    const outlookOptions = options as OutlookFetchOptions
    const {
      limit = 200,
      startDate,
      endDate,
      includeReplies = true,
      includeSentEmails = true,
      includeReceivedEmails = true,
      includeCalendar = true,
      includeContacts = true,
      includeTasks = true,
      includeTodo = true,
      includeDrafts = false
    } = outlookOptions

    // Ensure we're authenticated
    if (!this.auth.userId) {
      const authenticated = await this.authenticate()
      if (!authenticated || !this.auth.userId) {
        throw new Error('Outlook authentication failed')
      }
    }

    const allContent: RawContent[] = []
    const sources: string[] = []

    // Reset analytics
    this.resetAnalytics()

    try {
      // 1. Fetch user profile
      const userProfile = await this.fetchUserProfile()
      if (userProfile) {
        allContent.push(this.profileToRawContent(userProfile))
        sources.push('profile')
      }

      // 2. Fetch sent emails (primary source for writing style)
      if (includeSentEmails) {
        const sentEmails = await this.fetchSentEmails({ limit: Math.floor(limit * 0.4), startDate, endDate })
        allContent.push(...sentEmails.map(e => this.emailToRawContent(e)))
        sources.push('sent_emails')
      }

      // 3. Fetch received emails (for response patterns)
      if (includeReceivedEmails) {
        const receivedEmails = await this.fetchReceivedEmails({ limit: Math.floor(limit * 0.3), startDate, endDate })
        allContent.push(...receivedEmails.map(e => this.emailToRawContent(e)))
        sources.push('received_emails')
      }

      // 4. Fetch draft emails (reveals unfinished thoughts)
      if (includeDrafts) {
        const drafts = await this.fetchDrafts({ limit: Math.floor(limit * 0.1), startDate, endDate })
        allContent.push(...drafts.map(e => this.emailToRawContent(e)))
        sources.push('drafts')
      }

      // 5. Fetch calendar events (planning patterns)
      if (includeCalendar) {
        const events = await this.fetchEvents({ limit: Math.floor(limit * 0.3), startDate, endDate })
        allContent.push(...events.map(e => this.eventToRawContent(e)))
        sources.push('calendar_events')
      }

      // 6. Fetch contacts (network analysis)
      if (includeContacts) {
        const contacts = await this.fetchContacts({ limit: Math.floor(limit * 0.2) })
        allContent.push(...contacts.map(c => this.contactToRawContent(c)))
        sources.push('contacts')
      }

      // 7. Fetch tasks (organizational patterns)
      if (includeTasks) {
        const tasks = await this.fetchTasks({ limit: Math.floor(limit * 0.2), startDate, endDate })
        allContent.push(...tasks.map(t => this.taskToRawContent(t)))
        sources.push('tasks')
      }

      // 8. Fetch Todo items (Planner/Todo API)
      if (includeTodo) {
        try {
          const todoTasks = await this.fetchTodoTasks({ limit: Math.floor(limit * 0.2), startDate, endDate })
          allContent.push(...todoTasks.map(t => this.todoTaskToRawContent(t)))
          sources.push('todo_tasks')
        } catch {
          // Todo API might not be available
          console.debug('Microsoft Todo not available')
        }
      }

      return allContent.slice(0, limit)
    } catch (error) {
      throw new Error(`Failed to fetch Outlook data: ${(error as Error).message}`)
    }
  }

  /**
   * Normalize raw Outlook content to standard format
   */
  normalize(raw: RawContent): NormalizedContent {
    return raw as unknown as NormalizedContent
  }

  /**
   * Fetch user profile data
   */
  async fetchUserProfile(): Promise<OutlookUser | null> {
    try {
      if (this.userData) {
        return this.userData
      }

      const response = await this.makeRequest<OutlookUser>('/me?$select=id,displayName,givenName,surname,mail,userPrincipalName,jobTitle,officeLocation,businessPhones,mobilePhone,preferredLanguage,aboutMe,interests,skills,schools,pastProjects,responsibilities')

      if (!response.ok || !response.data) {
        return null
      }

      this.userData = response.data
      return this.userData
    } catch {
      return null
    }
  }

  /**
   * Fetch mail folders for context
   */
  private async fetchMailFolders(): Promise<OutlookFolder[]> {
    if (this.mailFolders.length > 0) {
      return this.mailFolders
    }

    try {
      const response = await this.makeRequest<OutlookPaginationResponse<OutlookFolder>>(
        '/me/mailFolders'
      )

      if (response.ok && response.data?.value) {
        this.mailFolders = response.data.value
      }
    } catch {
      // Continue without folders
    }

    return this.mailFolders
  }

  /**
   * Fetch sent emails
   */
  async fetchSentEmails(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<OutlookMessage[]> {
    const { limit = 50, startDate, endDate } = options

    try {
      const filter = this.buildDateFilter('sentDateTime', startDate, endDate)
      const select = '$select=id,subject,from,toRecipients,ccRecipients,bccRecipients,sentDateTime,hasAttachments,importance,isRead,body,createdDateTime,lastModifiedDateTime'
      const expand = '&$expand=attachments($select=name,size,contentType)'
      const orderBy = '&$orderBy=sentDateTime+desc'

      const response = await this.makeRequest<OutlookPaginationResponse<OutlookMessage>>(
        `/me/mailFolders/sent/messages?${filter}&$top=${limit}&${select}${expand}${orderBy}`
      )

      if (response.ok && response.data?.value) {
        // Update analytics
        response.data.value.forEach(email => {
          this.analytics.totalEmails++
          if (email.body?.content) {
            this.analytics.totalWords += this.countWords(email.body.content)
            this.analytics.totalSentences += this.countSentences(email.body.content)
          }
        })
        return response.data.value
      }

      return []
    } catch {
      return []
    }
  }

  /**
   * Fetch received emails from inbox
   */
  async fetchReceivedEmails(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<OutlookMessage[]> {
    const { limit = 50, startDate, endDate } = options

    try {
      const filter = this.buildDateFilter('receivedDateTime', startDate, endDate)
      const select = '$select=id,subject,from,toRecipients,ccRecipients,receivedDateTime,hasAttachments,importance,isRead,body,createdDateTime,lastModifiedDateTime,sender'
      const orderBy = '&$orderBy=receivedDateTime+desc'

      const response = await this.makeRequest<OutlookPaginationResponse<OutlookMessage>>(
        `/me/mailFolders/inbox/messages?${filter}&$top=${limit}&${select}${orderBy}`
      )

      if (response.ok && response.data?.value) {
        return response.data.value
      }

      return []
    } catch {
      return []
    }
  }

  /**
   * Fetch draft emails
   */
  async fetchDrafts(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<OutlookMessage[]> {
    const { limit = 20, startDate, endDate } = options

    try {
      const filter = this.buildDateFilter('createdDateTime', startDate, endDate)
      const select = '$select=id,subject,from,toRecipients,ccRecipients,bccRecipients,createdDateTime,body,lastModifiedDateTime'

      const response = await this.makeRequest<OutlookPaginationResponse<OutlookMessage>>(
        `/me/mailFolders/drafts/messages?${filter}&$top=${limit}&${select}`
      )

      if (response.ok && response.data?.value) {
        return response.data.value
      }

      return []
    } catch {
      return []
    }
  }

  /**
   * Fetch calendar events
   */
  async fetchEvents(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<OutlookEvent[]> {
    const { limit = 50, startDate, endDate } = options

    try {
      // Use calendar view for date range queries
      const start = startDate ? startDate.toISOString() : new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString()
      const end = endDate ? endDate.toISOString() : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()

      const select = '$select=id,subject,start,end,location,isAllDay,showAs,importance,organizer,attendees,recurrence,body,createdDateTime,hasAttachments'
      const orderBy = '&$orderBy=start/dateTime+desc'

      const response = await this.makeRequest<OutlookPaginationResponse<OutlookEvent>>(
        `/me/calendarView?startDateTime=${start}&endDateTime=${end}&$top=${limit}&${select}${orderBy}`
      )

      if (response.ok && response.data?.value) {
        // Update analytics
        response.data.value.forEach(event => {
          if (!event.isAllDay && event.start && event.end) {
            this.analytics.totalMeetings++
            const startTime = new Date(event.start.dateTime)
            const endTime = new Date(event.end.dateTime)
            this.analytics.totalMeetingMinutes += (endTime.getTime() - startTime.getTime()) / (1000 * 60)

            // Track meeting patterns
            const hour = startTime.getHours().toString()
            const day = startTime.toLocaleDateString('en-US', { weekday: 'long' })

            this.analytics.meetingHoursMap[hour] = (this.analytics.meetingHoursMap[hour] || 0) + 1
            this.analytics.meetingDaysMap[day] = (this.analytics.meetingDaysMap[day] || 0) + 1
          }
        })
        return response.data.value
      }

      return []
    } catch {
      return []
    }
  }

  /**
   * Fetch contacts
   */
  async fetchContacts(options: { limit?: number } = {}): Promise<OutlookContact[]> {
    const { limit = 100 } = options

    try {
      const select = '$select=id,displayName,givenName,surname,emailAddresses,businessPhones,jobTitle,companyName,department,officeLocation,profession,createdDateTime,lastModifiedDateTime'
      const orderBy = '&$orderBy=displayName'

      const response = await this.makeRequest<OutlookPaginationResponse<OutlookContact>>(
        `/me/contacts?$top=${limit}&${select}${orderBy}`
      )

      if (response.ok && response.data?.value) {
        this.analytics.contactCount = response.data.value.length
        return response.data.value
      }

      return []
    } catch {
      return []
    }
  }

  /**
   * Fetch Outlook tasks
   */
  async fetchTasks(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<OutlookTask[]> {
    const { limit = 50, startDate, endDate } = options

    try {
      const filter = this.buildDateFilter('createdDateTime', startDate, endDate)
      const select = '$select=id,title,body,status,importance,dueDateTime,startDateTime,completedDateTime,createdDateTime,lastModifiedDateTime,hasAttachments'
      const orderBy = '&$orderBy=createdDateTime+desc'

      const response = await this.makeRequest<OutlookPaginationResponse<OutlookTask>>(
        `/me/outlook/tasks?${filter}&$top=${limit}&${select}${orderBy}`
      )

      if (response.ok && response.data?.value) {
        // Update analytics
        response.data.value.forEach(task => {
          this.analytics.totalTasks++
          if (task.status === 'completed') {
            this.analytics.completedTasks++
          }
        })
        return response.data.value
      }

      return []
    } catch {
      return []
    }
  }

  /**
   * Fetch Microsoft Todo tasks (via Todo API)
   */
  async fetchTodoTasks(options: { limit?: number; startDate?: Date; endDate?: Date } = {}): Promise<OutlookTodoTask[]> {
    const { limit = 50, startDate, endDate } = options

    try {
      // First, get the default todo task list
      const listsResponse = await this.makeRequest<OutlookPaginationResponse<{ id: string; displayName: string }>>(
        '/me/todo/lists?$top=20'
      )

      if (!listsResponse.ok || !listsResponse.data?.value || listsResponse.data.value.length === 0) {
        return []
      }

      const defaultListId = listsResponse.data.value[0].id

      // Fetch tasks from the default list
      const filter = this.buildDateFilter('createdDateTime', startDate, endDate)
      const select = '$select=id,title,body,status,importance,dueDateTime,startDateTime,completedDateTime,createdDateTime,lastModifiedDateTime,hasAttachments'
      const orderBy = '&$orderBy=createdDateTime+desc'

      const response = await this.makeRequest<OutlookPaginationResponse<OutlookTodoTask>>(
        `/me/todo/lists/${defaultListId}/tasks?${filter}&$top=${limit}&${select}${orderBy}`
      )

      if (response.ok && response.data?.value) {
        return response.data.value
      }

      return []
    } catch {
      return []
    }
  }

  /**
   * Fetch email rules (reveals organizational patterns)
   */
  async fetchInboxRules(): Promise<OutlookRule[]> {
    try {
      const response = await this.makeRequest<OutlookPaginationResponse<OutlookRule>>(
        '/me/mailFolders/inbox/messageRules'
      )

      if (response.ok && response.data?.value) {
        return response.data.value
      }

      return []
    } catch {
      return []
    }
  }

  /**
   * Fetch categories (reveals how user organizes information)
   */
  async fetchCategories(): Promise<OutlookCategory[]> {
    try {
      const response = await this.makeRequest<OutlookPaginationResponse<OutlookCategory>>(
        '/me/outlook/masterCategories'
      )

      if (response.ok && response.data?.value) {
        return response.data.value
      }

      return []
    } catch {
      return []
    }
  }

  /**
   * Convert user profile to raw content
   */
  private profileToRawContent(user: OutlookUser): RawContent {
    const textParts = [
      user.displayName,
      user.givenName,
      user.surname,
      user.jobTitle,
      user.officeLocation,
      user.aboutMe,
      user.interests?.join(', '),
      user.skills?.join(', '),
      user.schools?.join(', '),
      user.pastProjects?.join(', '),
      user.responsibilities?.join(', ')
    ].filter(Boolean).join(' ')

    return {
      id: `profile_${user.id}`,
      type: 'profile',
      text: textParts,
      created_at: new Date().toISOString(),
      author: {
        id: user.id,
        username: user.userPrincipalName,
        name: user.displayName || user.userPrincipalName
      },
      metadata: {
        profile: {
          jobTitle: user.jobTitle,
          officeLocation: user.officeLocation,
          businessPhones: user.businessPhones,
          mobilePhone: user.mobilePhone,
          preferredLanguage: user.preferredLanguage,
          interests: user.interests,
          skills: user.skills,
          schools: user.schools,
          pastProjects: user.pastProjects,
          responsibilities: user.responsibilities
        }
      }
    }
  }

  /**
   * Convert email to raw content
   */
  private emailToRawContent(email: OutlookMessage): RawContent {
    // Extract plain text from HTML body
    let emailText = ''
    if (email.body?.content) {
      if (email.body.contentType === 'html') {
        emailText = this.stripHtml(email.body.content)
      } else {
        emailText = email.body.content
      }
    }

    const text = `${email.subject || ''}\n\n${emailText}`

    // Get recipient info for analysis
    const toAddresses = email.toRecipients?.map(r => r.emailAddress.address).join(', ') || ''
    const ccAddresses = email.ccRecipients?.map(r => r.emailAddress.address).join(', ') || ''

    return {
      id: `email_${email.id}`,
      type: 'email',
      text,
      created_at: email.sentDateTime || email.receivedDateTime || email.createdDateTime || new Date().toISOString(),
      author: {
        id: this.auth.userId || 'unknown',
        username: email.from?.emailAddress.address || email.sender?.emailAddress.address || '',
        name: email.from?.emailAddress.name || email.sender?.emailAddress.name || ''
      },
      metrics: {
        likes: 0,
        replies: 0
      },
      metadata: {
        subject: email.subject,
        importance: email.importance,
        isRead: email.isRead,
        isDraft: email.isDraft,
        hasAttachments: email.hasAttachments,
        from: email.from?.emailAddress.address,
        sender: email.sender?.emailAddress.address,
        toRecipients: toAddresses,
        ccRecipients: ccAddresses,
        bccRecipients: email.bccRecipients?.map(r => r.emailAddress.address).join(', ') || '',
        sentDateTime: email.sentDateTime,
        receivedDateTime: email.receivedDateTime,
        conversationId: email.conversationId,
        webLink: email.webLink,
        wordCount: this.countWords(emailText),
        sentenceCount: this.countSentences(emailText)
      }
    }
  }

  /**
   * Convert calendar event to raw content
   */
  private eventToRawContent(event: OutlookEvent): RawContent {
    const attendees = event.attendees?.map(a => a.emailAddress.name || a.emailAddress.address).join(', ') || ''

    let duration = 0
    if (event.start?.dateTime && event.end?.dateTime) {
      const start = new Date(event.start.dateTime)
      const end = new Date(event.end.dateTime)
      duration = (end.getTime() - start.getTime()) / (1000 * 60) // minutes
    }

    const textParts = [
      event.subject,
      event.body?.content,
      event.location?.displayName,
      attendees
    ].filter(Boolean).join('\n')

    return {
      id: `event_${event.id}`,
      type: 'event',
      text: this.stripHtml(textParts),
      created_at: event.createdDateTime || new Date().toISOString(),
      author: {
        id: this.auth.userId || 'unknown',
        username: event.organizer?.emailAddress.address || '',
        name: event.organizer?.emailAddress.name || ''
      },
      metadata: {
        subject: event.subject,
        location: event.location?.displayName,
        isAllDay: event.isAllDay,
        showAs: event.showAs,
        importance: event.importance,
        sensitivity: event.sensitivity,
        start: event.start?.dateTime,
        end: event.end?.dateTime,
        duration: duration,
        attendeeCount: event.attendees?.length || 0,
        attendees: attendees,
        isOrganizer: event.isOrganizer,
        responseRequested: event.responseRequested,
        recurrence: event.recurrence ? 'recurring' : 'one-time',
        webLink: event.webLink,
        onlineMeetingUrl: event.onlineMeetingUrl
      }
    }
  }

  /**
   * Convert contact to raw content
   */
  private contactToRawContent(contact: OutlookContact): RawContent {
    const emailAddresses = contact.emailAddresses?.map(e => e.address).join(', ') || ''

    const textParts = [
      contact.displayName,
      contact.givenName,
      contact.surname,
      contact.jobTitle,
      contact.companyName,
      contact.department,
      contact.profession,
      contact.personalNotes
    ].filter(Boolean).join(' ')

    return {
      id: `contact_${contact.id}`,
      type: 'contact',
      text: textParts,
      created_at: contact.createdDateTime || new Date().toISOString(),
      author: {
        id: this.auth.userId || 'unknown',
        username: this.userData?.mail || this.userData?.userPrincipalName || '',
        name: this.userData?.displayName || ''
      },
      metadata: {
        displayName: contact.displayName,
        jobTitle: contact.jobTitle,
        companyName: contact.companyName,
        department: contact.department,
        officeLocation: contact.officeLocation,
        profession: contact.profession,
        emailAddresses: emailAddresses,
        businessPhones: contact.businessPhones,
        mobilePhone: contact.mobilePhone,
        categories: contact.categories
      }
    }
  }

  /**
   * Convert task to raw content
   */
  private taskToRawContent(task: OutlookTask): RawContent {
    let taskText = task.title
    if (task.body?.content) {
      if (task.body.contentType === 'html') {
        taskText += '\n\n' + this.stripHtml(task.body.content)
      } else {
        taskText += '\n\n' + task.body.content
      }
    }

    return {
      id: `task_${task.id}`,
      type: 'task',
      text: taskText,
      created_at: task.createdDateTime || new Date().toISOString(),
      author: {
        id: this.auth.userId || 'unknown',
        username: this.userData?.mail || this.userData?.userPrincipalName || '',
        name: this.userData?.displayName || ''
      },
      metadata: {
        title: task.title,
        status: task.status,
        importance: task.importance,
        dueDateTime: task.dueDateTime?.dateTime,
        startDateTime: task.startDateTime?.dateTime,
        completedDateTime: task.completedDateTime?.dateTime,
        hasAttachments: task.hasAttachments,
        isReminderOn: task.isReminderOn,
        assignedTo: task.assignedTo,
        owner: task.owner,
        recurrence: task.recurrence ? 'recurring' : 'one-time',
        bodyLastModifiedDateTime: task.bodyLastModifiedDateTime
      }
    }
  }

  /**
   * Convert todo task to raw content
   */
  private todoTaskToRawContent(task: OutlookTodoTask): RawContent {
    let taskText = task.title
    if (task.body?.content) {
      if (task.body.contentType === 'html') {
        taskText += '\n\n' + this.stripHtml(task.body.content)
      } else {
        taskText += '\n\n' + task.body.content
      }
    }

    return {
      id: `todo_${task.id}`,
      type: 'todo',
      text: taskText,
      created_at: task.createdDateTime || new Date().toISOString(),
      author: {
        id: this.auth.userId || 'unknown',
        username: task.createdBy?.emailAddress || '',
        name: task.createdBy?.name || ''
      },
      metadata: {
        title: task.title,
        status: task.status,
        importance: task.importance,
        dueDateTime: task.dueDateTime?.dateTime,
        startDateTime: task.startDateTime?.dateTime,
        completedDateTime: task.completedDateTime?.dateTime,
        hasAttachments: task.hasAttachments,
        isReminderOn: task.isReminderOn,
        categories: task.categories,
        linkedResources: task.linkedResources?.length || 0,
        lastModifiedDateTime: task.lastModifiedDateTime
      }
    }
  }

  /**
   * Extract raw text content from Outlook data for personality analysis
   */
  async extractRawText(options: OutlookFetchOptions = {}): Promise<OutlookAdapterOutput> {
    const content = await this.fetchData(options)
    const startDate = options.startDate || new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
    const endDate = options.endDate || new Date()

    const rawContent = content.map(item => item.text).filter(Boolean)

    // Extract unique sources from content
    const sources = Array.from(new Set(content.map(item => item.type)))

    // Calculate personality insights from analytics
    const personalityInsights = this.calculatePersonalityInsights()

    return {
      rawContent,
      metadata: {
        sampleSize: rawContent.length,
        timeframe: {
          from: startDate.toISOString(),
          to: endDate.toISOString()
        },
        sources,
        personalityInsights
      }
    }
  }

  /**
   * Calculate personality insights from collected analytics
   */
  private calculatePersonalityInsights() {
    const avgWordCount = this.analytics.totalEmails > 0
      ? Math.round(this.analytics.totalWords / this.analytics.totalEmails)
      : 0

    const avgSentenceCount = this.analytics.totalEmails > 0
      ? Math.round(this.analytics.totalSentences / this.analytics.totalEmails)
      : 0

    // Email style analysis
    const emailStyle = {
      avgWordCount,
      avgSentenceCount,
      formalityScore: avgWordCount > 50 ? 0.8 : avgWordCount > 25 ? 0.5 : 0.3,
      responsePattern: this.analytics.totalEmails > 100 ? 'frequent' : this.analytics.totalEmails > 50 ? 'moderate' : 'selective'
    }

    // Calendar organization
    const avgMeetingsPerDay = this.analytics.totalMeetings > 0
      ? parseFloat((this.analytics.totalMeetings / 90).toFixed(1))
      : 0

    const preferredMeetingTimes = Object.entries(this.analytics.meetingHoursMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([hour]) => `${hour}:00`)

    const planningHorizon = this.analytics.totalMeetings > 50
      ? 'long-term'
      : this.analytics.totalMeetings > 20 ? 'medium-term' : 'short-term'

    const calendarOrganization = {
      avgMeetingsPerDay,
      preferredMeetingTimes,
      planningHorizon
    }

    // Task management
    const completionRate = this.analytics.totalTasks > 0
      ? Math.round((this.analytics.completedTasks / this.analytics.totalTasks) * 100)
      : 0

    const taskManagement = {
      completionRate,
      priorityPattern: 'balanced',
      organizationalStyle: completionRate > 80 ? 'highly-organized' : completionRate > 50 ? 'moderately-organized' : 'flexible'
    }

    // Communication preferences
    const communicationPreferences = {
      directness: emailStyle.avgWordCount < 30 ? 0.8 : emailStyle.avgWordCount < 60 ? 0.5 : 0.3,
      emailFrequency: emailStyle.responsePattern,
      contactNetworkSize: this.analytics.contactCount
    }

    return {
      emailStyle,
      calendarOrganization,
      taskManagement,
      communicationPreferences
    }
  }

  /**
   * Helper: Count words in text
   */
  private countWords(text: string): number {
    const plainText = this.stripHtml(text)
    return plainText.split(/\s+/).filter(w => w.length > 0).length
  }

  /**
   * Helper: Count sentences in text
   */
  private countSentences(text: string): number {
    const plainText = this.stripHtml(text)
    return plainText.split(/[.!?]+/).filter(s => s.trim().length > 0).length
  }

  /**
   * Helper: Strip HTML tags from text
   */
  private stripHtml(html: string): string {
    return html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim()
  }

  /**
   * Helper: Build date filter for OData queries
   */
  private buildDateFilter(fieldName: string, startDate?: Date, endDate?: Date): string {
    const filters: string[] = []

    if (startDate) {
      filters.push(`${fieldName} ge ${startDate.toISOString()}`)
    }

    if (endDate) {
      filters.push(`${fieldName} le ${endDate.toISOString()}`)
    }

    return filters.length > 0 ? `$filter=${filters.join(' and ')}&` : ''
  }

  /**
   * Reset analytics counters
   */
  private resetAnalytics(): void {
    this.analytics = {
      totalEmails: 0,
      totalWords: 0,
      totalSentences: 0,
      totalMeetings: 0,
      totalMeetingMinutes: 0,
      meetingHoursMap: {},
      meetingDaysMap: {},
      completedTasks: 0,
      totalTasks: 0,
      contactCount: 0
    }
  }

  /**
   * Make an authenticated request to Microsoft Graph API
   */
  private async makeRequest<T>(
    endpoint: string
  ): Promise<{ ok: boolean; data?: T; status: number; error?: OutlookError }> {
    await this.checkRateLimit()

    const headers: Record<string, string> = {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${this.auth.accessToken}`
    }

    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, { headers })

      // Update rate limit tracking
      this.updateRateLimits(response)

      // Handle throttling (429)
      if (response.status === 429) {
        const retryAfter = response.headers.get('Retry-After')
        const waitSeconds = retryAfter ? parseInt(retryAfter, 10) : 60

        console.log(`Rate limit exceeded. Waiting ${waitSeconds}s before retry...`)
        await new Promise(resolve => setTimeout(resolve, waitSeconds * 1000))

        return this.makeRequest(endpoint)
      }

      // Handle authentication errors
      if (response.status === 401) {
        return { ok: false, status: 401 }
      }

      if (response.status === 403) {
        return { ok: false, status: 403 }
      }

      if (response.status === 404) {
        return { ok: false, status: 404 }
      }

      if (!response.ok) {
        try {
          const error = await response.json() as OutlookError
          return { ok: false, status: response.status, error }
        } catch {
          return { ok: false, status: response.status }
        }
      }

      const data = await response.json() as T
      return { ok: true, data, status: response.status }
    } catch (error) {
      console.error('Microsoft Graph API request error:', error)
      return { ok: false, status: 0 }
    }
  }

  /**
   * Check if we're approaching rate limits
   * Microsoft Graph API: 20,000 requests per 10 minutes (delegated), 10,000 per 10 minutes (app)
   */
  private async checkRateLimit(): Promise<void> {
    const now = Date.now()
    const windowElapsed = now - this.rateLimiter.windowStart

    // Reset window if more than 10 minutes have passed
    if (windowElapsed >= 600000) {
      this.rateLimiter.requestCount = 0
      this.rateLimiter.windowStart = now
      this.rateLimiter.remaining = this.rateLimiter.limit
    }

    // If we've used 95% of our limit, wait for reset
    if (this.rateLimiter.requestCount >= this.rateLimiter.limit * 0.95) {
      await this.waitForRateLimitReset()
    }
  }

  /**
   * Wait for rate limit to reset
   */
  private async waitForRateLimitReset(): Promise<void> {
    const now = Date.now()
    const windowElapsed = now - this.rateLimiter.windowStart
    const waitTime = Math.max(0, 600000 - windowElapsed + 1000) // Wait for next 10-minute window

    if (waitTime > 0) {
      console.log(`Microsoft Graph API rate limit approaching. Waiting ${Math.ceil(waitTime / 1000)}s for reset...`)
      await new Promise(resolve => setTimeout(resolve, waitTime))

      // Reset counters
      this.rateLimiter.requestCount = 0
      this.rateLimiter.windowStart = Date.now()
      this.rateLimiter.remaining = this.rateLimiter.limit
    }
  }

  /**
   * Update rate limit tracking from response headers
   */
  private updateRateLimits(response: Response): void {
    this.rateLimiter.requestCount++

    // Microsoft Graph doesn't always return rate limit headers
    // We use our own counter
    const rateLimitRemaining = response.headers.get('X-RateLimit-Remaining')
    if (rateLimitRemaining) {
      this.rateLimiter.remaining = parseInt(rateLimitRemaining, 10)
    } else {
      this.rateLimiter.remaining = Math.max(0, this.rateLimiter.limit - this.rateLimiter.requestCount)
    }

    const rateLimitReset = response.headers.get('X-RateLimit-Reset')
    if (rateLimitReset) {
      this.rateLimiter.reset = parseInt(rateLimitReset, 10) * 1000
    }
  }

  /**
   * Health check for the adapter
   */
  async healthCheck(): Promise<{ healthy: boolean; latency?: number; error?: string }> {
    const start = Date.now()

    try {
      const response = await this.makeRequest<OutlookUser>('/me')

      if (response.ok) {
        return {
          healthy: true,
          latency: Date.now() - start
        }
      }

      return {
        healthy: false,
        latency: Date.now() - start,
        error: `Authentication failed with status ${response.status}`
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
    this.userData = undefined
    this.mailFolders = []
    this.calendarFolders = []
    this.taskLists = []
    this.resetAnalytics()
    this.rateLimiter = {
      remaining: 20000,
      reset: Date.now() + 600000,
      limit: 20000,
      requestCount: 0,
      windowStart: Date.now(),
      retryAfter: 0
    }
  }

  /**
   * Get metrics for monitoring
   */
  getMetrics(): {
    requests: number
    cacheHits: number
    cacheMisses: number
    retries: number
    errors: number
    avgLatency: number
  } {
    return {
      requests: this.rateLimiter.requestCount,
      cacheHits: this.userData !== undefined ? 1 : 0,
      cacheMisses: this.userData === undefined ? 1 : 0,
      retries: 0,
      errors: 0,
      avgLatency: 0
    }
  }

  /**
   * Dispose of resources
   */
  async dispose(): Promise<void> {
    await this.reset()
  }
}
