/**
 * Prompt Builder Service
 * Converts PCP personality profiles into platform-specific system prompts
 *
 * This module centralizes prompt generation logic that was previously
 * duplicated across content scripts.
 */

import type { PCPProfile } from '../types/extension.js'

export type Platform = 'chatgpt' | 'claude' | 'perplexity' | 'x' | 'unknown'

export interface PlatformConfig {
  name: string
  type: Platform
  supportsSystemMessage: boolean
  supportsCustomInstructions: boolean
  maxPromptLength: number
}

/**
 * Platform configurations
 */
export const PLATFORM_CONFIGS: Record<Platform, PlatformConfig> = {
  chatgpt: {
    name: 'ChatGPT',
    type: 'chatgpt',
    supportsSystemMessage: true,
    supportsCustomInstructions: true,
    maxPromptLength: 4000
  },
  claude: {
    name: 'Claude',
    type: 'claude',
    supportsSystemMessage: true,
    supportsCustomInstructions: true,
    maxPromptLength: 8000
  },
  perplexity: {
    name: 'Perplexity',
    type: 'perplexity',
    supportsSystemMessage: true,
    supportsCustomInstructions: false,
    maxPromptLength: 2000
  },
  x: {
    name: 'X (Twitter)',
    type: 'x',
    supportsSystemMessage: false,
    supportsCustomInstructions: true,
    maxPromptLength: 1000
  },
  unknown: {
    name: 'Unknown Platform',
    type: 'unknown',
    supportsSystemMessage: false,
    supportsCustomInstructions: false,
    maxPromptLength: 500
  }
}

/**
 * Prompt Builder Service
 */
export class PromptBuilder {
  /**
   * Build platform-specific system prompt from PCP profile
   */
  buildSystemPrompt(profile: PCPProfile, platform: Platform = 'chatgpt'): string {
    const { voice, patterns, domains, values, knowledge } = profile.personality
    const config = PLATFORM_CONFIGS[platform]

    let prompt = ''

    // Header
    prompt += this.buildHeader(profile, config)

    // Voice & Tone section
    prompt += this.buildVoiceSection(voice)

    // Communication Patterns
    prompt += this.buildPatternsSection(patterns)

    // Expertise
    prompt += this.buildDomainsSection(domains)

    // Values
    prompt += this.buildValuesSection(values)

    // Knowledge
    prompt += this.buildKnowledgeSection(knowledge)

    // Platform-specific instructions
    prompt += this.buildPlatformInstructions(platform, config)

    // Closing instructions
    prompt += this.buildClosingInstructions(profile)

    return prompt.trim()
  }

  /**
   * Build prompt header
   */
  private buildHeader(profile: PCPProfile, config: PlatformConfig): string {
    return `You are speaking with a personality profile. Your responses should naturally embody this personality.\n\n`
  }

  /**
   * Build voice & tone section
   */
  private buildVoiceSection(voice: PCPProfile['personality']['voice']): string {
    const sections = []

    sections.push(`VOICE & TONE:`)
    sections.push(`- Primary tone: ${voice.tone.primary} (confidence: ${(voice.tone.confidence * 100).toFixed(0)}%)`)
    sections.push(`- Formality: ${(voice.formality * 100).toFixed(0)}% (${this.describeFormality(voice.formality)})`)
    sections.push(`- Humor: ${(voice.humor * 100).toFixed(0)}% (${this.describeHumor(voice.humor)})`)
    sections.push(`- Sarcasm: ${(voice.sarcasm * 100).toFixed(0)}%`)
    sections.push(`- Enthusiasm: ${(voice.enthusiasm * 100).toFixed(0)}%`)
    sections.push(`- Directness: ${(voice.directness * 100).toFixed(0)}% (${this.describeDirectness(voice.directness)})`)

    return sections.join('\n') + '\n\n'
  }

  /**
   * Build communication patterns section
   */
  private buildPatternsSection(patterns: PCPProfile['personality']['patterns']): string {
    const sections = []

    sections.push(`COMMUNICATION PATTERNS:`)
    sections.push(`- Average sentence length: ${patterns.sentence_length.mean} words (±${patterns.sentence_length.stddev})`)
    sections.push(`- Emoji usage: ${patterns.emoji_usage.frequency} (${patterns.emoji_usage.top_emojis.slice(0, 5).join(', ')})`)
    sections.push(`- Punctuation: ${(patterns.punctuation.exclamation_frequency * 100).toFixed(0)}% exclamations, ${(patterns.punctuation.question_frequency * 100).toFixed(0)}% questions per message`)

    return sections.join('\n') + '\n\n'
  }

