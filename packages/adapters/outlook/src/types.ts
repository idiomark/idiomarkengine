/**
 * Microsoft Graph API Types for Outlook/Microsoft 365
 *
 * Types for Microsoft Graph API v1.0 responses
 * https://docs.microsoft.com/graph/api/resources/
 */

// =====================================================
// Base Types and Error Handling
// =====================================================

export interface OutlookError {
  error: {
    code: string
    message: string
    innerError?: {
      'request-id': string
      date: string
    }
  }
}

export interface OutlookPaginationResponse<T> {
  value: T[]
  '@odata.nextLink'?: string
  '@odata.deltaLink'?: string
}

// =====================================================
// User and Mailbox Types
// =====================================================

export interface OutlookUser {
  id: string
  displayName?: string
  givenName?: string
  surname?: string
  mail?: string
  userPrincipalName: string
  businessPhones?: string[]
  jobTitle?: string
  officeLocation?: string
  preferredLanguage?: string
  mobilePhone?: string
  aboutMe?: string
  birthday?: string
  hireDate?: string
  interests?: string[]
  mySite?: string
  pastProjects?: string[]
  preferredName?: string
  responsibilities?: string[]
  schools?: string[]
  skills?: string[]
  mailboxSettings?: OutlookMailboxSettings
}

export interface OutlookMailboxSettings {
  archiveFolder?: string
  automaticRepliesSetting?: OutlookAutomaticRepliesSetting
  dateFormat?: string
  delegateMeetingMessageDeliveryOptions?: 'sendToDelegateAndInformationToPrincipal' | 'sendToDelegateAndPrincipal' | 'sendToPrincipalOnly'
  language?: OutlookLocaleInfo
  timeFormat?: string
  timeZone?: string
  workingHours?: OutlookWorkingHours
}

export interface OutlookAutomaticRepliesSetting {
  status: 'disabled' | 'alwaysEnabled' | 'scheduled'
  externalAudience: 'none' | 'contactsOnly' | 'all'
  internalReplyMessage?: string
  externalReplyMessage?: string
  scheduledStartDateTime?: OutlookDateTimeTimeZone
  scheduledEndDateTime?: OutlookDateTimeTimeZone
}

export interface OutlookLocaleInfo {
  locale: string
  displayName: string
}

export interface OutlookWorkingHours {
  daysOfWeek: ('monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday')[]
  startTime: string
  endTime: string
  timeZone: OutlookTimeZoneBase
}

export interface OutlookTimeZoneBase {
  name: string
}

// =====================================================
// Message/Email Types
// =====================================================

export interface OutlookMessage {
  id: string
  conversationId?: string
  receivedDateTime?: string
  sentDateTime?: string
  hasAttachments?: boolean
  subject?: string
  bodyPreview?: string
  importance?: 'low' | 'normal' | 'high'
  isRead?: boolean
  isDraft?: boolean
  from?: OutlookRecipient
  sender?: OutlookRecipient
  toRecipients?: OutlookRecipient[]
  ccRecipients?: OutlookRecipient[]
  bccRecipients?: OutlookRecipient[]
  replyTo?: OutlookRecipient[]
  conversationIndex?: string
  flag?: OutlookFollowupFlag
  body?: OutlookItemBody
  uniqueBody?: OutlookItemBody
  attachments?: OutlookAttachment[]
  mentions?: OutlookMention[]
  createdDateTime?: string
  lastModifiedDateTime?: string
  changeKey?: string
  categories?: string[]
  parentFolderId?: string
  inferenceClassification?: 'focused' | 'other'
  webLink?: string
  internetMessageId?: string
  internetMessageHeaders?: OutlookInternetHeader[]
}

export interface OutlookRecipient {
  emailAddress: OutlookEmailAddress
}

export interface OutlookEmailAddress {
  address: string
  name?: string
}

export interface OutlookItemBody {
  contentType: 'text' | 'html'
  content: string
}

export interface OutlookAttachment {
  id: string
  lastModifiedDateTime?: string
  name?: string
  contentType?: string
  size?: number
  isInline?: boolean
  item?: OutlookItem
}

export interface OutlookItem {
  '@odata.type'?: string
}

export interface OutlookMention {
  id: string
  mentionText: string
  mentioned: {
    address: string
    name?: string
  }
  mentionedBy: {
    address: string
    name?: string
  }
  createdDateTime: string
}

