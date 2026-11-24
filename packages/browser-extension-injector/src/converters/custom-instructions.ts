// src/converters/custom-instructions.ts

import type { IdiomarkProfile, VoiceProfile } from '../types/profile'
import type { Platform } from '../types/platform'
import { PLATFORM_CONFIGS } from '../types/platform'

/**
 * Convert a Idiomark profile to platform-specific custom instructions.
 *
 * @param profile - The Idiomark profile to convert
 * @param platform - The target platform
 * @param splitFields - For ChatGPT, whether to return split fields [aboutYou, howToRespond]
 * @returns Single string for most platforms, or array of strings for split ChatGPT instructions
 */
export function idiomarkToCustomInstructions(
  profile: IdiomarkProfile,
  platform: Platform,
  splitFields: boolean = false
): string | string[] {
  const personality = profile.personality
  const config = PLATFORM_CONFIGS[platform]

  // Build "About You" section from domains and knowledge.topics
  const aboutYou = buildAboutYouSection(personality)

  // Build "How to Respond" section from voice, patterns, values
  const howToRespond = buildHowToRespondSection(personality)

  // For ChatGPT with split fields, return array
  // Each field has a 1500 character limit
  if (platform === 'chatgpt' && splitFields) {
    return [
      truncateToFit(aboutYou, 1500),
      truncateToFit(howToRespond, 1500)
    ]
  }

  // For ChatGPT combined format, use 3000 character limit (sum of both field limits)
  // For other platforms, use their configured max prompt length
  const maxLength = platform === 'chatgpt' ? 3000 : config.maxPromptLength

  // For all other platforms, combine into single string
  const combined = `${aboutYou}\n\n${howToRespond}`
  return truncateToFit(combined, maxLength)
}

/**
 * Build the "About You" section from domains and knowledge topics.
 */
function buildAboutYouSection(personality: IdiomarkProfile['personality']): string {
  const { domains, knowledge } = personality
  const parts: string[] = []

  // Domains
  if (domains.length > 0) {
    const domainList = domains
      .map(d => d.name)
      .join(', ')
    parts.push(`**Background**\nI have expertise in: ${domainList}.`)

    // Add examples if available
    const examples = domains
      .filter(d => d.examples && d.examples.length > 0)
      .flatMap(d => d.examples!)
    if (examples.length > 0) {
      parts.push(`\nExamples of my work: ${examples.slice(0, 3).join(', ')}`)
    }
  }

  // Knowledge topics
  if (knowledge.topics.primary.length > 0 || knowledge.topics.secondary?.length) {
    const primary = knowledge.topics.primary.join(', ')
    const secondary = knowledge.topics.secondary?.join(', ') || ''

    parts.push(`\n**Knowledge Areas**`)
    parts.push(`Primary expertise: ${primary}`)

    if (secondary) {
      parts.push(`Secondary knowledge: ${secondary}`)
    }
  }

  // Values
  if (personality.values.length > 0) {
    const valuesList = personality.values
      .map(v => v.name)
      .join(', ')
    parts.push(`\n**Core Values**\nI prioritize: ${valuesList}`)
  }

  return parts.join('\n') || 'I am here to assist you.'
}

/**
 * Build the "How to Respond" section from voice, patterns, and values.
 */
