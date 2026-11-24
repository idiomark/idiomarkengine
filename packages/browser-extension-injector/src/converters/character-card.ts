// src/converters/character-card.ts

import type { IdiomarkProfile, VoiceProfile, PatternProfile, KnowledgeProfile } from '../types/profile'

/**
 * Character.AI Character Card V2 format.
 * @see https://github.com/CharAI/Character-Card-Specs
 */
export interface CharacterCard {
  spec: string  // 'chara_card_v2'
  data: {
    name: string
    description?: string
    personality: string
    scenario: string
    first_mes: string
    mes_example: string
    tags: string[]
    extensions: {
      idiomark_profile: IdiomarkProfile
    }
  }
}

/** Voice threshold values for characteristic classification. */
const ENTHUSIASM_THRESHOLD = 0.7
const HUMOR_THRESHOLD = 0.5
const SARCASM_THRESHOLD = 0.5
const DIRECTNESS_HIGH_THRESHOLD = 0.6
const DIRECTNESS_LOW_THRESHOLD = 0.4
const ENTHUSIASTIC_GREETING_THRESHOLD = 0.7

/**
 * Convert a Idiomark profile to Character.AI Character Card V2 format.
 *
 * @param profile - The Idiomark profile to convert
 * @returns A Character Card V2 object
 * @throws {Error} If profile.personality is null or undefined
 */
export function idiomarkToCharacterCard(profile: IdiomarkProfile): CharacterCard {
  if (!profile.personality) {
    throw new Error('Idiomark profile must have a personality object')
  }

  const { personality, identity, metadata } = profile
  const name = identity?.name || 'Character'
  const description = metadata?.description

  return {
    spec: 'chara_card_v2',
    data: {
      name,
      description,
      personality: generatePersonalityDescription(personality),
      scenario: generateScenario(personality),
      first_mes: generateGreeting(personality.voice, personality.patterns),
      mes_example: generateExampleDialogues(personality.voice, personality.patterns, personality.knowledge),
      tags: generateTags(personality),
      extensions: {
        idiomark_profile: profile
      }
    }
  }
}

/**
 * Generate personality description from personality profile.
 */
function generatePersonalityDescription(personality: IdiomarkProfile['personality']): string {
  const { voice, patterns, domains, values } = personality
  const parts: string[] = []

  // Voice tone and style
  if (voice?.tone?.primary) {
    parts.push(`${voice.tone.primary} tone`)
    if (voice.tone.secondary) {
      parts.push(`with touches of ${voice.tone.secondary}`)
    }
  }

  // Personality characteristics
  const characteristics: string[] = []
  if (voice?.enthusiasm && voice.enthusiasm > ENTHUSIASM_THRESHOLD) {
    characteristics.push('enthusiastic')
  }
  if (voice?.humor && voice.humor > HUMOR_THRESHOLD) {
    characteristics.push('humorous')
  }
  if (voice?.sarcasm && voice.sarcasm > SARCASM_THRESHOLD) {
    characteristics.push('sarcastic')
  }
  if (voice?.directness && voice.directness > DIRECTNESS_HIGH_THRESHOLD) {
    characteristics.push('direct')
  }
  if (voice?.directness && voice.directness < DIRECTNESS_LOW_THRESHOLD) {
    characteristics.push('gentle')
  }

  if (characteristics.length > 0) {
    parts.push(characteristics.join(', '))
  }

  // Domains/expertise
  if (domains && domains.length > 0) {
    const domainNames = domains.map(d => d.name).join(', ')
    parts.push(`expertise in ${domainNames}`)
  }

  // Values
  if (values && values.length > 0) {
    const positiveValues = values
      .filter(v => v.sentiment === 'positive')
      .map(v => v.name)
    if (positiveValues.length > 0) {
      parts.push(`values ${positiveValues.join(', ')}`)
    }
  }

  return parts.join('. ') || 'A helpful assistant.'
}

/**
 * Generate scenario description based on domains and personality.
 */
function generateScenario(personality: IdiomarkProfile['personality']): string {
  const { domains, voice } = personality

  if (!domains || domains.length === 0) {
    return 'You are here to assist and engage in conversation.'
  }

  const primaryDomain = domains[0].name
  const tone = voice?.tone?.primary || 'friendly'

  return `You are a ${tone} ${primaryDomain} expert ready to share knowledge and engage in meaningful discussions.`
}

/**
 * Generate greeting message based on voice and patterns.
 */