export interface OutlookFollowupFlag {
  flagStatus: 'notFlagged' | 'complete' | 'flagged'
  startDateTime?: OutlookDateTimeTimeZone
  dueDateTime?: OutlookDateTimeTimeZone
  completedDateTime?: OutlookDateTimeTimeZone
}

export interface OutlookDateTimeTimeZone {
  dateTime: string
  timeZone: string
}

export interface OutlookInternetHeader {
  name?: string
  value?: string
}

// =====================================================
// Folder Types
// =====================================================

export interface OutlookFolder {
  id: string
  displayName?: string
  parentFolderId?: string
  childFolderCount?: number
  unreadItemCount?: number
  totalItemCount?: number
  sizeInBytes?: number
  isHidden?: boolean
  wellKnownName?: string
}

// =====================================================
// Calendar/Event Types
// =====================================================

export interface OutlookEvent {
  id: string
  createdDateTime?: string
  lastModifiedDateTime?: string
  changeKey?: string
  categories?: string[]
  originalStartTimeZone?: string
  originalEndTimeZone?: string
  iCalUId?: string
  reminderMinutesBeforeStart?: number
  isReminderOn?: boolean
  hasAttachments?: boolean
  subject?: string
  body?: OutlookItemBody
  bodyPreview?: string
  importance?: 'low' | 'normal' | 'high'
  sensitivity?: 'normal' | 'personal' | 'private' | 'confidential'
  start?: OutlookDateTimeTimeZone
  end?: OutlookDateTimeTimeZone
  location?: OutlookLocation
  locations?: OutlookLocation[]
  isAllDay?: boolean
  isCancelled?: boolean
  isOrganizer?: boolean
  responseRequested?: boolean
  seriesMasterId?: string
  showAs?: 'free' | 'tentative' | 'busy' | 'oof' | 'workingElsewhere'
  type?: 'singleInstance' | 'seriesMaster' | 'occurrence' | 'exception'
  webLink?: string
  onlineMeetingUrl?: string
  onlineMeetingProvider?: 'teamsForBusiness' | 'skypeForBusiness' | 'skypeForConsumer'
  recurrence?: OutlookPatternedRecurrence
  responseStatus?: OutlookResponseStatus
  organizer?: OutlookRecipient
  attendees?: OutlookAttendee[]
}

export interface OutlookLocation {
  displayName?: string
  locationEmailAddress?: string
  address?: OutlookPhysicalAddress
  coordinates?: OutlookGeoCoordinates
  locationUri?: string
  locationType?: 'default' | 'conferenceRoom' | 'homeAddress' | 'businessAddress' | 'geoCoordinates' | 'streetAddress' | 'hotel' | 'restaurant' | 'localBusiness' | 'postalAddress'
}

export interface OutlookPhysicalAddress {
  street?: string
  city?: string
  state?: string
  countryOrRegion?: string
  postalCode?: string
}

export interface OutlookGeoCoordinates {
  altitude?: number
  latitude?: number
  longitude?: number
  accuracy?: number
  altitudeAccuracy?: number
}

export interface OutlookAttendee {
  type?: 'required' | 'optional' | 'resource'
  status?: OutlookResponseStatus
  emailAddress: OutlookEmailAddress
}

export interface OutlookResponseStatus {
  response: 'none' | 'organizer' | 'tentativelyAccepted' | 'accepted' | 'declined' | 'notResponded'
  time?: string
}

export interface OutlookPatternedRecurrence {
  pattern: OutlookRecurrencePattern
  range: OutlookRecurrenceRange
}

export interface OutlookRecurrencePattern {
  type: 'daily' | 'weekly' | 'absoluteMonthly' | 'relativeMonthly' | 'yearly' | 'absoluteYearly' | 'relativeYearly'
  interval?: number
  month?: number
  dayOfMonth?: number
  daysOfWeek?: ('monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday')[]
  firstDayOfWeek?: ('monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday')
  index?: 'first' | 'second' | 'third' | 'fourth' | 'last'
}

export interface OutlookRecurrenceRange {
  type: 'endDate' | 'noEnd' | 'numbered'
  startDate?: string
  endDate?: string
  numberOfOccurrences?: number
  recurrenceTimeZone?: string
}

// =====================================================
// Contact Types
// =====================================================

