import { CrystalRulesEngine } from '../rules'

/**
 * Safely emits a crystal-earning event.
 * Logs errors but never throws to prevent breaking core features.
 */
export async function awardCrystals(
  engine: CrystalRulesEngine,
  eventType: string,
  userId: string,
  metadata: Record<string, any> = {}
): Promise<boolean> {
  try {
    const result = await engine.emit(eventType, userId, metadata)
    return result.success
  } catch (error) {
    console.error(`[Crystal] Failed to award for event "${eventType}" to user "${userId}":`, error)
    return false
  }
}
