/**
 * Idiomark Versioning - 3-Way Merge Engine
 *
 * Merge Idiomark file changes with conflict detection
 */

import type {
  MergeResult,
  MergeStrategy,
  MergeConflict,
  IdiomarkFileContent,
  Commit
} from '../types.js'

// ============================================================================
// Merge Engine
// ============================================================================

/**
 * Three-way merge engine for Idiomark files
 */
export class MergeEngine {
  /**
   * Perform a three-way merge
   */
  async merge(
    base: IdiomarkFileContent,
    ours: IdiomarkFileContent,
    theirs: IdiomarkFileContent,
    strategy: MergeStrategy = 'auto'
  ): Promise<MergeResult> {
    const conflicts: MergeConflict[] = []

    // Merge metadata
    const metadataConflicts = this.mergeMetadata(
      base.metadata || {},
      ours.metadata || {},
      theirs.metadata || {},
      strategy
    )
    conflicts.push(...metadataConflicts)

    // Merge personality sections
    const personalityConflicts = this.mergePersonality(
      base.personality || {},
      ours.personality || {},
      theirs.personality || {},
      strategy
    )
    conflicts.push(...personalityConflicts)

    const success = conflicts.length === 0 || strategy !== 'manual'

    // Count commits merged (estimate)
    const commitsMerged = 1

    return {
      success,
      strategy,
      conflicts,
      commitsMerged
    }
  }

  /**
   * Merge two commit histories
   */
  async mergeCommits(
    baseCommit: Commit,
    ourCommit: Commit,
    theirCommit: Commit,
    strategy: MergeStrategy = 'auto'
  ): Promise<MergeResult> {
    if (!baseCommit.file.content || !ourCommit.file.content || !theirCommit.file.content) {
      return {
        success: false,
        strategy,
        conflicts: [{
          type: 'content',
          path: 'file',
          ours: ourCommit.file,
          theirs: theirCommit.file,
          base: baseCommit.file
        }],
        commitsMerged: 0
      }
    }

    return await this.merge(
      baseCommit.file.content,
      ourCommit.file.content,
      theirCommit.file.content,
      strategy
    )
  }

  /**
   * Detect conflicts between two versions
   */
  async detectConflicts(
    ours: IdiomarkFileContent,
    theirs: IdiomarkFileContent,
    base?: IdiomarkFileContent
  ): Promise<MergeConflict[]> {
    const conflicts: MergeConflict[] = []
    const baseContent = base || this.createEmptyBase()

    // Check metadata conflicts
    const metadataConflicts = this.detectMetadataConflicts(
      baseContent.metadata || {},
      ours.metadata || {},
      theirs.metadata || {}
    )
    conflicts.push(...metadataConflicts)

    // Check personality conflicts
    const personalityConflicts = this.detectPersonalityConflicts(
      baseContent.personality || {},
      ours.personality || {},
      theirs.personality || {}
    )
    conflicts.push(...personalityConflicts)

    return conflicts
  }

  /**
   * Resolve a conflict
   */
  async resolveConflict(
    conflict: MergeConflict,
    resolution: 'ours' | 'theirs' | 'custom',
    customValue?: unknown
  ): Promise<unknown> {
    switch (resolution) {
      case 'ours':
        return conflict.ours

      case 'theirs':
        return conflict.theirs

      case 'custom':
        if (customValue === undefined) {
          throw new Error('Custom value required for custom resolution')
        }
        return customValue

      default:
        throw new Error(`Invalid resolution: ${resolution}`)
    }
  }

  /**
   * Auto-resolve conflicts
   */
  async autoResolve(
    conflicts: MergeConflict[],
    strategy: MergeStrategy
  ): Promise<{ resolved: MergeConflict[]; remaining: MergeConflict[] }> {
    const resolved: MergeConflict[] = []
    const remaining: MergeConflict[] = []

    for (const conflict of conflicts) {
      const resolution = this.autoResolveConflict(conflict, strategy)

      if (resolution !== undefined) {
        conflict.resolution = resolution
        resolved.push(conflict)
      } else {
        remaining.push(conflict)
      }
    }

    return { resolved, remaining }
  }

