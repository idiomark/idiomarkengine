/**
 * Idiomark Cabinet SDK Client
 *
 * The main client for interacting with the Cabinet API.
 *
 * @example
 * ```typescript
 * import { Cabinet } from '@idiomark/cabinet-sdk'
 *
 * const cabinet = new Cabinet({ apiKey: 'your-api-key' })
 *
 * // Get a specimen
 * const athena = await cabinet.specimens.get('athena-greek-pantheon')
 *
 * // Chat with the specimen
 * const response = await athena.chat('What is wisdom?')
 *
 * // Extract your personality
 * const extracted = await cabinet.extract({
 *   sources: ['twitter', 'github'],
 *   sampleSize: 1000
 * })
 * ```
 *
 * @module @idiomark/cabinet-sdk
 */

import type {
  CabinetSDKOptions,
  CabinetError,
  Specimen,
  SpecimenSummary,
  SpecimenListOptions,
  PaginatedResponse,
  Category,
  ExtractionRequest,
  ExtractedSpecimen,
  ExtractionStatus,
  ChatRequest,
  ChatResponse,
  MatchResult,
  PersonalityPack,
  PackListOptions,
  EngineFormat,
  PersonalityCategory,
} from './types'
import { CabinetSDKError } from './types'

// ============================================================================
// CLIENT CLASS
// ============================================================================

/**
 * Main Cabinet SDK client
 */
export class Cabinet {
  private apiKey: string
  private baseUrl: string
  private timeout: number
  private fetchFn: typeof fetch

  /** Specimen operations */
  readonly specimens: SpecimensAPI

  /** Category operations */
  readonly categories: CategoriesAPI

  /** Extraction operations */
  readonly extract: ExtractAPI

  /** Pack operations (Game Dev) */
  readonly packs: PacksAPI

  constructor(options: CabinetSDKOptions) {
    this.apiKey = options.apiKey
    this.baseUrl = options.baseUrl ?? 'https://api.cabinet.idiomarkprotocol.com/v1'
    this.timeout = options.timeout ?? 30000
    this.fetchFn = options.fetch ?? fetch

    // Initialize API namespaces
    this.specimens = new SpecimensAPI(this)
    this.categories = new CategoriesAPI(this)
    this.extract = new ExtractAPI(this)
    this.packs = new PacksAPI(this)
  }

  /**
   * Make an authenticated request to the API
   */
  async request<T>(
    method: string,
    path: string,
    body?: unknown
  ): Promise<T> {
    const url = `${this.baseUrl}${path}`

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-API-Key': this.apiKey,
    }

    const response = await this.fetchFn(url, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(this.timeout),
    })

    if (!response.ok) {
      const error = (await response.json()) as CabinetError
      throw new CabinetSDKError(error.code, error.message, error.details)
    }

    return response.json() as Promise<T>
  }

  /**
   * Get the raw specimen object (then use instance methods for chat/match)
   */
  async getSpecimen(id: string): Promise<SpecimenWrapper> {
    const specimen = await this.specimens.get(id)
    return new SpecimenWrapper(specimen, this)
  }
}

// ============================================================================
// SPECIMENS API
// ============================================================================

class SpecimensAPI {
  constructor(private client: Cabinet) {}

  /**
   * List all specimens with optional filtering
   */
  async list(options?: SpecimenListOptions): Promise<PaginatedResponse<SpecimenSummary>> {
    const params = new URLSearchParams()
    if (options?.category) params.set('category', options.category)
    if (options?.search) params.set('search', options.search)
    if (options?.page) params.set('page', String(options.page))
    if (options?.limit) params.set('limit', String(options.limit))
    if (options?.sort) params.set('sort', options.sort)

    const query = params.toString()
    return this.client.request('GET', `/specimens${query ? `?${query}` : ''}`)
  }

  /**
   * Get a single specimen by ID
   */
  async get(id: string): Promise<Specimen> {
    return this.client.request('GET', `/specimens/${id}`)
  }

  /**
   * Search specimens by query
   */
  async search(query: string, options?: Omit<SpecimenListOptions, 'search'>): Promise<PaginatedResponse<SpecimenSummary>> {
    return this.list({ ...options, search: query })
  }

  /**
   * Get specimens by category
   */
  async byCategory(category: PersonalityCategory, options?: Omit<SpecimenListOptions, 'category'>): Promise<PaginatedResponse<SpecimenSummary>> {
    return this.list({ ...options, category })
  }

  /**
   * Get a wrapped specimen with convenience methods
   */
  async wrap(id: string): Promise<SpecimenWrapper> {
    return this.client.getSpecimen(id)
  }
}

/**
 * Wrapper for a specimen with convenience methods
 */
export class SpecimenWrapper {
  constructor(
    public readonly specimen: Specimen,
    private client: Cabinet
  ) {}

  /** The specimen ID */
  get id() { return this.specimen.id }
  /** The specimen name */
  get name() { return this.specimen.name }
  /** The specimen category */
  get category() { return this.specimen.category }

  /**
   * Chat with this specimen
   */
  async chat(message: string, options?: ChatRequest['options']): Promise<ChatResponse>
  async chat(messages: ChatRequest['messages'], options?: ChatRequest['options']): Promise<ChatResponse>
  async chat(
    input: string | ChatRequest['messages'],
    options?: ChatRequest['options']
  ): Promise<ChatResponse> {
    const messages = typeof input === 'string'
      ? [{ role: 'user' as const, content: input }]
      : input

    return this.client.request('POST', `/chat/${this.id}`, {
      messages,
      options,
    })
  }

