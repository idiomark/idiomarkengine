/**
 * PCP-Fun Mint API Endpoint
 *
 * POST /api/mint
 *
 * Mints a personality profile from various sources
 */

import { NextRequest, NextResponse } from 'next/server'
import { checkRateLimit } from '../../lib/rate-limiter'
import { GitHubAdapter } from '@pcp/adapter-github'
import { PersonalityAnalyzer, type TextSample, type Personality } from '@pcp/core'

// Types
export interface MintRequest {
  source: 'github' | 'twitter'
  query: string
  options?: {
    limit?: number
    includeReplies?: boolean
  }
}

export interface FunLayer {
  roast: string
  facts: string[]
}

export interface MintExports {
  tavern_card: any
  pcp_file: any
  system_prompt: string
  markdown: string
  share_url?: string
}

export interface MintResponseData {
  personality: Personality
  metadata: {
    samples_analyzed: number
    sources: string[]
    generated_at: string
    confidence: number
  }
  fun: FunLayer
  exports: MintExports
}

export interface MintErrorResponse {
  code: string
  message: string
  retry_after?: number
}

export interface MintResponse {
  success: boolean
  data?: MintResponseData
  error?: MintErrorResponse
}

// Stub functions for fun layer and exports (to be implemented in later tasks)
function generateFunLayer(personality: Personality, rawContent: any[]): FunLayer {
  // Placeholder - will be implemented in later tasks
  return {
    roast: "You're a fascinating individual with unique quirks!",
    facts: [
      "Has a distinctive communication style",
      "Shows strong patterns in their online presence"
    ]
  }
}

function buildTavernCard(personality: Personality, fun: FunLayer): any {
  // Placeholder - will be implemented in later tasks
  return {
    name: "Personality Card",
    description: fun.roast,
    personality: personality
  }
}

function buildPCPFile(personality: Personality): any {
  // Placeholder - will be implemented in later tasks
  return {
    pcp: "1.0.0",
    id: "placeholder-id",
    created: new Date().toISOString(),
    updated: new Date().toISOString(),
    personality: personality
  }
}

function buildSystemPrompt(personality: Personality): string {
  // Placeholder - will be implemented in later tasks
  return `You are a helpful assistant with the following personality traits: ${JSON.stringify(personality.voice)}`
}

function buildMarkdownSummary(personality: Personality, fun: FunLayer): string {
  // Placeholder - will be implemented in later tasks
  return `# Personality Profile\n\n${fun.roast}\n\n## Facts\n${fun.facts.map(f => `- ${f}`).join('\n')}`
}

export async function POST(request: NextRequest): Promise<NextResponse<MintResponse>> {
  // Rate limiting
  const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown'
  const rateLimit = await checkRateLimit(ip)

  if (!rateLimit.allowed) {
    return NextResponse.json<MintResponse>({
      success: false,
      error: {
        code: 'RATE_LIMITED',
        message: `Too many requests. Try again in ${Math.ceil((rateLimit.resetAt.getTime() - Date.now()) / 1000)} seconds.`,
        retry_after: Math.ceil((rateLimit.resetAt.getTime() - Date.now()) / 1000)
      }
    }, { status: 429 })
  }

  // Parse request
  let body: MintRequest
  try {
    body = await request.json() as MintRequest
  } catch {
    return NextResponse.json<MintResponse>({
      success: false,
      error: {
        code: 'INVALID_REQUEST',
        message: 'Invalid JSON in request body'
      }
    }, { status: 400 })
  }

  if (!body.source || !body.query) {
    return NextResponse.json<MintResponse>({
      success: false,
      error: {
        code: 'INVALID_REQUEST',
        message: 'Source and query are required'
      }
    }, { status: 400 })
  }

  if (body.source !== 'github' && body.source !== 'twitter') {
    return NextResponse.json<MintResponse>({
      success: false,
      error: {
        code: 'INVALID_SOURCE',
        message: 'Source must be "github" or "twitter"'
      }
    }, { status: 400 })
  }

  try {
    // Extract data
    let rawContent: any[] = []

    if (body.source === 'github') {
      const token = process.env.GITHUB_TOKEN || ''
      if (!token) {
        return NextResponse.json<MintResponse>({
          success: false,
          error: {
            code: 'MISSING_CREDENTIALS',
            message: 'GitHub token not configured'
          }
        }, { status: 500 })
      }

      const adapter = new GitHubAdapter({ token })
      const authenticated = await adapter.authenticate()

      if (!authenticated) {
        return NextResponse.json<MintResponse>({
          success: false,
          error: {
            code: 'AUTH_FAILED',
            message: 'Failed to authenticate with GitHub'
          }
        }, { status: 401 })
      }

      rawContent = await adapter.fetchData({
        limit: body.options?.limit || 100
      })
    }
    // TODO: Add twitter support in later tasks

    if (rawContent.length === 0) {
      return NextResponse.json<MintResponse>({
        success: false,
        error: {
          code: 'NO_DATA',
          message: 'No content found for the given query'
        }
      }, { status: 404 })
    }

    // Prepare samples for analysis
    const samples: TextSample[] = rawContent.map(item => ({
      id: item.id,
      text: item.text,
      timestamp: item.created_at
    }))

    // Analyze personality
    const analyzer = new PersonalityAnalyzer({
      provider: 'mock', // Use 'anthropic' or 'openai' in production
      maxTokens: 131072
    })

    const result = await analyzer.analyze(samples)

    // Generate fun layer
    const fun = generateFunLayer(result.personality, rawContent)

    // Build exports
    const exports: MintExports = {
      tavern_card: buildTavernCard(result.personality, fun),
      pcp_file: buildPCPFile(result.personality),
      system_prompt: buildSystemPrompt(result.personality),
      markdown: buildMarkdownSummary(result.personality, fun)
    }

    return NextResponse.json<MintResponse>({
      success: true,
      data: {
        personality: result.personality,
        metadata: {
          samples_analyzed: samples.length,
          sources: [body.source],
          generated_at: new Date().toISOString(),
          confidence: result.confidence
        },
        fun,
        exports
      }
    })

  } catch (error) {
    console.error('Mint endpoint error:', error)
    return NextResponse.json<MintResponse>({
      success: false,
      error: {
        code: 'EXTRACTION_FAILED',
        message: error instanceof Error ? error.message : 'Unknown error'
      }
    }, { status: 500 })
  }
}