  // ========================================================================
  // Private Methods
  // ========================================================================

  private mergeMetadata(
    base: Record<string, unknown>,
    ours: Record<string, unknown>,
    theirs: Record<string, unknown>,
    strategy: MergeStrategy
  ): MergeConflict[] {
    const conflicts: MergeConflict[] = []

    const allKeys = new Set([
      ...Object.keys(base),
      ...Object.keys(ours),
      ...Object.keys(theirs)
    ])

    for (const key of allKeys) {
      const baseValue = base[key]
      const ourValue = ours[key]
      const theirValue = theirs[key]

      // Key doesn't exist in base - both added it
      if (!(key in base)) {
        if (key in ours && key in theirs) {
          // Both added the same key
          if (JSON.stringify(ourValue) !== JSON.stringify(theirValue)) {
            // Different values - conflict
            if (strategy === 'manual') {
              conflicts.push({
                type: 'metadata',
                path: `metadata.${key}`,
                ours: ourValue,
                theirs: theirValue,
                base: undefined
              })
            }
          }
        }
        continue
      }

      // Key was deleted by one, modified by other
      if (!(key in ours) && key in theirs && theirs[key] !== baseValue) {
        conflicts.push({
          type: 'metadata',
          path: `metadata.${key}`,
          ours: undefined,
          theirs: theirValue,
          base: baseValue
        })
        continue
      }

      if (key in ours && !(key in theirs) && ours[key] !== baseValue) {
        conflicts.push({
          type: 'metadata',
          path: `metadata.${key}`,
          ours: ourValue,
          theirs: undefined,
          base: baseValue
        })
        continue
      }

      // Both modified the same key
      if (key in ours && key in theirs) {
        const ourJson = JSON.stringify(ourValue)
        const theirJson = JSON.stringify(theirValue)
        const baseJson = JSON.stringify(baseValue)

        // Both changed to the same value - no conflict
        if (ourJson === theirJson) {
          continue
        }

        // We changed it, they didn't
        if (ourJson !== baseJson && theirJson === baseJson) {
          continue // Take our change
        }

        // They changed it, we didn't
        if (ourJson === baseJson && theirJson !== baseJson) {
          continue // Take their change
        }

        // Both changed to different values - conflict
        if (strategy === 'manual') {
          conflicts.push({
            type: 'metadata',
            path: `metadata.${key}`,
            ours: ourValue,
            theirs: theirValue,
            base: baseValue
          })
        }
      }
    }

    return conflicts
  }

  private mergePersonality(
    base: any,
    ours: any,
    theirs: any,
    strategy: MergeStrategy
  ): MergeConflict[] {
    const conflicts: MergeConflict[] = []

    // Merge voice
    const voiceConflicts = this.mergeVoiceSection(base.voice, ours.voice, theirs.voice, strategy)
    conflicts.push(...voiceConflicts)

    // Merge patterns
    const patternsConflicts = this.mergePatternsSection(base.patterns, ours.patterns, theirs.patterns, strategy)
    conflicts.push(...patternsConflicts)

    // Merge domains (array)
    const domainsConflicts = this.mergeDomainsSection(base.domains, ours.domains, theirs.domains, strategy)
    conflicts.push(...domainsConflicts)

    // Merge values (array)
    const valuesConflicts = this.mergeValuesSection(base.values, ours.values, theirs.values, strategy)
    conflicts.push(...valuesConflicts)

    return conflicts
  }

