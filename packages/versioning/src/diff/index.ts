/**
 * Idiomark Versioning - Diff Generation
 *
 * Generate diffs between Idiomark file versions
 */

import type {
  Diff,
  DiffFormat,
  DiffSummary,
  FileChange,
  IdiomarkFileContent,
  MetadataChange,
  PersonalityChange,
  DomainChange,
  ValueChange
} from '../types.js'

// ============================================================================
// Diff Generator
// ============================================================================

/**
 * Diff generator for Idiomark files
 */
export class DiffGenerator {
  /**
   * Generate a diff between two Idiomark files
   */
  async generateDiff(
    fromContent: IdiomarkFileContent | null,
    toContent: IdiomarkFileContent | null,
    options: DiffOptions = {}
  ): Promise<Diff> {
    const format = options.format || 'json'
    const fromSha = options.fromSha || 'unknown'
    const toSha = options.toSha || 'unknown'

    const changes: FileChange[] = []

    // Handle deletion
    if (fromContent && !toContent) {
      changes.push({
        type: 'deleted',
        path: this.getFilePath(fromContent),
        oldContent: fromContent,
        unifiedDiff: this.generateUnifiedDiff(fromContent, null),
        jsonPatch: this.generateDeletePatch(fromContent)
      })

      return {
        fromSha,
        toSha,
        format,
        changes,
        summary: this.calculateSummary(changes),
        timestamp: new Date()
      }
    }

    // Handle addition
    if (!fromContent && toContent) {
      changes.push({
        type: 'added',
        path: this.getFilePath(toContent),
        newContent: toContent,
        unifiedDiff: this.generateUnifiedDiff(null, toContent),
        jsonPatch: this.generateAddPatch(toContent)
      })

      return {
        fromSha,
        toSha,
        format,
        changes,
        summary: this.calculateSummary(changes),
        timestamp: new Date()
      }
    }

    // Handle modification
    if (fromContent && toContent) {
      const fileChanges = this.detectChanges(fromContent, toContent)

      if (fileChanges.hasChanges) {
        changes.push({
          type: 'modified',
          path: this.getFilePath(toContent),
          oldContent: fromContent,
          newContent: toContent,
          unifiedDiff: this.generateUnifiedDiff(fromContent, toContent),
          jsonPatch: this.generateModifyPatch(fromContent, toContent)
        })
      }

      return {
        fromSha,
        toSha,
        format,
        changes,
        summary: this.calculateSummary(changes),
        timestamp: new Date()
      }
    }

    // No changes
    return {
      fromSha,
      toSha,
      format,
      changes: [],
      summary: {
        filesChanged: 0,
        additions: 0,
        deletions: 0,
        modifications: 0
      },
      timestamp: new Date()
    }
  }

  /**
   * Generate JSON Patch (RFC 6902)
   */
  generateJSONPatch(
    fromContent: IdiomarkFileContent,
    toContent: IdiomarkFileContent
  ): FileChange['jsonPatch'] {
    const patch: FileChange['jsonPatch'] = []

    // Compare metadata
    const metadataChanges = this.compareMetadata(
      fromContent.metadata || {},
      toContent.metadata || {}
    )

    for (const op of metadataChanges) {
      patch.push(op)
    }

    // Compare personality
    const personalityChanges = this.comparePersonality(
      fromContent.personality || {},
      toContent.personality || {}
    )

    for (const op of personalityChanges) {
      patch.push(op)
    }

    return patch
  }

  /**
   * Generate unified diff format
   */
  generateUnifiedDiff(
    fromContent: IdiomarkFileContent | null,
    toContent: IdiomarkFileContent | null
  ): string {
    const fromJson = fromContent ? JSON.stringify(fromContent, null, 2) : ''
    const toJson = toContent ? JSON.stringify(toContent, null, 2) : ''

    const fromLines = fromJson.split('\n')
    const toLines = toJson.split('\n')

    let diff = ''
    let lineNum = 1

    const maxLines = Math.max(fromLines.length, toLines.length)

    for (let i = 0; i < maxLines; i++) {
      const fromLine = fromLines[i] ?? ''
      const toLine = toLines[i] ?? ''

      if (fromLine === toLine) {
        // No change - could skip in minimal format
        diff += ` ${lineNum}: ${fromLine}\n`
      } else {
        if (fromLine) {
          diff += `-${lineNum}: ${fromLine}\n`
        }
        if (toLine) {
          diff += `+${lineNum}: ${toLine}\n`
        }
      }

      lineNum++
    }

    return diff
  }

  // ========================================================================
  // Private Methods
  // ========================================================================

