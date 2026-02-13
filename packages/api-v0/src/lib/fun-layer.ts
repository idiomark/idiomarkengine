import type { Personality } from '@pcp/core'
import { generateRoast, generateSpicinessLevel } from './roasts'
import { generateFunFacts, type ExtractionStats } from './fun-facts'

export interface FunLayer {
  roast: string
  facts: string[]
  spiciness: number
}

export function generateFunLayer(
  personality: Personality,
  stats: ExtractionStats
): FunLayer {
  return {
    roast: generateRoast(personality),
    facts: generateFunFacts(personality, stats),
    spiciness: generateSpicinessLevel(personality)
  }
}
