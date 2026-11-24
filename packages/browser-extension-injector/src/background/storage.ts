// src/background/storage.ts

import type { IdiomarkProfile } from '../types/profile'
import type { Platform } from '../types/platform'
import type { ExtensionStorage, InjectionRecord } from '../types/storage'
import { DEFAULT_STORAGE } from '../types/storage'

/**
 * Get the profile ID from a IdiomarkProfile
 * Uses identity.id if available, otherwise falls back to metadata.created_at
 */
function getProfileId(profile: IdiomarkProfile): string {
  return profile.identity?.id || profile.metadata.created_at
}

/**
 * Find a profile by ID in the profiles array
 */
function findProfileById(profiles: IdiomarkProfile[], profileId: string): IdiomarkProfile | undefined {
  return profiles.find((profile) => getProfileId(profile) === profileId)
}

/**
 * StorageManager - chrome.storage.local wrapper for Idiomark browser extension
 *
 * Manages profiles, settings, and injection history for the browser extension.
 */
export class StorageManager {
  private storage: typeof chrome.storage.local

  /**
   * Create a new StorageManager instance
   * @throws Error if chrome.storage.local is not available
   */
  constructor() {
    if (typeof chrome === 'undefined' || !chrome.storage || !chrome.storage.local) {
      throw new Error('Chrome storage API not available')
    }
    this.storage = chrome.storage.local
  }

  /**
   * Get the complete storage state
   * @returns Promise resolving to the complete ExtensionStorage object
   */
  async getStorage(): Promise<ExtensionStorage> {
    const data = await this.storage.get(null)
    return {
      profiles: (data.profiles as IdiomarkProfile[]) || DEFAULT_STORAGE.profiles,
      activeProfileId: (data.activeProfileId as string | null) || DEFAULT_STORAGE.activeProfileId,
      settings: (data.settings as ExtensionStorage['settings']) || DEFAULT_STORAGE.settings,
      injectionHistory: (data.injectionHistory as InjectionRecord[]) || DEFAULT_STORAGE.injectionHistory
    }
  }

  /**
   * Get the active profile
   * @returns Promise resolving to the active IdiomarkProfile or null if none is set
   */
  async getActiveProfile(): Promise<IdiomarkProfile | null> {
    // Fetch both values in a single call to avoid race condition
    const data = await this.storage.get(['activeProfileId', 'profiles'])
    const activeProfileId = (data.activeProfileId as string | null) || null
    const profiles = (data.profiles as IdiomarkProfile[]) || []

    if (!activeProfileId) {
      return null
    }

    return findProfileById(profiles, activeProfileId) || null
  }

  /**
   * Initialize storage manager and ensure default values are set
   */
  async initialize(): Promise<void> {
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
   * Get all stored profiles
   * @returns Promise resolving to array of IdiomarkProfile objects
   */
  async getProfiles(): Promise<IdiomarkProfile[]> {
    const data = await this.storage.get('profiles')
    return (data.profiles as IdiomarkProfile[]) || []
  }

  /**
   * Add a new profile to storage
   * @param profile - The IdiomarkProfile to add
   * @throws Error if a profile with the same ID already exists
   */
  async addProfile(profile: IdiomarkProfile): Promise<void> {
    const profiles = await this.getProfiles()
    const profileId = getProfileId(profile)

    // Check for duplicate profile ID
    if (findProfileById(profiles, profileId)) {
      throw new Error(`Profile with ID ${profileId} already exists`)
    }

    profiles.push(profile)
    await this.storage.set({ profiles })
  }

  /**
   * Delete a profile by ID
   * @param profileId - The ID of the profile to delete (identity.id or metadata.created_at)
   * @returns Promise resolving to true if profile was deleted, false if not found
   */
  async deleteProfile(profileId: string): Promise<boolean> {
    const profiles = await this.getProfiles()
    const initialLength = profiles.length
    const filteredProfiles = profiles.filter((profile) => getProfileId(profile) !== profileId)

    if (filteredProfiles.length === initialLength) {
      // Profile not found
      return false
    }

    await this.storage.set({ profiles: filteredProfiles })
    return true
  }

  /**
   * Get the active profile ID
   * @returns Promise resolving to the active profile ID or null
   */
  async getActiveProfileId(): Promise<string | null> {
    const data = await this.storage.get('activeProfileId')
    return (data.activeProfileId as string | null) || null
  }

  /**
   * Set the active profile ID
   * @param profileId - The profile ID to set as active, or null to clear
   * @throws Error if profileId is not null and profile doesn't exist
   */
  async setActiveProfileId(profileId: string | null): Promise<void> {
    // Validate that profile exists when setting a non-null ID
    if (profileId !== null) {
      const profiles = await this.getProfiles()
      const profileExists = findProfileById(profiles, profileId)
      if (!profileExists) {
        throw new Error(`Profile with ID ${profileId} does not exist`)
      }
    }

    await this.storage.set({ activeProfileId: profileId })
  }

  /**
   * Record an injection event
   * @param platform - The platform that received the injection
   * @param profileId - The ID of the profile that was injected
   */
  async recordInjection(platform: Platform, profileId: string): Promise<void> {
    const history = await this.getInjectionHistory()
    const record: InjectionRecord = {
      platform,
      profileId,
      timestamp: Date.now()
    }

    history.push(record)
    await this.storage.set({ injectionHistory: history })
  }

  /**
   * Get the injection history
   * @returns Promise resolving to array of InjectionRecord objects, sorted chronologically
   */
  async getInjectionHistory(): Promise<InjectionRecord[]> {
    const data = await this.storage.get('injectionHistory')
    const history = (data.injectionHistory as InjectionRecord[]) || []

    // Sort by timestamp to ensure chronological order
    // Use spread to avoid mutating the original array
    return [...history].sort((a, b) => a.timestamp - b.timestamp)
  }

  /**
   * Get extension settings
   * @returns Promise resolving to ExtensionSettings object
   */
  async getSettings(): Promise<ExtensionStorage['settings']> {
    const data = await this.storage.get('settings')
    return (data.settings as ExtensionStorage['settings']) || DEFAULT_STORAGE.settings
  }

  /**
   * Update extension settings
   * @param settings - Partial settings object to update
   */
  async updateSettings(settings: Partial<ExtensionStorage['settings']>): Promise<void> {
    const currentSettings = await this.getSettings()
    const updatedSettings = { ...currentSettings, ...settings }

    await this.storage.set({ settings: updatedSettings })
  }

  /**
   * Clear all stored data
   */
  async clear(): Promise<void> {
    await this.storage.clear()
  }

  /**
   * Reset storage to defaults
   */
  async reset(): Promise<void> {
    await this.storage.set(DEFAULT_STORAGE)
  }
}
