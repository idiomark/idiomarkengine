import type { IdiomarkFile } from '@idiomark/core'
import { IdiomarkValidator, loadIdiomarkFile } from '@idiomark/core'
import { db } from '../../db'
import { users } from '../../db/schema'
import { eq } from 'drizzle-orm'

export interface AuthResult {
  success: boolean
  user?: {
    id: string
    pcp_id: string
    pcp_file: IdiomarkFile
    trust_score: number
  }
  error?: string
}

/**
 * Authenticate user by PCP ID (fetch from public URL or validate pasted file)
 */
export async function authenticateByPCPID(pcpInput: string): Promise<AuthResult> {
  let pcpFile: IdiomarkFile

  try {
    // Try to load as PCP ID (fetch from public sources)
    if (pcpInput.startsWith('pcp_')) {
      // For now, we'll expect PCP files to be stored locally
      // In production, this would fetch from a public URL or CDN
      const loadResult = await loadIdiomarkFile(`./data/pcp/${pcpInput}.json`, { validate: false })
      if (!loadResult) {
        return { success: false, error: 'PCP file not found' }
      }
      pcpFile = loadResult.file
    } else if (pcpInput.startsWith('http://') || pcpInput.startsWith('https://')) {
      // TODO: Implement URL fetching
      return { success: false, error: 'URL fetching not yet implemented' }
    } else {
      // Try parsing as JSON
      try {
        pcpFile = JSON.parse(pcpInput)
      } catch {
        return { success: false, error: 'Invalid PCP format' }
      }
    }

    // Validate PCP structure
    const validator = new IdiomarkValidator({ strict: false })
    const validation = await validator.validate(pcpFile)
    if (!validation.valid) {
      return { success: false, error: validation.errors.map(e => e.message).join(', ') }
    }
  } catch (error) {
    return { success: false, error: `Failed to load PCP: ${error}` }
  }

  // Check if user exists
  const existing = await db.select().from(users).where(eq(users.pcp_id, pcpFile.id)).limit(1)

  if (existing.length > 0) {
    const user = existing[0]
    await db.update(users).set({
      last_active: new Date()
    }).where(eq(users.pcp_id, pcpFile.id))

    return {
      success: true,
      user: {
        id: user.id,
        pcp_id: user.pcp_id,
        pcp_file: user.pcp_file as IdiomarkFile,
        trust_score: Number(user.trust_score)
      }
    }
  }

  // Create new user
  const trustScore = calculateTrustScore(pcpFile)
  const [newUser] = await db.insert(users).values({
    pcp_id: pcpFile.id,
    pcp_file: pcpFile,
    pcp_version: pcpFile.pcp,
    trust_score: trustScore.toString(),
    pcp_raw: pcpFile,
    moderation_flags: []
  }).returning()

  return {
    success: true,
    user: {
      id: newUser.id,
      pcp_id: newUser.pcp_id,
      pcp_file: newUser.pcp_file as IdiomarkFile,
      trust_score: Number(newUser.trust_score)
    }
  }
}

function calculateTrustScore(pcp: IdiomarkFile): number {
  let score = 0.5

  const sources = pcp.metadata?.entity?.sources || []
  if (sources.includes('github')) score += 0.1
  if (sources.includes('twitter')) score += 0.05

  const sampleSize = pcp.metadata?.extraction?.sample_size || 0
  if (sampleSize > 1000) score += 0.1
  if (sampleSize > 5000) score += 0.15

  return Math.min(Math.max(score, 0), 1)
}