  private detectChanges(
    fromContent: IdiomarkFileContent,
    toContent: IdiomarkFileContent
  ): { hasChanges: boolean; metadataChange?: MetadataChange; personalityChange?: PersonalityChange } {
    const metadataChange = this.detectMetadataChanges(
      fromContent.metadata || {},
      toContent.metadata || {}
    )

    const personalityChange = this.detectPersonalityChanges(
      fromContent.personality || {},
      toContent.personality || {}
    )

    const hasChanges =
      (metadataChange.added && metadataChange.added.length > 0) ||
      (metadataChange.removed && metadataChange.removed.length > 0) ||
      (metadataChange.modified && metadataChange.modified.length > 0) ||
      personalityChange.voice?.added ||
      personalityChange.voice?.removed ||
      personalityChange.voice?.modified ||
      personalityChange.patterns?.added ||
      personalityChange.patterns?.removed ||
      personalityChange.patterns?.modified ||
      personalityChange.domains?.added ||
      personalityChange.domains?.removed ||
      personalityChange.domains?.modified ||
      personalityChange.values?.added ||
      personalityChange.values?.removed ||
      personalityChange.values?.modified

    return { hasChanges, metadataChange, personalityChange }
  }

  private detectMetadataChanges(
    fromMetadata: Record<string, unknown>,
    toMetadata: Record<string, unknown>
  ): MetadataChange {
    const fromKeys = new Set(Object.keys(fromMetadata))
    const toKeys = new Set(Object.keys(toMetadata))

    const added: string[] = []
    const removed: string[] = []
    const modified: string[] = []

    for (const key of toKeys) {
      if (!fromKeys.has(key)) {
        added.push(key)
      } else if (JSON.stringify(fromMetadata[key]) !== JSON.stringify(toMetadata[key])) {
        modified.push(key)
      }
    }

    for (const key of fromKeys) {
      if (!toKeys.has(key)) {
        removed.push(key)
      }
    }

    return { added, removed, modified }
  }

  private detectPersonalityChanges(
    fromPersonality: Record<string, unknown>,
    toPersonality: Record<string, unknown>
  ): PersonalityChange {
    const from = fromPersonality as any
    const to = toPersonality as any

    return {
      voice: this.detectVoiceChanges(from.voice, to.voice),
      patterns: this.detectPatternChanges(from.patterns, to.patterns),
      domains: this.detectDomainChanges(from.domains, to.domains),
      values: this.detectValueChanges(from.values, to.values)
    }
  }

  private detectVoiceChanges(fromVoice: any, toVoice: any): { added?: string[]; removed?: string[]; modified?: string[] } {
    const added: string[] = []
    const removed: string[] = []
    const modified: string[] = []

    const compareVoiceSection = (section: string, from: any, to: any) => {
      if (!from && to) {
        if (typeof to === 'object') {
          for (const key of Object.keys(to)) {
            added.push(`${section}.${key}`)
          }
        } else {
          added.push(section)
        }
        return
      }

      if (from && !to) {
        if (typeof from === 'object') {
          for (const key of Object.keys(from)) {
            removed.push(`${section}.${key}`)
          }
        } else {
          removed.push(section)
        }
        return
      }

      if (!from || !to) return

      if (typeof from === 'object' && typeof to === 'object') {
        for (const key of Object.keys(to)) {
          if (!(key in from)) {
            added.push(`${section}.${key}`)
          } else if (JSON.stringify(from[key]) !== JSON.stringify(to[key])) {
            modified.push(`${section}.${key}`)
          }
        }

        for (const key of Object.keys(from)) {
          if (!(key in to)) {
            removed.push(`${section}.${key}`)
          }
        }
      } else if (from !== to) {
        modified.push(section)
      }
    }

    compareVoiceSection('tone', fromVoice?.tone, toVoice?.tone)
    compareVoiceSection('style', fromVoice?.style, toVoice?.style)
    compareVoiceSection('vocabulary', fromVoice?.vocabulary, toVoice?.vocabulary)

    return {
      added: added.length > 0 ? added : undefined,
      removed: removed.length > 0 ? removed : undefined,
      modified: modified.length > 0 ? modified : undefined
    }
  }