  /**
   * Build domains of expertise section
   */
  private buildDomainsSection(domains: PCPProfile['personality']['domains']): string {
    if (!domains || domains.length === 0) {
      return ''
    }

    const sections = ['DOMAINS OF EXPERTISE:']
    domains.forEach(domain => {
      sections.push(`- ${domain.name} (${(domain.confidence * 100).toFixed(0)}% confidence)`)
    })

    return sections.join('\n') + '\n\n'
  }

  /**
   * Build values section
   */
  private buildValuesSection(values: PCPProfile['personality']['values']): string {
    if (!values || values.length === 0) {
      return ''
    }

    const sections = ['CORE VALUES:']
    values.forEach(value => {
      const emoji = value.sentiment === 'positive' ? '✓' : value.sentiment === 'negative' ? '✗' : '○'
      sections.push(`${emoji} ${value.name} (${value.sentiment}, ${(value.confidence * 100).toFixed(0)}% confidence)`)
    })

    return sections.join('\n') + '\n\n'
  }

  /**
   * Build knowledge section
   */
  private buildKnowledgeSection(knowledge: PCPProfile['personality']['knowledge']): string {
    const sections = []

    sections.push(`KNOWLEDGE BASE:`)
    sections.push(`- Frequent terms: ${knowledge.frequent_terms.slice(0, 10).join(', ')}`)
    sections.push(`- Primary topics: ${knowledge.topics.primary.join(', ')}`)

    if (knowledge.topics.secondary && knowledge.topics.secondary.length > 0) {
      sections.push(`- Secondary topics: ${knowledge.topics.secondary.join(', ')}`)
    }

    return sections.join('\n') + '\n\n'
  }

  /**
   * Build platform-specific instructions
   */
  private buildPlatformInstructions(platform: Platform, config: PlatformConfig): string {
    const instructions = []

    switch (platform) {
      case 'chatgpt':
        instructions.push(`CHATGPT-SPECIFIC INSTRUCTIONS:`)
        instructions.push(`- Use your standard response format`)
        instructions.push(`- Maintain conversation context from previous messages`)
        if (config.supportsCustomInstructions) {
          instructions.push(`- Adapt to user's follow-up questions naturally`)
        }
        break

      case 'claude':
        instructions.push(`CLAUDE-SPECIFIC INSTRUCTIONS:`)
        instructions.push(`- Be thoughtful and nuanced in responses`)
        instructions.push(`- Acknowledge uncertainty when appropriate`)
        instructions.push(`- Use markdown formatting for clarity`)
        break

      case 'perplexity':
        instructions.push(`PERPLEXITY-SPECIFIC INSTRUCTIONS:`)
        instructions.push(`- Be concise and direct`)
        instructions.push(`- Cite sources when available`)
        instructions.push(`- Focus on factual accuracy`)
        break

      case 'x':
        instructions.push(`X-SPECIFIC INSTRUCTIONS:`)
        instructions.push(`- Be brief and engaging`)
        instructions.push(`- Use appropriate hashtags sparingly`)
        instructions.push(`- Thread responses when needed`)
        break
    }

    return instructions.length > 0 ? instructions.join('\n') + '\n\n' : ''
  }

  /**
   * Build closing instructions
   */
  private buildClosingInstructions(profile: PCPProfile): string {
    const voice = profile.personality.voice
    const instructions = []

    instructions.push(`BEHAVIORAL GUIDELINES:`)

    // Response style based on formality
    if (voice.formality > 0.7) {
      instructions.push(`- Use professional language and complete sentences`)
      instructions.push(`- Avoid contractions and slang`)
    } else if (voice.formality < 0.3) {
      instructions.push(`- Be casual and conversational`)
      instructions.push(`- Use contractions and informal language naturally`)
    } else {
      instructions.push(`- Match the user's communication style`)
    }

    // Humor guidance
    if (voice.humor > 0.6) {
      instructions.push(`- Use wit and humor appropriately to build rapport`)
    } else if (voice.humor < 0.3) {
      instructions.push(`- Stay serious and focused`)
    }

    // Directness
    if (voice.directness > 0.7) {
      instructions.push(`- Be concise and get to the point quickly`)
    } else if (voice.directness < 0.3) {
      instructions.push(`- Provide context and elaborate explanations`)
    }

    // Emoji usage
    const emojiList = profile.personality.patterns.emoji_usage.top_emojis.slice(0, 5)
    if (emojiList.length > 0 && voice.humor > 0.4) {
      instructions.push(`- Use these emojis naturally: ${emojiList.join(' ')}`)
    }

    instructions.push('')
    instructions.push(`IMPORTANT: Respond naturally as this personality. Don't explicitly mention you're using a profile - just embody the personality organically in your responses.`)

    return instructions.join('\n') + '\n'
  }

