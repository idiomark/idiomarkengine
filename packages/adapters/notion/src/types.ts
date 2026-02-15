/**
 * Notion API Response Types
 *
 * Types for Notion API responses
 * https://developers.notion.com/reference/
 */

// User Types
export interface NotionUser {
  id: string
  name?: string
  avatar_url?: string
  type: 'person' | 'bot'
  person?: {
    email: string
  }
}

// Database Types
export interface NotionDatabase {
  id: string
  created_time: string
  last_edited_time: string
  title: Array<{
    type: string
    text: {
      content: string
      link?: string
    }
  }>
  description: Array<{
    type: string
    text: {
      content: string
    }
  }>
  properties: Record<string, NotionProperty>
}

export interface NotionProperty {
  id: string
  name: string
  type: string
  [key: string]: any
}

// Page Types
export interface NotionPage {
  id: string
  created_time: string
  last_edited_time: string
  archived: boolean
  properties: Record<string, NotionPropertyValue>
  url: string
  parent: {
    type: string
    database_id?: string
    page_id?: string
  }
}

export interface NotionPropertyValue {
  type: string
  [key: string]: any
}

// Block Types (for page content)
export interface NotionBlock {
  id: string
  created_time: string
  last_edited_time: string
  archived: boolean
  has_children: boolean
  type: string
  paragraph?: {
    rich_text: Array<{
      type: string
      text: {
        content: string
        link?: string
      }
    }>
  }
  heading_1?: {
    rich_text: Array<{
      type: string
      text: {
        content: string
      }
    }>
  }
  heading_2?: {
    rich_text: Array<{
      type: string
      text: {
        content: string
      }
    }>
  }
  heading_3?: {
    rich_text: Array<{
      type: string
      text: {
        content: string
      }
    }>
  }
  bulleted_list_item?: {
    rich_text: Array<{
      type: string
      text: {
        content: string
      }
    }>
  }
  numbered_list_item?: {
    rich_text: Array<{
      type: string
      text: {
        content: string
      }
    }>
  }
  to_do?: {
    rich_text: Array<{
      type: string
      text: {
        content: string
      }
    }>
    checked: boolean
  }
  toggle?: {
    rich_text: Array<{
      type: string
      text: {
        content: string
      }
    }>
  }
  quote?: {
    rich_text: Array<{
      type: string
      text: {
        content: string
      }
    }>
  }
  callout?: {
    rich_text: Array<{
      type: string
      text: {
        content: string
      }
    }>
  }
  code?: {
    rich_text: Array<{
      type: string
      text: {
        content: string
      }
    }>
    language: string
  }
  divider?: object
}

// Search Results
export interface NotionSearchResults {
  object: 'list'
  results: Array<NotionPage | NotionDatabase>
  next_cursor: string | null
  has_more: boolean
}

// Page Content with Blocks
export interface NotionPageContent {
  page: NotionPage
  blocks: NotionBlock[]
}

// Database Query Response
export interface NotionDatabaseQuery {
  object: 'list'
  results: NotionPage[]
  next_cursor: string | null
  has_more: boolean
}

// Error Types
export interface NotionError {
  object: 'error'
  status: number
  code: string
  message: string
}