  private detectPatternChanges(fromPatterns: any, toPatterns: any): { added?: string[]; removed?: string[]; modified?: string[] } {
    const added: string[] = []
    const removed: string[] = []
    const modified: string[] = []

    if (!fromPatterns && toPatterns) {
      for (const key of Object.keys(toPatterns)) {
        added.push(key)
      }
      return { added }
    }

    if (fromPatterns && !toPatterns) {
      for (const key of Object.keys(fromPatterns)) {
        removed.push(key)
      }
      return { removed }
    }

    if (!fromPatterns || !toPatterns) return {}

    for (const key of Object.keys(toPatterns)) {
      if (!(key in fromPatterns)) {
        added.push(key)
      } else if (JSON.stringify(fromPatterns[key]) !== JSON.stringify(toPatterns[key])) {
        modified.push(key)
      }
    }

    for (const key of Object.keys(fromPatterns)) {
      if (!(key in toPatterns)) {
        removed.push(key)
      }
    }

    return {
      added: added.length > 0 ? added : undefined,
      removed: removed.length > 0 ? removed : undefined,
      modified: modified.length > 0 ? modified : undefined
    }
  }

  private detectDomainChanges(fromDomains: any[], toDomains: any[]): {
    added?: DomainChange[]
    removed?: DomainChange[]
    modified?: DomainChange[]
  } {
    const fromMap = new Map(fromDomains?.map((d: any) => [d.name, d]) || [])
    const toMap = new Map(toDomains?.map((d: any) => [d.name, d]) || [])

    const added: DomainChange[] = []
    const removed: DomainChange[] = []
    const modified: DomainChange[] = []

    for (const [name, toDomain] of toMap) {
      const fromDomain = fromMap.get(name)

      if (!fromDomain) {
        added.push({ name, action: 'added', newConfidence: (toDomain as any).confidence })
      } else if ((fromDomain as any).confidence !== (toDomain as any).confidence) {
        modified.push({
          name,
          action: 'modified',
          oldConfidence: (fromDomain as any).confidence,
          newConfidence: (toDomain as any).confidence
        })
      }
    }

    for (const [name, fromDomain] of fromMap) {
      if (!toMap.has(name)) {
        removed.push({ name, action: 'removed', oldConfidence: (fromDomain as any).confidence })
      }
    }

    return {
      added: added.length > 0 ? added : undefined,
      removed: removed.length > 0 ? removed : undefined,
      modified: modified.length > 0 ? modified : undefined
    }
  }

  private detectValueChanges(fromValues: any[], toValues: any[]): {
    added?: ValueChange[]
    removed?: ValueChange[]
    modified?: ValueChange[]
  } {
    const fromMap = new Map(fromValues?.map((v: any) => [v.name, v]) || [])
    const toMap = new Map(toValues?.map((v: any) => [v.name, v]) || [])

    const added: ValueChange[] = []
    const removed: ValueChange[] = []
    const modified: ValueChange[] = []

    for (const [name, toValue] of toMap) {
      const fromValue = fromMap.get(name)

      if (!fromValue) {
        added.push({
          name,
          action: 'added',
          newSentiment: (toValue as any).sentiment,
          newConfidence: (toValue as any).confidence
        })
      } else if (
        (fromValue as any).sentiment !== (toValue as any).sentiment ||
        (fromValue as any).confidence !== (toValue as any).confidence
      ) {
        modified.push({
          name,
          action: 'modified',
          oldSentiment: (fromValue as any).sentiment,
          newSentiment: (toValue as any).sentiment,
          oldConfidence: (fromValue as any).confidence,
          newConfidence: (toValue as any).confidence
        })
      }
    }

    for (const [name, fromValue] of fromMap) {
      if (!toMap.has(name)) {
        removed.push({
          name,
          action: 'removed',
          oldSentiment: (fromValue as any).sentiment,
          oldConfidence: (fromValue as any).confidence
        })
      }
    }

    return {
      added: added.length > 0 ? added : undefined,
      removed: removed.length > 0 ? removed : undefined,
      modified: modified.length > 0 ? modified : undefined
    }
  }

  private compareMetadata(
    fromMetadata: Record<string, unknown>,
    toMetadata: Record<string, unknown>
  ): NonNullable<FileChange['jsonPatch']> {
    const patch: FileChange['jsonPatch'] = []

    for (const key of Object.keys(toMetadata)) {
      if (!(key in fromMetadata)) {
        patch.push({
          op: 'add',
          path: `/metadata/${key}`,
          value: toMetadata[key]
        })
      } else if (fromMetadata[key] !== toMetadata[key]) {
        patch.push({
          op: 'replace',
          path: `/metadata/${key}`,
          value: toMetadata[key],
          old: fromMetadata[key]
        })
      }
    }

    for (const key of Object.keys(fromMetadata)) {
      if (!(key in toMetadata)) {
        patch.push({
          op: 'remove',
          path: `/metadata/${key}`,
          old: fromMetadata[key]
        })
      }
    }

    return patch
  }

