/**
 * Idiomark Storage Package
 *
 * Multi-provider cloud storage for Idiomark files
 */

export { BaseAdapter } from './storage/base'
export { FilesystemAdapter } from './storage/filesystem'
export { S3Adapter } from './storage/s3'
export { R2Adapter } from './storage/cloudflare'
export { MemoryAdapter } from './storage/memory'

import type { StorageAdapter, IdiomarkFile, StorageResult, StorageHealth } from './types'
export type { StorageAdapter, IdiomarkFile, StorageResult, StorageHealth } from './types'

// ============================================================================
// Utilities
// ============================================================================

export { EncryptionManager } from './utils/encryption'
export { StorageValidator } from './utils/validation'

// ============================================================================
// Diff Generator (for sync package)
// ============================================================================

export { createDiffGenerator } from './utils/diff'
export type { DiffChange, DiffResult, DiffGeneratorOptions } from './utils/diff'

// ============================================================================
// Storage Manager
// ============================================================================

/**
 * Storage manager with multiple providers
 */
export class StorageManager {
  private readonly providers: Map<string, StorageAdapter> = new Map()

  /**
   * Register a storage provider
   */
  registerProvider(name: string, provider: StorageAdapter): void {
    this.providers.set(name, provider)
  }

  /**
   * Get storage provider by name
   */
  getProvider(name: string): StorageAdapter | undefined {
    return this.providers.get(name)
  }

  /**
   * Get all registered providers
   */
  getAllProviders(): StorageAdapter[] {
    return Array.from(this.providers.values())
  }

  /**
   * Get default provider
   */
  getDefaultProvider(): StorageAdapter {
    return this.providers.get('default') || this.getAllProviders()[0]
  }

  /**
   * Read from any provider
   */
  async read(id: string, provider?: string): Promise<IdiomarkFile | null> {
    const storageProvider = provider
      ? this.getProvider(provider)
      : this.getDefaultProvider()

    if (!storageProvider) {
      throw new Error(provider ? `Provider "${provider}" is not registered` : 'No storage provider registered')
    }

    return await storageProvider.read(id)
  }

  /**
   * Write to any provider
   */
  async write(file: any, provider?: string): Promise<StorageResult> {
    const storageProvider = provider
      ? this.getProvider(provider)
      : this.getDefaultProvider()

    if (!storageProvider) {
      throw new Error(provider ? `Provider "${provider}" is not registered` : 'No storage provider registered')
    }

    return await storageProvider.write(file)
  }

  /**
   * Delete from any provider
   */
  async delete(id: string, provider?: string): Promise<boolean> {
    const storageProvider = provider
      ? this.getProvider(provider)
      : this.getDefaultProvider()

    if (!storageProvider) {
      throw new Error(provider ? `Provider "${provider}" is not registered` : 'No storage provider registered')
    }

    return await storageProvider.delete(id)
  }

  /**
   * List from any provider
   */
  async list(options?: any, provider?: string): Promise<any[]> {
    const storageProvider = provider
      ? this.getProvider(provider)
      : this.getDefaultProvider()

    if (!storageProvider) {
      throw new Error(provider ? `Provider "${provider}" is not registered` : 'No storage provider registered')
    }

    return await storageProvider.list(options)
  }

  /**
   * Check file exists
   */
  async exists(id: string, provider?: string): Promise<boolean> {
    const storageProvider = provider
      ? this.getProvider(provider)
      : this.getDefaultProvider()

    if (!storageProvider) {
      throw new Error(provider ? `Provider "${provider}" is not registered` : 'No storage provider registered')
    }

    return await storageProvider.exists(id)
  }

  /**
   * Health check
   */
  async healthCheck(provider?: string): Promise<StorageHealth> {
    const storageProvider = provider
      ? this.getProvider(provider)
      : this.getDefaultProvider()

    if (!storageProvider) {
      throw new Error(provider ? `Provider "${provider}" is not registered` : 'No storage provider registered')
    }

    return await storageProvider.healthCheck()
  }
}

// ============================================================================
// Factory Functions
// ============================================================================

/**
 * Create a storage manager
 */
export function createStorageManager(providers?: { name: string; adapter: StorageAdapter }[]): StorageManager {
  const manager = new StorageManager()

  // Register providers
  if (providers) {
    for (const { name, adapter } of providers) {
      manager.registerProvider(name, adapter)
    }
  }

  // Return manager
  return manager
}