  private mergeVoiceSection(base: any, ours: any, theirs: any, strategy: MergeStrategy): MergeConflict[] {
    const conflicts: MergeConflict[] = []

    const sections = ['tone', 'style', 'vocabulary']

    for (const section of sections) {
      const baseSection = base?.[section] || {}
      const ourSection = ours?.[section] || {}
      const theirSection = theirs?.[section] || {}

      const allKeys = new Set([
        ...Object.keys(baseSection),
        ...Object.keys(ourSection),
        ...Object.keys(theirSection)
      ])

      for (const key of allKeys) {
        const baseValue = baseSection[key]
        const ourValue = ourSection[key]
        const theirValue = theirSection[key]

        // Both modified same key to different values
        if (key in ourSection && key in theirSection) {
          if (JSON.stringify(ourValue) !== JSON.stringify(theirValue)) {
            const baseJson = JSON.stringify(baseValue)
            const ourJson = JSON.stringify(ourValue)
            const theirJson = JSON.stringify(theirValue)

            // Both changed from base
            if (ourJson !== baseJson && theirJson !== baseJson && strategy === 'manual') {
              conflicts.push({
                type: 'personality',
                path: `personality.voice.${section}.${key}`,
                ours: ourValue,
                theirs: theirValue,
                base: baseValue
              })
            }
          }
        }
      }
    }

    return conflicts
  }

  private mergePatternsSection(base: any, ours: any, theirs: any, strategy: MergeStrategy): MergeConflict[] {
    const conflicts: MergeConflict[] = []

    const basePatterns = base || {}
    const ourPatterns = ours || {}
    const theirPatterns = theirs || {}

    const allKeys = new Set([
      ...Object.keys(basePatterns),
      ...Object.keys(ourPatterns),
      ...Object.keys(theirPatterns)
    ])

    for (const key of allKeys) {
      const baseValue = basePatterns[key]
      const ourValue = ourPatterns[key]
      const theirValue = theirPatterns[key]

      // Both modified same pattern
      if (key in ourPatterns && key in theirPatterns) {
        if (JSON.stringify(ourValue) !== JSON.stringify(theirValue)) {
          const baseJson = JSON.stringify(baseValue)
          const ourJson = JSON.stringify(ourValue)
          const theirJson = JSON.stringify(theirValue)

          // Both changed from base
          if (ourJson !== baseJson && theirJson !== baseJson && strategy === 'manual') {
            conflicts.push({
              type: 'personality',
              path: `personality.patterns.${key}`,
              ours: ourValue,
              theirs: theirValue,
              base: baseValue
            })
          }
        }
      }
    }

    return conflicts
  }

  private mergeDomainsSection(base: any[], ours: any[], theirs: any[], strategy: MergeStrategy): MergeConflict[] {
    const conflicts: MergeConflict[] = []

    const baseMap = new Map((base || []).map((d: any) => [d.name, d]))
    const ourMap = new Map((ours || []).map((d: any) => [d.name, d]))
    const theirMap = new Map((theirs || []).map((d: any) => [d.name, d]))

    const allNames = new Set([...baseMap.keys(), ...ourMap.keys(), ...theirMap.keys()])

    for (const name of allNames) {
      const baseDomain = baseMap.get(name)
      const ourDomain = ourMap.get(name)
      const theirDomain = theirMap.get(name)

      // Both modified same domain
      if (ourDomain && theirDomain && baseDomain) {
        if (ourDomain.confidence !== theirDomain.confidence) {
          // Both changed confidence from base
          if (
            ourDomain.confidence !== baseDomain.confidence &&
            theirDomain.confidence !== baseDomain.confidence &&
            strategy === 'manual'
          ) {
            conflicts.push({
              type: 'personality',
              path: `personality.domains.${name}`,
              ours: ourDomain,
              theirs: theirDomain,
              base: baseDomain
            })
          }
        }
      }
    }

    return conflicts
  }

  private mergeValuesSection(base: any[], ours: any[], theirs: any[], strategy: MergeStrategy): MergeConflict[] {
    const conflicts: MergeConflict[] = []

    const baseMap = new Map((base || []).map((v: any) => [v.name, v]))
    const ourMap = new Map((ours || []).map((v: any) => [v.name, v]))
    const theirMap = new Map((theirs || []).map((v: any) => [v.name, v]))

    const allNames = new Set([...baseMap.keys(), ...ourMap.keys(), ...theirMap.keys()])

    for (const name of allNames) {
      const baseValue = baseMap.get(name)
      const ourValue = ourMap.get(name)
      const theirValue = theirMap.get(name)

      // Both modified same value
      if (ourValue && theirValue && baseValue) {
        const ourChanged = ourValue.sentiment !== baseValue.sentiment || ourValue.confidence !== baseValue.confidence
        const theirChanged = theirValue.sentiment !== baseValue.sentiment || theirValue.confidence !== baseValue.confidence

        if (ourChanged && theirChanged && strategy === 'manual') {
          conflicts.push({
            type: 'personality',
            path: `personality.values.${name}`,
            ours: ourValue,
            theirs: theirValue,
            base: baseValue
          })
        }
      }
    }

    return conflicts
  }