  private comparePersonality(
    fromPersonality: Record<string, unknown>,
    toPersonality: Record<string, unknown>
  ): NonNullable<FileChange['jsonPatch']> {
    const patch: FileChange['jsonPatch'] = []

    const compareSection = (section: string, from: any, to: any) => {
      if (!from && to) {
        patch.push({ op: 'add', path: `/personality/${section}`, value: to })
        return
      }

      if (from && !to) {
        patch.push({ op: 'remove', path: `/personality/${section}`, old: from })
        return
      }

      if (!from || !to) return

      if (Array.isArray(to)) {
        const fromArray = Array.isArray(from) ? from : []
        const toMap = new Map(to.map((item: any) => [item.name, item]))
        const fromMap = new Map(fromArray.map((item: any) => [item.name, item]))

        for (const [name, toItem] of toMap) {
          const fromItem = fromMap.get(name)
          if (!fromItem) {
            patch.push({ op: 'add', path: `/personality/${section}/-`, value: toItem })
          } else if (JSON.stringify(fromItem) !== JSON.stringify(toItem)) {
            patch.push({ op: 'replace', path: `/personality/${section}/${name}`, value: toItem, old: fromItem })
          }
        }

        for (const [name] of fromMap) {
          if (!toMap.has(name)) {
            patch.push({ op: 'remove', path: `/personality/${section}/${name}`, old: fromMap.get(name) })
          }
        }
      } else if (typeof to === 'object') {
        for (const key of Object.keys(to)) {
          if (!(key in from)) {
            patch.push({ op: 'add', path: `/personality/${section}/${key}`, value: to[key] })
          } else if (from[key] !== to[key]) {
            patch.push({ op: 'replace', path: `/personality/${section}/${key}`, value: to[key], old: from[key] })
          }
        }

        for (const key of Object.keys(from)) {
          if (!(key in to)) {
            patch.push({ op: 'remove', path: `/personality/${section}/${key}`, old: from[key] })
          }
        }
      } else if (from !== to) {
        patch.push({ op: 'replace', path: `/personality/${section}`, value: to, old: from })
      }
    }

    compareSection('voice', fromPersonality.voice, toPersonality.voice)
    compareSection('patterns', fromPersonality.patterns, toPersonality.patterns)
    compareSection('domains', fromPersonality.domains, toPersonality.domains)
    compareSection('values', fromPersonality.values, toPersonality.values)
    compareSection('knowledge', fromPersonality.knowledge, toPersonality.knowledge)

    return patch
  }

  private generateDeletePatch(content: IdiomarkFileContent): FileChange['jsonPatch'] {
    return [
      {
        op: 'remove',
        path: `/${this.getFilePath(content)}`,
        old: content
      }
    ]
  }

  private generateAddPatch(content: IdiomarkFileContent): FileChange['jsonPatch'] {
    return [
      {
        op: 'add',
        path: `/${this.getFilePath(content)}`,
        value: content
      }
    ]
  }

  private generateModifyPatch(
    fromContent: IdiomarkFileContent,
    toContent: IdiomarkFileContent
  ): FileChange['jsonPatch'] {
    const metadataPatch = this.compareMetadata(
      fromContent.metadata || {},
      toContent.metadata || {}
    )

    const personalityPatch = this.comparePersonality(
      fromContent.personality || {},
      toContent.personality || {}
    )

    return [...metadataPatch, ...personalityPatch]
  }

  private calculateSummary(changes: FileChange[]): DiffSummary {
    let additions = 0
    let deletions = 0
    let modifications = 0

    for (const change of changes) {
      if (change.type === 'added') {
        additions++
      } else if (change.type === 'deleted') {
        deletions++
      } else if (change.type === 'modified') {
        modifications++

        // Count operations in JSON patch
        if (change.jsonPatch) {
          for (const op of change.jsonPatch) {
            if (op.op === 'add') additions++
            else if (op.op === 'remove') deletions++
            else if (op.op === 'replace') modifications++
          }
        }
      }
    }

    return {
      filesChanged: changes.length,
      additions,
      deletions,
      modifications
    }
  }

  private getFilePath(content: IdiomarkFileContent): string {
    return (content as any).id || 'unknown'
  }
}

// ============================================================================
// Types
// ============================================================================

/**
 * Diff generation options
 */
export interface DiffOptions {
  /** Diff format */
  format?: DiffFormat

  /** Source commit SHA */
  fromSha?: string

  /** Target commit SHA */
  toSha?: string

  /** Include file contents (can be large) */
  includeContent?: boolean

  /** Generate minimal diff */
  minimal?: boolean
}

// ============================================================================
// Factory Functions
// ============================================================================

/**
 * Create a diff generator
 */
export function createDiffGenerator(): DiffGenerator {
  return new DiffGenerator()
}