export interface OutlookContact {
  id: string
  createdDateTime?: string
  lastModifiedDateTime?: string
  changeKey?: string
  categories?: string[]
  parentFolderId?: string
  birthday?: string
  fileAs?: string
  displayName?: string
  givenName?: string
  initials?: string
  middleName?: string
  nickName?: string
  surname?: string
  title?: string
  yomiGivenName?: string
  yomiSurname?: string
  yomiCompanyName?: string
  generation?: string
  emailAddresses?: OutlookEmailAddressDetail[]
  imAddresses?: string[]
  jobTitle?: string
  companyName?: string
  department?: string
  officeLocation?: string
  profession?: string
  businessHomePage?: string
  assistantName?: string
  manager?: string
  homePhones?: string[]
  mobilePhone?: string
  businessPhones?: string[]
  spouseName?: string
  personalNotes?: string
  children?: string[]
  homeAddress?: OutlookPhysicalAddress
  businessAddress?: OutlookPhysicalAddress
  otherAddress?: OutlookPhysicalAddress
  postalAddresses?: OutlookPhysicalAddress[]
  photo?: OutlookProfilePhoto
}

export interface OutlookEmailAddressDetail {
  address: string
  name?: string
  type?: 'unknown' | 'work' | 'personal' | 'main' | 'other'
}

export interface OutlookProfilePhoto {
  id: string
  height?: number
  width?: number
}

// =====================================================
// Task/Todo Types
// =====================================================

export interface OutlookTask {
  id: string
  createdDateTime?: string
  lastModifiedDateTime?: string
  changeKey?: string
  categories?: string[]
  assignedTo?: string
  body?: OutlookItemBody
  completedDateTime?: OutlookDateTimeTimeZone
  dueDateTime?: OutlookDateTimeTimeZone
  hasAttachments?: boolean
  importance?: 'low' | 'normal' | 'high'
  isReminderOn?: boolean
  owner?: string
  parentFolderId?: string
  recurrence?: OutlookPatternedRecurrence
  reminderDateTime?: OutlookDateTimeTimeZone
  startDateTime?: OutlookDateTimeTimeZone
  status?: 'notStarted' | 'inProgress' | 'completed' | 'waitingOnOthers' | 'deferred'
  title: string
  webLink?: string
  createdFrom?: OutlookTaskSource
  bodyLastModifiedDateTime?: string
  completedBy?: OutlookEmailAddress
}

export interface OutlookTaskSource {
  '@odata.type'?: string
}

export interface OutlookTodoTask {
  id: string
  body?: OutlookItemBody
  bodyLastModifiedDateTime?: string
  categories?: string[]
  completedDateTime?: OutlookDateTimeTimeZone
  createdDateTime?: string
  dueDateTime?: OutlookDateTimeTimeZone
  hasAttachments?: boolean
  importance?: 'low' | 'normal' | 'high'
  isReminderOn?: boolean
  lastModifiedDateTime?: string
  recurrence?: OutlookPatternedRecurrence
  reminderDateTime?: OutlookDateTimeTimeZone
  startDateTime?: OutlookDateTimeTimeZone
  status?: 'notStarted' | 'inProgress' | 'completed' | 'waitingOnOthers' | 'deferred'
  title: string
  createdBy?: OutlookEmailAddress
  lastModifiedBy?: OutlookEmailAddress
  linkedResources?: OutlookLinkedResource[]
}

export interface OutlookLinkedResource {
  id: string
  webUrl: string
  applicationName: string
  displayName: string
  externalId: string
}

// =====================================================
// Conversation Types
// =====================================================

export interface OutlookConversation {
  id: string
  topic?: string
  hasAttachments?: boolean
  lastDeliveredDateTime?: string
  uniqueSenders?: string[]
  preview?: string
  threads?: OutlookConversationThread[]
}

export interface OutlookConversationThread {
  id: string
  toRecipients?: OutlookRecipient[]
  ccRecipients?: OutlookRecipient[]
  topic?: string
  hasAttachments?: boolean
  lastDeliveredDateTime?: string
  uniqueSenders?: string[]
  posts?: OutlookPost[]
}

export interface OutlookPost {
  id: string
  body?: OutlookItemBody
  conversationId?: string
  conversationThreadId?: string
  from?: OutlookRecipient
  hasAttachments?: boolean
  newParticipants?: OutlookRecipient[]
  receivedDateTime?: string
  sender?: OutlookRecipient
}

