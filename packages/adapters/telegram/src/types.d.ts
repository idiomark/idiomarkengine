declare module '@idiomark/core' {
  export interface PlatformAdapter {
    readonly name: string
    authenticate(): Promise<boolean>
    fetchData(options: FetchOptions): Promise<RawContent[]>
    normalize(raw: RawContent): NormalizedContent
  }

  export interface NormalizedContent {
    id: string
    platform: string
    type: 'post' | 'comment' | 'reply'
    text: string
    timestamp: string
    author: {
      id: string
      username: string
      name: string
    }
    metrics?: {
      likes?: number
      shares?: number
      replies?: number
    }
    metadata?: Record<string, any>
    raw: any
  }

  export interface FetchOptions {
    limit?: number
    startDate?: Date
    endDate?: Date
    includeReplies?: boolean
    includeReactions?: boolean
  }

  export interface RawContent {
    id: string
    type: string
    text: string
    created_at: string
    author: {
      id: string
      username: string
      name: string
    }
    [key: string]: any
  }
}
