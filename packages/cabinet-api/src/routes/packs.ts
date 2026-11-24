/**
 * Packs Routes
 *
 * Endpoints for game developer personality packs.
 */

import { Hono } from 'hono'
import { allPersonalities, getByCategory, getCategories } from '@/personalities'
import type { PersonalityCategory } from '@/personalities/schema'
import type { PersonalityPack, GameDevProfile, EngineFormat } from '@idiomark/cabinet-sdk/types'
import { createError } from '../middleware/error'
import { categoryToId } from './specimens'

const app = new Hono()

/**
 * Generate dialogue patterns from personality
 */
function generateDialoguePatterns(profile: any): any[] {
  const patterns: any[] = []

  // Greeting patterns
  patterns.push({
    trigger: 'greeting',
    responses: [
      `Greetings. I am ${profile.name}, ${profile.title}.`,
      `Well met. What brings you to seek ${profile.name}?`,
    ],
    weight: 1.0,
  })

  // Farewell patterns
  patterns.push({
    trigger: 'farewell',
    responses: [
      `Until we meet again.`,
      `Go forth with wisdom.`,
    ],
    weight: 1.0,
  })

  // Expertise-based patterns
  profile.profile.expertise.forEach((exp: string, index: number) => {
    patterns.push({
      trigger: `ask_${exp.toLowerCase().replace(/\s+/g, '_')}`,
      responses: [
        `Ah, ${exp}. Let me share what I know...`,
        `In matters of ${exp}, consider this...`,
      ],
      weight: 0.8,
    })
  })

  return patterns
}

/**
 * Generate behavior traits from personality
 */
function generateBehaviorTraits(profile: any): any[] {
  const traits: any[] = []

  // Base traits from voice
  traits.push({
    name: 'wisdom',
    value: profile.fun.spiciness > 50 ? 0.6 : 0.8,
    description: 'Depth of knowledge and insight',
  })

  // Expertise-based traits
  profile.profile.expertise.forEach((exp: string) => {
    traits.push({
      name: exp.toLowerCase().replace(/\s+/g, '_'),
      value: 0.85 + Math.random() * 0.15,
      description: `Expertise in ${exp}`,
    })
  })

  return traits
}

/**
 * Generate relationship modifiers
 */
function generateRelationshipModifiers(category: PersonalityCategory): any[] {
  const modifiers: any[] = []

  // Add category-based relationship modifiers
  // These are simplified; in production, this would be more sophisticated
  const categoryId = categoryToId(category)

  if (categoryId === 'greek-pantheon') {
    modifiers.push({
      targetCategory: 'titan',
      modifier: -0.5,
      reason: 'Ancient rivalry',
    })
    modifiers.push({
      targetCategory: 'hero',
      modifier: 0.3,
      reason: 'Favors brave mortals',
    })
  }

  return modifiers
}

/**
 * Convert personality to game dev profile
 */
function toGameDevProfile(profile: any): GameDevProfile {
  return {
    specimenId: profile.id,
    dialoguePatterns: generateDialoguePatterns(profile),
    behaviorTraits: generateBehaviorTraits(profile),
    relationshipModifiers: generateRelationshipModifiers(profile.category),
    voiceConfig: {
      pitch: 1.0,
      speed: 0.9,
      style: 'neutral',
    },
    knowledgeDomains: profile.profile.expertise,
  }
}

/**
 * Generate pack from category
 */
function generatePack(category: PersonalityCategory): PersonalityPack {
  const profiles = getByCategory(allPersonalities, category)
  const categoryId = categoryToId(category)

  return {
    id: `${categoryId}-v1`,
    name: `${category} Pack`,
    category: categoryId,
    description: `NPC personalities from ${category}`,
    specimens: profiles.map(toGameDevProfile),
    version: '1.0.0',
    engineFormats: ['unity', 'unreal', 'godot', 'generic'] as EngineFormat[],
    createdAt: new Date().toISOString(),
  }
}

/**
 * GET /packs - List available packs
 */
app.get('/', (c) => {
  const engine = c.req.query('engine') as EngineFormat | undefined
  const category = c.req.query('category')

  const categories = getCategories(allPersonalities)

  let packs: PersonalityPack[] = categories.map(generatePack)

  // Filter by category if provided
  if (category) {
    packs = packs.filter(p => p.category === category)
  }

  // Filter by engine if provided
  if (engine) {
    packs = packs.filter(p => p.engineFormats.includes(engine))
  }

  return c.json({ data: packs })
})

/**
 * GET /packs/:packId - Get pack details
 */
app.get('/:packId', (c) => {
  const packId = c.req.param('packId')

  // Extract category from pack ID (e.g., "greek-pantheon-v1" -> "greek-pantheon")
  const categoryId = packId.replace(/-v\d+$/, '')

  const categories = getCategories(allPersonalities)
  const matchedCategory = categories.find(
    cat => categoryToId(cat) === categoryId
  )

  if (!matchedCategory) {
    throw createError('PACK_NOT_FOUND', `Pack not found: ${packId}`, { packId })
  }

  const pack = generatePack(matchedCategory)
  pack.id = packId // Preserve requested ID

  return c.json(pack)
})

/**
 * GET /packs/:packId/download - Download pack
 */
app.get('/:packId/download', (c) => {
  const packId = c.req.param('packId')
  const format = c.req.query('format') as EngineFormat

  if (!format || !['unity', 'unreal', 'godot', 'generic'].includes(format)) {
    throw createError('INVALID_REQUEST', 'Valid format required: unity, unreal, godot, or generic')
  }

  // Extract category from pack ID
  const categoryId = packId.replace(/-v\d+$/, '')

  const categories = getCategories(allPersonalities)
  const matchedCategory = categories.find(
    cat => categoryToId(cat) === categoryId
  )

  if (!matchedCategory) {
    throw createError('PACK_NOT_FOUND', `Pack not found: ${packId}`, { packId })
  }

  const pack = generatePack(matchedCategory)

  // For generic format, return JSON directly
  if (format === 'generic') {
    return c.json(pack)
  }

  // For other formats, return JSON with format-specific structure
  // In production, this would generate actual zip files
  return c.json({
    ...pack,
    format,
    downloadUrl: `https://api.cabinet.idiomarkprotocol.com/downloads/${packId}/${format}.zip`,
    message: `In production, this would return a ${format} package`,
  })
})

export { app as packsRoutes }