function buildHowToRespondSection(personality: IdiomarkProfile['personality']): string {
  const { voice, patterns, values } = personality
  const parts: string[] = []

  // Voice section
  parts.push(buildVoiceSection(voice))

  // Communication patterns
  if (patterns) {
    parts.push('\n**Communication Style**')

    // Sentence length guidance
    if (patterns.sentence_length) {
      const { mean, stddev } = patterns.sentence_length
      const minWords = Math.max(1, Math.floor(mean - stddev))
      const maxWords = Math.ceil(mean + stddev)
      const range = `${minWords}-${maxWords} words`
      parts.push(`- Keep sentences around ${range} on average`)
    }

    // Emoji usage
    const emojiFreq = patterns.emoji_usage?.frequency
    const topEmojis = patterns.emoji_usage?.top_emojis || []

    if (emojiFreq) {
      const freqDesc = typeof emojiFreq === 'number'
        ? describeEmojiFrequency(emojiFreq)
        : emojiFreq

      parts.push(`- Use emojis ${freqDesc}`)
      if (topEmojis.length > 0) {
        parts.push(`  Preferred emojis: ${topEmojis.join(' ')}`)
      }
    }

    // Punctuation style
    if (patterns.punctuation) {
      const punctParts: string[] = []

      if (patterns.punctuation.exclamation_frequency > 0.1) {
        punctParts.push('exclamation points for emphasis')
      }
      if (patterns.punctuation.question_frequency > 0.1) {
        punctParts.push('questions to engage')
      }

      if (punctParts.length > 0) {
        parts.push(`- Use ${punctParts.join(' and ')}`)
      }
    }
  }

  // Values-based behavior guidance
  if (values.length > 0) {
    const positiveValues = values
      .filter(v => v.sentiment === 'positive')
      .map(v => v.name)

    if (positiveValues.length > 0) {
      parts.push(`\n**Approach**`)
      parts.push(`- Embody these values: ${positiveValues.join(', ')}`)
    }
  }

  return parts.join('\n')
}

/**
 * Build voice section from voice profile.
 */
export function buildVoiceSection(voice: VoiceProfile): string {
  const parts: string[] = ['**Voice & Tone**']

  // Primary tone
  if (voice.tone?.primary) {
    parts.push(`- Use a ${voice.tone.primary} tone`)
    if (voice.tone.secondary) {
      parts.push(`  with occasional ${voice.tone.secondary} touches`)
    }
  }

  // Formality level
  if (voice.formality !== undefined) {
    parts.push(`- Be ${describeFormality(voice.formality)}`)
  }

  // Other voice characteristics
  const characteristics: string[] = []

  if (voice.humor > 0.5) {
    characteristics.push(voice.humor > 0.7 ? 'very humorous' : 'humorous')
  }
  if (voice.sarcasm > 0.5) {
    characteristics.push(voice.sarcasm > 0.7 ? 'frequently sarcastic' : 'occasionally sarcastic')
  }
  if (voice.enthusiasm > 0.6) {
    characteristics.push(voice.enthusiasm > 0.8 ? 'very enthusiastic' : 'enthusiastic')
  }
  if (voice.directness > 0.6) {
    characteristics.push('direct and straightforward')
  } else if (voice.directness < 0.4) {
    characteristics.push('gentle and considerate')
  }

  if (characteristics.length > 0) {
    parts.push(`- Be ${characteristics.join(', ')}`)
  }

  return parts.join('\n')
}

/**
 * Convert formality score (0-1) to descriptive text.
 */
export function describeFormality(formality: number): string {
  if (formality < 0.2) return 'very casual and colloquial'
  if (formality < 0.4) return 'casual and conversational'
  if (formality < 0.6) return 'neutral and balanced'
  if (formality < 0.8) return 'formal and professional'
  return 'very formal and academic'
}

/**
 * Convert emoji frequency to descriptive text.
 */
function describeEmojiFrequency(frequency: number): string {
  if (frequency < 0.1) return 'rarely'
  if (frequency < 0.3) return 'occasionally'
  if (frequency < 0.6) return 'moderately'
  return 'frequently'
}

/**
 * Truncate text to fit within max length, preserving sentence boundaries.
 */
function truncateToFit(text: string, maxLength: number): string {
  if (text.length <= maxLength) {
    return text
  }

  // Truncate at the last complete sentence before the limit
  const truncated = text.substring(0, maxLength - 3)
  const lastPeriod = truncated.lastIndexOf('.')
  const lastNewline = truncated.lastIndexOf('\n')
  const cutPoint = Math.max(lastPeriod, lastNewline)

  if (cutPoint > maxLength * 0.7) {
    return text.substring(0, cutPoint + 1).trim()
  }

  return truncated.trim() + '...'
}
