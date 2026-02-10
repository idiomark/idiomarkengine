/**
 * SDK Types
 */

export interface PCPClientOptions {
  apiKey?: string
  baseUrl?: string
  model?: string
}

export interface GenerateOptions {
  message: string
  personality: any  // PCPFile
  temperature?: number
  maxTokens?: number
}

export interface GenerateResponse {
  response: string
  personality: {
    tone: string
    confidence: number
  }
  model: string
  tokensUsed?: number
}