  private detectMetadataConflicts(
    base: Record<string, unknown>,
    ours: Record<string, unknown>,
    theirs: Record<string, unknown>
  ): MergeConflict[] {
    return this.mergeMetadata(base, ours, theirs, 'manual')
  }

  private detectPersonalityConflicts(base: any, ours: any, theirs: any): MergeConflict[] {
    return this.mergePersonality(base, ours, theirs, 'manual')
  }

  private autoResolveConflict(conflict: MergeConflict, strategy: MergeStrategy): 'ours' | 'theirs' | undefined {
    switch (strategy) {
      case 'ours':
        return 'ours'

      case 'theirs':
        return 'theirs'

      case 'union':
        // For union strategy, prefer ours if available
        return conflict.ours !== undefined ? 'ours' : 'theirs'

      case 'auto':
        // Auto-resolve: prefer the change with more content
        const ourSize = JSON.stringify(conflict.ours).length
        const theirSize = JSON.stringify(conflict.theirs).length

        if (theirSize > ourSize * 1.5) {
          return 'theirs'
        }
        return 'ours'

      case 'manual':
        return undefined

      default:
        return undefined
    }
  }

  private createEmptyBase(): IdiomarkFileContent {
    return {
      idiomark: '1.0.0',
      created: new Date().toISOString(),
      updated: new Date().toISOString(),
      metadata: {},
      personality: {}
    }
  }
}

// ============================================================================
// Merge Result Builder
// ============================================================================

/**
 * Helper to build merge results with resolved content
 */
export class MergeResultBuilder {
  private resolvedContent: IdiomarkFileContent
  private appliedResolutions: Map<string, 'ours' | 'theirs' | 'custom'> = new Map()

  constructor(baseContent: IdiomarkFileContent) {
    this.resolvedContent = JSON.parse(JSON.stringify(baseContent))
  }

  /**
   * Apply a resolution
   */
  applyResolution(path: string, resolution: 'ours' | 'theirs' | 'custom', value?: unknown): void {
    this.appliedResolutions.set(path, resolution)

    const pathParts = path.split('.')
    let current: any = this.resolvedContent

    for (let i = 0; i < pathParts.length - 1; i++) {
      const part = pathParts[i]

      if (!current[part]) {
        current[part] = {}
      }

      current = current[part]
    }

    const lastPart = pathParts[pathParts.length - 1]

    if (resolution === 'custom' && value !== undefined) {
      current[lastPart] = value
    } else if (resolution === 'ours') {
      // Value already applied via merge
    } else if (resolution === 'theirs') {
      // Value already applied via merge
    }
  }

  /**
   * Get the resolved content
   */
  getResolvedContent(): IdiomarkFileContent {
    return this.resolvedContent
  }

  /**
   * Get applied resolutions
   */
  getAppliedResolutions(): Map<string, 'ours' | 'theirs' | 'custom'> {
    return this.appliedResolutions
  }

  /**
   * Get resolution summary
   */
  getResolutionSummary(): {
    ours: number
    theirs: number
    custom: number
  } {
    let ours = 0
    let theirs = 0
    let custom = 0

    for (const resolution of this.appliedResolutions.values()) {
      if (resolution === 'ours') ours++
      else if (resolution === 'theirs') theirs++
      else if (resolution === 'custom') custom++
    }

    return { ours, theirs, custom }
  }
}

// ============================================================================
// Factory Functions
// ============================================================================

/**
 * Create a merge engine
 */
export function createMergeEngine(): MergeEngine {
  return new MergeEngine()
}

/**
 * Create a merge result builder
 */
export function createMergeResultBuilder(baseContent: IdiomarkFileContent): MergeResultBuilder {
  return new MergeResultBuilder(baseContent)
}
