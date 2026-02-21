// src/background/storage.ts

import type { PCPProfile } from '../types/profile'
import type { Platform } from '../types/platform'
import type { ExtensionStorage, InjectionRecord } from '../types/storage'
import { DEFAULT_STORAGE } from '../types/storage'

/**
 * Get chrome.storage.local or throw an error if unavailable
 */
function getChromeStorage(): chrome.storage.LocalStorageArea {
  if (typeof chrome === 'undefined' || !chrome.storage || !chrome.storage.local) {
    throw new Error('chrome.storage.local is not available')
  }
  return chrome.storage.local
}

/**
 * Get the profile ID from a PCPProfile
 * Uses identity.id if available, otherwise falls back to metadata.created_at
 */
function getProfileId(profile: PCPProfile): string {
  return profile.identity?.id || profile.metadata.created_at
}

/**
 * Find a profile by ID in the profiles array
 */
function findProfileById(profiles: PCPProfile[], profileId: string): PCPProfile | undefined {
  return profiles.find((profile) => getProfileId(profile) === profileId)
}

/**
 * StorageManager - chrome.storage.local wrapper for PCP browser extension
 *
 * Manages profiles, settings, and injection history for the browser extension.
 */
export class StorageManager {
  private static storage: chrome.storage.LocalStorageArea | null = null

  /**
   * Initialize storage manager and ensure default values are set
   */
  static async initialize(): Promise<void> {
    this.storage = getChromeStorage()

    // Get current storage data
    const data = await this.storage.get(null)

    // Set defaults for missing keys
    const defaultsToSet: Partial<ExtensionStorage> = {}

    if (!data.profiles) {
      defaultsToSet.profiles = DEFAULT_STORAGE.profiles
    }
    if (!data.activeProfileId) {
      defaultsToSet.activeProfileId = DEFAULT_STORAGE.activeProfileId
    }
    if (!data.settings) {
      defaultsToSet.settings = DEFAULT_STORAGE.settings
    }
    if (!data.injectionHistory) {
      defaultsToSet.injectionHistory = DEFAULT_STORAGE.injectionHistory
    }

    // Only set if there are defaults to apply
    if (Object.keys(defaultsToSet).length > 0) {
      await this.storage.set(defaultsToSet)
    }
  }

  /**
   * Ensure storage is initialized
   */
  private static async ensureInitialized(): Promise<void> {
    if (!this.storage) {
      this.storage = getChromeStorage()
    }
  }

  /**
   * Get all stored profiles
   * @returns Promise resolving to array of PCPProfile objects
   */
  static async getProfiles(): Promise<PCPProfile[]> {
    await this.ensureInitialized()
    const data = await this.storage!.get('profiles')
    return (data.profiles as PCPProfile[]) || []
  }

  /**
   * Add a new profile to storage
   * @param profile - The PCPProfile to add
   * @throws Error if a profile with the same ID already exists
   */
  static async addProfile(profile: PCPProfile): Promise<void> {
    await this.ensureInitialized()

    const profiles = await this.getProfiles()
    const profileId = getProfileId(profile)

    // Check for duplicate profile ID
    if (findProfileById(profiles, profileId)) {
      throw new Error(`Profile with ID ${profileId} already exists`)
    }

    profiles.push(profile)
    await this.storage!.set({ profiles })
  }

  /**
   * Delete a profile by ID
   * @param profileId - The ID of the profile to delete (identity.id or metadata.created_at)
   */
  static async deleteProfile(profileId: string): Promise<void> {
    await this.ensureInitialized()

    const profiles = await this.getProfiles()
    const filteredProfiles = profiles.filter((profile) => getProfileId(profile) !== profileId)

    await this.storage!.set({ profiles: filteredProfiles })
  }

  /**
   * Get the active profile ID
   * @returns Promise resolving to the active profile ID or null
   */
  static async getActiveProfileId(): Promise<string | null> {
    await this.ensureInitialized()
    const data = await this.storage!.get('activeProfileId')
    return (data.activeProfileId as string | null) || null
  }

  /**
   * Set the active profile ID
   * @param profileId - The profile ID to set as active, or null to clear
   */
  static async setActiveProfileId(profileId: string | null): Promise<void> {
    await this.ensureInitialized()
    await this.storage!.set({ activeProfileId: profileId })
  }

  /**
   * Record an injection event
   * @param platform - The platform that received the injection
   * @param profileId - The ID of the profile that was injected
   */
  static async recordInjection(platform: Platform, profileId: string): Promise<void> {
    await this.ensureInitialized()

    const history = await this.getInjectionHistory()
    const record: InjectionRecord = {
      platform,
      profileId,
      timestamp: Date.now()
    }

    history.push(record)
    await this.storage!.set({ injectionHistory: history })
  }

  /**
   * Get the injection history
   * @returns Promise resolving to array of InjectionRecord objects, sorted chronologically
   */
  static async getInjectionHistory(): Promise<InjectionRecord[]> {
    await this.ensureInitialized()
    const data = await this.storage!.get('injectionHistory')
    const history = (data.injectionHistory as InjectionRecord[]) || []

    // Sort by timestamp to ensure chronological order
    return history.sort((a, b) => a.timestamp - b.timestamp)
  }

  /**
   * Get extension settings
   * @returns Promise resolving to ExtensionSettings object
   */
  static async getSettings(): Promise<ExtensionStorage['settings']> {
    await this.ensureInitialized()
    const data = await this.storage!.get('settings')
    return (data.settings as ExtensionStorage['settings']) || DEFAULT_STORAGE.settings
  }

  /**
   * Update extension settings
   * @param settings - Partial settings object to update
   */
  static async updateSettings(settings: Partial<ExtensionStorage['settings']>): Promise<void> {
    await this.ensureInitialized()

    const currentSettings = await this.getSettings()
    const updatedSettings = { ...currentSettings, ...settings }

    await this.storage!.set({ settings: updatedSettings })
  }

  /**
   * Clear all stored data
   */
  static async clear(): Promise<void> {
    await this.ensureInitialized()
    await this.storage!.clear()
  }

  /**
   * Reset storage to defaults
   */
  static async reset(): Promise<void> {
    await this.ensureInitialized()
    await this.storage!.set(DEFAULT_STORAGE)
  }
}
