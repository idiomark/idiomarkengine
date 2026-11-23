import type { IdiomarkFile } from '@idiomark/core'

export interface User {
  id: string
  pcp_id: string
  pcp_file: IdiomarkFile
  pcp_version: string
  trust_score: number
  karma: number
  created_at: Date
  last_active: Date
}

export interface Thread {
  id: string
  author_id: string
  category_id: string
  title: string
  content: string
  tags: string[]
  audience: 'developer' | 'consumer' | 'both'
  upvotes: number
  view_count: number
  created_at: Date
  updated_at: Date
}

export interface Post {
  id: string
  thread_id: string
  author_id: string
  parent_id: string | null
  content: string
  upvotes: number
  created_at: Date
  edited_at: Date | null
}

export interface Category {
  id: string
  name: string
  description: string
  audience: 'developer' | 'consumer' | 'both'
  color: string
  icon: string
  parent_id: string | null
  min_trust_score: number
}

export type CreateThreadInput = {
  category_id: string
  title: string
  content: string
  tags: string[]
  audience: 'developer' | 'consumer' | 'both'
}

export type CreatePostInput = {
  thread_id: string
  parent_id?: string
  content: string
}