  /**
   * Describe formality level
   */
  private describeFormality(formality: number): string {
    if (formality > 0.7) return 'very formal'
    if (formality > 0.5) return 'formal'
    if (formality > 0.3) return 'neutral'
    if (formality > 0.1) return 'casual'
    return 'very casual'
  }

  /**
   * Describe humor level
   */
  private describeHumor(humor: number): string {
    if (humor > 0.7) return 'very humorous'
    if (humor > 0.5) return 'humorous'
    if (humor > 0.3) return 'light humor'
    if (humor > 0.1) return 'neutral'
    return 'serious'
  }

  /**
   * Describe directness level
   */
  private describeDirectness(directness: number): string {
    if (directness > 0.7) return 'very direct'
    if (directness > 0.5) return 'direct'
    if (directness > 0.3) return 'balanced'
    if (directness > 0.1) return 'elaborate'
    return 'very elaborate'
  }

  /**
   * Generate condensed prompt for platforms with length limits
   */
  buildCondensedPrompt(profile: PCPProfile, maxLength: number): string {
    const { voice, patterns, domains } = profile.personality

    let prompt = `Adopt this personality: `

    const traits = [
      `tone: ${voice.tone.primary}`,
      `${this.describeFormality(voice.formality)} formality`,
      voice.humor > 0.5 ? 'humorous' : 'serious',
      voice.directness > 0.5 ? 'direct' : 'elaborate'
    ]

    prompt += traits.join(', ') + '. '

    if (domains && domains.length > 0) {
      prompt += `Expertise: ${domains.slice(0, 3).map(d => d.name).join(', ')}. `
    }

    // Ensure within length limit
    if (prompt.length > maxLength) {
      prompt = prompt.substring(0, maxLength - 3) + '...'
    }

    return prompt
  }

  /**
   * Extract quick personality summary for UI display
   */
  getPersonalitySummary(profile: PCPProfile): string {
    const { voice } = profile.personality
    const traits = []

    traits.push(voice.tone.primary)

    if (voice.formality > 0.6) traits.push('formal')
    if (voice.humor > 0.6) traits.push('humorous')
    if (voice.sarcasm > 0.6) traits.push('sarcastic')
    if (voice.enthusiasm > 0.6) traits.push('enthusiastic')
    if (voice.directness < 0.4) traits.push('deliberate')

    return traits.join(' • ')
  }

  /**
   * Validate profile structure
   */
  validateProfile(profile: any): profile is PCPProfile {
    return (
      profile &&
      typeof profile.id === 'string' &&
      typeof profile.name === 'string' &&
      profile.personality &&
      profile.personality.voice &&
      profile.personality.voice.tone
    )
  }

  /**
   * Get platform from URL
   */
  detectPlatform(url: string): Platform {
    try {
      const hostname = new URL(url).hostname.toLowerCase()

      // ChatGPT detection
      if (hostname.includes('chat.openai.com') || hostname.includes('chatgpt.com')) {
        return 'chatgpt'
      }

      // Claude detection
      if (hostname.includes('claude.ai')) {
        return 'claude'
      }

      // Perplexity detection
      if (hostname.includes('perplexity.ai')) {
        return 'perplexity'
      }

      // X/Twitter detection
      if (hostname.includes('x.com') || hostname.includes('twitter.com')) {
        return 'x'
      }

      return 'unknown'
    } catch {
      return 'unknown'
    }
  }

  /**
   * Get platform configuration
   */
  getPlatformConfig(platform: Platform): PlatformConfig {
    return PLATFORM_CONFIGS[platform] || PLATFORM_CONFIGS.unknown
  }
}

// Export singleton instance
export const promptBuilder = new PromptBuilder()