  /**
   * Stream chat with this specimen
   */
  async *chatStream(message: string): AsyncGenerator<string> {
    // Note: This would require server-side streaming support
    // Placeholder for streaming implementation
    const response = await this.chat(message, { stream: true })
    yield response.message.content
  }

  /**
   * Match this specimen against an extracted personality
   */
  async match(extractedId: string): Promise<MatchResult> {
    return this.client.request('POST', `/specimens/${this.id}/match`, {
      extractedId,
    })
  }

  /**
   * Build a system prompt for this specimen (for external LLM use)
   */
  buildSystemPrompt(): string {
    const { specimen } = this
    return `You are ${specimen.name}, ${specimen.title}.

${specimen.tagline}

Voice: ${specimen.profile.voice.tone}
Speech patterns: ${specimen.profile.voice.patterns.join(', ')}
Expertise: ${specimen.profile.expertise.join(', ')}

Quote: "${specimen.quote}"

Stay in character as ${specimen.name}. Draw on your expertise and speak in your unique voice.`
  }

  /**
   * Export for game engine use
   */
  toGameDevProfile(): import('./types').GameDevProfile {
    const { specimen } = this
    return {
      specimenId: specimen.id,
      dialoguePatterns: [],
      behaviorTraits: specimen.profile.expertise.map(exp => ({
        name: exp,
        value: 0.8,
        description: `Expertise in ${exp}`,
      })),
      relationshipModifiers: [],
      knowledgeDomains: specimen.profile.expertise,
    }
  }
}

// ============================================================================
// CATEGORIES API
// ============================================================================

class CategoriesAPI {
  constructor(private client: Cabinet) {}

  /**
   * List all categories
   */
  async list(): Promise<{ data: Category[] }> {
    return this.client.request('GET', '/categories')
  }

  /**
   * Get specimens in a category
   */
  async specimens(categoryId: string, options?: { page?: number; limit?: number }): Promise<PaginatedResponse<SpecimenSummary>> {
    const params = new URLSearchParams()
    if (options?.page) params.set('page', String(options.page))
    if (options?.limit) params.set('limit', String(options.limit))

    const query = params.toString()
    return this.client.request('GET', `/categories/${categoryId}/specimens${query ? `?${query}` : ''}`)
  }
}

// ============================================================================
// EXTRACT API
// ============================================================================

class ExtractAPI {
  constructor(private client: Cabinet) {}

  /**
   * Extract personality from connected platforms
   */
  async extract(options: ExtractionRequest): Promise<ExtractedSpecimen> {
    return this.client.request('POST', '/extract', {
      ...options,
      timeRange: options.timeRange ? {
        from: typeof options.timeRange.from === 'string'
          ? options.timeRange.from
          : options.timeRange.from.toISOString(),
        to: typeof options.timeRange.to === 'string'
          ? options.timeRange.to
          : options.timeRange.to.toISOString(),
      } : undefined,
    })
  }

  /**
   * Get extraction status (for async extractions)
   */
  async status(extractionId: string): Promise<ExtractionStatus> {
    return this.client.request('GET', `/extract/${extractionId}`)
  }

  /**
   * Get OAuth URL for a platform
   */
  async getAuthUrl(platform: ExtractionRequest['sources'][number]): Promise<{ authUrl: string; state: string }> {
    return this.client.request('GET', `/extract/auth/${platform}`)
  }

  /**
   * Extract from a single platform (convenience method)
   */
  async fromPlatform(
    platform: ExtractionRequest['sources'][number],
    options?: Omit<ExtractionRequest, 'sources'>
  ): Promise<ExtractedSpecimen> {
    return this.extract({ ...options, sources: [platform] })
  }
}

// ============================================================================
// PACKS API (Game Dev)
// ============================================================================

class PacksAPI {
  constructor(private client: Cabinet) {}

  /**
   * List available personality packs
   */
  async list(options?: PackListOptions): Promise<{ data: PersonalityPack[] }> {
    const params = new URLSearchParams()
    if (options?.engine) params.set('engine', options.engine)
    if (options?.category) params.set('category', options.category)

    const query = params.toString()
    return this.client.request('GET', `/packs${query ? `?${query}` : ''}`)
  }

  /**
   * Get pack details
   */
  async get(packId: string): Promise<PersonalityPack> {
    return this.client.request('GET', `/packs/${packId}`)
  }

  /**
   * Get download URL for a pack
   */
  getDownloadUrl(packId: string, format: EngineFormat): string {
    return `${this.client['baseUrl']}/packs/${packId}/download?format=${format}`
  }

  /**
   * Download pack as blob
   */
  async download(packId: string, format: EngineFormat): Promise<Blob> {
    const url = this.getDownloadUrl(packId, format)
    const response = await this.client['fetchFn'](url, {
      headers: { 'X-API-Key': this.client['apiKey'] },
    })

    if (!response.ok) {
      throw new CabinetSDKError('DOWNLOAD_FAILED', 'Failed to download pack')
    }

    return response.blob()
  }
}

// ============================================================================
// CONVENIENCE EXPORTS
// ============================================================================

/**
 * Create a Cabinet client
 */
export function createCabinet(options: CabinetSDKOptions): Cabinet {
  return new Cabinet(options)
}

/**
 * Quick access to a single specimen
 */
export async function getSpecimen(id: string, options: CabinetSDKOptions): Promise<SpecimenWrapper> {
  const cabinet = new Cabinet(options)
  return cabinet.getSpecimen(id)
}