// =====================================================
// Search Types
// =====================================================

export interface OutlookSearchResponse {
  value: OutlookSearchResult[]
}

export interface OutlookSearchResult {
  '@odata.type': string
  id: string
  '@odata.context'?: string
}

// =====================================================
// MailFolder Statistics (for personality analysis)
// =====================================================

export interface OutlookMailFolderStats {
  unreadItemCount: number
  totalItemCount: number
  wellKnownName?: string
}

// =====================================================
// Insights Types (graph insights API)
// =====================================================

export interface OutlookInsight {
  id: string
  sharingInsight?: {
    sharedDateTime?: string
    sharingSubject?: string
    sharingType?: string
  }
  trending?: {
    resourceReference?: {
      webUrl?: string
    }
    resourceVisualization?: {
      title?: string
      type?: string
    }
  }
  used?: {
    lastUsedDateTime?: string
    resourceReference?: {
      webUrl?: string
    }
  }
}

// =====================================================
// Category Types
// =====================================================

export interface OutlookCategory {
  id: string
  displayName: string
  color: OutlookCategoryColor
}

export type OutlookCategoryColor =
  | 'preset0' // Red
  | 'preset1' // Orange
  | 'preset2' // Brown
  | 'preset3' // Yellow
  | 'preset4' // Green
  | 'preset5' // Teal
  | 'preset6' // Olive
  | 'preset7' // Blue
  | 'preset8' // Purple
  | 'preset9' // Cranberry
  | 'none'

// =====================================================
// Rule Types (email processing patterns)
// =====================================================

export interface OutlookRule {
  id: string
  displayName?: string
  sequence?: number
  isEnabled?: boolean
  hasErrors?: boolean
  isReadOnly?: boolean
  conditions?: OutlookRuleConditions
  actions?: OutlookRuleActions
  exceptions?: OutlookRuleConditions
}

export interface OutlookRuleConditions {
  subjectContains?: string[]
  senderContains?: string[]
  from?: OutlookRecipient[]
  sentTo?: OutlookRecipient[]
  bodyContains?: string[]
  flaggedForAction?: 'any' | 'call' | 'doNotForward' | 'followUp' | 'fyi' | 'forward' | 'notForward' | 'other' | 'print' | 'read' | 'reply' | 'replyToAll' | 'review'
  importance?: 'low' | 'normal' | 'high'
  isRead?: boolean
  isAttachment?: boolean
}

export interface OutlookRuleActions {
  moveToFolder?: string
  copyToFolder?: string
  delete?: boolean
  markAsRead?: boolean
  markImportance?: 'low' | 'normal' | 'high'
  stopProcessingRules?: boolean
  forwardTo?: OutlookRecipient[]
  redirectTo?: OutlookRecipient[]
  assignCategories?: string[]
}

// =====================================================
// Extended Types for Personality Analysis
// =====================================================

export interface OutlookEmailAnalysis {
  email: OutlookMessage
  analysis?: {
    responseTime?: number // Average response time in hours
    emailCount?: number // Total emails
    avgWordCount?: number // Average words per email
    avgSentences?: number // Average sentences per email
    mostUsedFolders?: string[]
    emailPattern?: 'immediate' | 'daily' | 'weekly' | 'batch'
  }
}

export interface OutlookCalendarAnalysis {
  event: OutlookEvent
  analysis?: {
    totalMeetings?: number
    avgMeetingDuration?: number // in minutes
    meetingTypeDistribution?: {
      oneOnOne?: number
      group?: number
      allDay?: number
    }
    timeOfDayPreference?: 'morning' | 'afternoon' | 'evening'
    dayOfWeekPreference?: string
    leadTime?: number // Average days between scheduling and meeting
  }
}

export interface OutlookContactAnalysis {
  contact: OutlookContact
  analysis?: {
    contactFrequency?: number
    lastContacted?: string
    relationshipType?: 'professional' | 'personal' | 'network'
  }
}

export interface OutlookTaskAnalysis {
  task: OutlookTask | OutlookTodoTask
  analysis?: {
    completionRate?: number
    avgCompletionTime?: number // in days
    taskPriority?: 'high' | 'medium' | 'low'
    overdueRate?: number
    taskTypes?: string[]
  }
}