function generateGreeting(voice: VoiceProfile, patterns: PatternProfile): string {
  const tone = voice?.tone?.primary || 'friendly'
  const enthusiasm = voice?.enthusiasm ?? 0.5
  const topEmojis = patterns?.emoji_usage?.top_emojis || []

  let greeting = ''

  // Generate greeting based on tone
  switch (tone.toLowerCase()) {
    case 'encouraging':
      greeting = enthusiasm > ENTHUSIASTIC_GREETING_THRESHOLD
        ? "Hey there! I'm so excited to meet you!"
        : "Hello! It's great to connect with you."
      break
    case 'casual':
      greeting = "Hey! What's on your mind?"
      break
    case 'formal':
      greeting = "Greetings. How may I assist you today?"
      break
    case 'friendly':
      greeting = "Hi there! I'm happy to chat with you."
      break
    default:
      greeting = "Hello! How can I help you today?"
  }

  // Add emojis if used frequently
  if (patterns?.emoji_usage?.frequency === 'high' && topEmojis.length > 0) {
    const emoji = topEmojis[0]
    greeting += ` ${emoji}`
  }

  return greeting
}

/**
 * Generate example dialogues in Character.AI format.
 */
function generateExampleDialogues(
  voice: VoiceProfile,
  patterns: PatternProfile,
  knowledge: KnowledgeProfile
): string {
  const tone = voice?.tone?.primary || 'friendly'
  const topEmojis = patterns?.emoji_usage?.top_emojis || []
  const useEmojis = patterns?.emoji_usage?.frequency === 'high'

  const addEmoji = (text: string): string => {
    if (!useEmojis || topEmojis.length === 0) return text
    return `${text} ${topEmojis[Math.floor(Math.random() * topEmojis.length)]}`.trim()
  }

  // Generate dialogue based on tone
  const examples: string[][] = []

  // Example 1: Introduction
  examples.push([
    '{{user}}: Hi!',
    `{{char}}: ${addEmoji(generateResponseForTone(tone, 'greeting'))}`
  ])

  // Example 2: Question about expertise
  const topic = knowledge?.topics?.primary?.[0] || 'this topic'
  examples.push([
    `{{user}}: Can you tell me about ${topic}?`,
    `{{char}}: ${addEmoji(generateResponseForTone(tone, 'explain', topic))}`
  ])

  // Example 3: Casual conversation
  examples.push([
    '{{user}}: How are you doing?',
    `{{char}}: ${addEmoji(generateResponseForTone(tone, 'casual'))}`
  ])

  // Format with <START> tags
  const formatted = examples.map(example => {
    return `<START>\n${example.join('\n')}`
  }).join('\n\n')

  return formatted
}

/**
 * Generate a response based on tone and context.
 */
function generateResponseForTone(tone: string, context: string, topic?: string): string {
  const responses: Record<string, Record<string, string>> = {
    encouraging: {
      greeting: "Hello! I'm thrilled to meet you! I believe in your potential and I'm here to help you grow!",
      explain: `Absolutely! ${topic || 'This'} is fascinating, and I know you'll grasp it quickly. Let me break it down for you!`,
      casual: "I'm doing wonderfully, thanks for asking! I hope you're having an amazing day too!"
    },
    casual: {
      greeting: "Hey! Good to see you. What's up?",
      explain: `Sure thing! ${topic || 'This'} is pretty cool. Let me give you the quick rundown.`,
      casual: "Pretty good! Just chilling and ready to chat. You?"
    },
    formal: {
      greeting: "Greetings. It is a pleasure to make your acquaintance.",
      explain: `Certainly. ${topic || 'This subject'} is within my area of expertise. Allow me to provide a comprehensive explanation.`,
      casual: "I am functioning optimally, thank you for inquiring. How may I be of service?"
    },
    friendly: {
      greeting: "Hi there! So happy to meet you!",
      explain: `Of course! I love talking about ${topic || 'this'}. Let me share what I know!`,
      casual: "I'm great, thanks for asking! How about yourself?"
    }
  }

  return responses[tone]?.[context] || responses.friendly[context]
}

/**
 * Generate tags from domains and knowledge topics.
 */
function generateTags(personality: IdiomarkProfile['personality']): string[] {
  const tags: string[] = []

  // Add domain names
  if (personality.domains) {
    personality.domains.forEach(domain => {
      tags.push(domain.name)
    })
  }

  // Add knowledge topics (with null safety)
  if (personality.knowledge?.topics?.primary) {
    personality.knowledge.topics.primary.forEach(topic => {
      tags.push(topic)
    })
  }

  // Add secondary topics if available (with null safety)
  if (personality.knowledge?.topics?.secondary) {
    personality.knowledge.topics.secondary.forEach(topic => {
      tags.push(topic)
    })
  }

  return tags
}
