/**
 * PCP Inference Server
 *
 * HTTP server for serving AI responses with personality injection
 */

import type { PCPFile } from './types'
import { createServer, IncomingMessage, ServerResponse } from 'http'

export interface InferenceServerOptions {
  port: number
  model: string
  personality: PCPFile
}

export class PCPInferenceServer {
  private options: InferenceServerOptions
  private server: ReturnType<typeof createServer> | null = null

  constructor(options: InferenceServerOptions) {
    this.options = options
  }

  async start(): Promise<void> {
    const { port, personality } = this.options

    this.server = createServer((req, res) => {
      this.handleRequest(req, res, personality)
    })

    return new Promise((resolve) => {
      this.server!.listen(port, () => {
        resolve()
      })
    })
  }

  async stop(): Promise<void> {
    if (this.server) {
      return new Promise((resolve) => {
        this.server!.close(() => {
          resolve()
        })
      })
    }
  }

  private async handleRequest(
    req: IncomingMessage,
    res: ServerResponse,
    personality: PCPFile
  ): Promise<void> {
    // Set CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*')
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

    if (req.method === 'OPTIONS') {
      res.writeHead(200)
      res.end()
      return
    }

    const url = req.url || '/'

    if (url === '/health') {
      this.handleHealth(req, res)
    } else if (url === '/personality') {
      this.handlePersonality(req, res, personality)
    } else if (url === '/generate') {
      this.handleGenerate(req, res, personality)
    } else {
      this.handleNotFound(req, res)
    }
  }

  private handleHealth(req: IncomingMessage, res: ServerResponse): void {
    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({
      status: 'healthy',
      model: this.options.model,
      timestamp: new Date().toISOString()
    }))
  }

  private handlePersonality(
    req: IncomingMessage,
    res: ServerResponse,
    personality: PCPFile
  ): void {
    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({
      personality: personality.personality,
      metadata: personality.metadata
    }))
  }

  private async handleGenerate(
    req: IncomingMessage,
    res: ServerResponse,
    personality: PCPFile
  ): Promise<void> {
    if (req.method !== 'POST') {
      res.writeHead(405, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ error: 'Method not allowed' }))
      return
    }

    try {
      const body = await this.parseBody(req)
      const message = body?.message

      if (!message) {
        res.writeHead(400, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ error: 'Missing message field' }))
        return
      }

      // TODO: Implement actual AI inference with personality injection
      // For now, return a mock response
      const response = this.generateMockResponse(message, personality)

      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({
        response,
        personality: {
          tone: personality.personality.voice.tone.primary,
          confidence: personality.personality.voice.tone.confidence
        }
      }))
    } catch (error) {
      res.writeHead(500, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ error: 'Internal server error' }))
    }
  }

  private handleNotFound(req: IncomingMessage, res: ServerResponse): void {
    res.writeHead(404, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: 'Not found' }))
  }

  private parseBody(req: IncomingMessage): Promise<any> {
    return new Promise((resolve, reject) => {
      let body = ''
      req.on('data', (chunk) => {
        body += chunk.toString()
      })
      req.on('end', () => {
        try {
          resolve(JSON.parse(body))
        } catch {
          reject(new Error('Invalid JSON'))
        }
      })
      req.on('error', reject)
    })
  }

  private generateMockResponse(message: string, personality: PCPFile): string {
    const tone = personality.personality.voice.tone.primary
    const enthusiasm = personality.personality.voice.enthusiasm
    const humor = personality.personality.voice.humor

    // Simple mock response generation
    let response = `Hey! You said: "${message}"`

    if (tone === 'casual') {
      response = response.replace('Hey!', 'Yo!')
    }

    if (enthusiasm > 0.7) {
      response += ' 🚀'
    }

    if (humor > 0.6) {
      response += " Pretty neat, huh?"
    }

    return response
  }
}
