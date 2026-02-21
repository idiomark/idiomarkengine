// src/background/storage.test.ts

import { describe, it, expect, beforeEach, vi } from 'vitest'
import type { PCPProfile } from '../types/profile'
import type { Platform } from '../types/platform'
import { DEFAULT_STORAGE } from '../types/storage'

// Mock profile for testing
const mockProfile: PCPProfile = {
  format: 'PCPv1',
  protocol_version: '1.0.0',
  metadata: {
    created_at: '2026-02-20T00:00:00Z',
    creator: 'pcp-protocol',
    description: 'Test profile'
  },
  personality: {
    voice: {
      tone: { primary: 'casual', confidence: 0.8 },
      formality: 0.3,
      humor: 0.6,
      sarcasm: 0.2,
      enthusiasm: 0.7,
      directness: 0.5
    },
    patterns: {
      sentence_length: { mean: 12, stddev: 3 },
      emoji_usage: { frequency: 'medium', top_emojis: ['😊'] },
      punctuation: { exclamation_frequency: 0.1, question_frequency: 0.05 }
    },
    domains: [{ name: 'tech', confidence: 0.9 }],
    values: [{ name: 'honesty', confidence: 0.9, sentiment: 'positive' }],
    knowledge: {
      topics: { primary: ['software'] },
      frequent_terms: ['code']
    }
  },
  identity: {
    name: 'Test User',
    id: 'test-123'
  }
}

// Mock profile without identity.id
const mockProfileNoId: PCPProfile = {
  format: 'PCPv1',
  protocol_version: '1.0.0',
  metadata: {
    created_at: '2026-02-21T00:00:00Z',
    creator: 'pcp-protocol',
    description: 'Test profile without identity'
  },
  personality: {
    voice: {
      tone: { primary: 'formal', confidence: 0.9 },
      formality: 0.8,
      humor: 0.2,
      sarcasm: 0.1,
      enthusiasm: 0.4,
      directness: 0.7
    },
    patterns: {
      sentence_length: { mean: 15, stddev: 4 },
      emoji_usage: { frequency: 'low', top_emojis: [] },
      punctuation: { exclamation_frequency: 0.05, question_frequency: 0.1 }
    },
    domains: [{ name: 'business', confidence: 0.8 }],
    values: [{ name: 'professionalism', confidence: 0.95, sentiment: 'positive' }],
    knowledge: {
      topics: { primary: ['finance'] },
      frequent_terms: ['investment']
    }
  }
}

// Mock chrome.storage.local
const mockStorage = new Map<string, any>()

const mockChrome = {
  storage: {
    local: {
      get: vi.fn((keys?: string | string[] | null | object) => {
        if (keys === null || keys === undefined) {
          return Promise.resolve(Object.fromEntries(mockStorage))
        }
        if (typeof keys === 'string') {
          return Promise.resolve({ [keys]: mockStorage.get(keys) })
        }
        if (Array.isArray(keys)) {
          const result: Record<string, any> = {}
          for (const key of keys) {
            result[key] = mockStorage.get(key)
          }
          return Promise.resolve(result)
        }
        // keys is an object
        return Promise.resolve(keys)
      }),
      set: vi.fn((items: Record<string, any>) => {
        for (const [key, value] of Object.entries(items)) {
          mockStorage.set(key, value)
        }
        return Promise.resolve()
      }),
      clear: vi.fn(() => {
        mockStorage.clear()
        return Promise.resolve()
      }),
      remove: vi.fn((keys: string | string[]) => {
        const keysToRemove = Array.isArray(keys) ? keys : [keys]
        for (const key of keysToRemove) {
          mockStorage.delete(key)
        }
        return Promise.resolve()
      })
    }
  }
}

// Make chrome available globally
global.chrome = mockChrome as any

describe('StorageManager', () => {
  let StorageManager: any

  beforeEach(async () => {
    // Reset mock storage
    mockStorage.clear()
    vi.clearAllMocks()

    // Clear module cache to ensure fresh import
    vi.resetModules()

    // Re-set chrome global after module reset
    global.chrome = mockChrome as any

    // Import StorageManager dynamically to reset it for each test
    const module = await import('./storage')
    StorageManager = module.StorageManager
  })

  describe('constructor', () => {
    it('should create instance with chrome.storage.local', () => {
      const manager = new StorageManager()
      expect(manager).toBeInstanceOf(StorageManager)
    })

    it('should throw error if chrome.storage.local is unavailable', async () => {
      const originalStorage = global.chrome.storage
      delete (global.chrome as any).storage

      // Clear module cache and re-import
      vi.resetModules()
      const module = await import('./storage')
      const FreshStorageManager = module.StorageManager

      expect(() => new FreshStorageManager()).toThrow('Chrome storage API not available')

      // Restore chrome.storage.local
      global.chrome.storage = originalStorage
    })
  })

  describe('getStorage', () => {
    it('should return complete storage state', async () => {
      mockStorage.set('profiles', [mockProfile])
      mockStorage.set('activeProfileId', 'test-123')
      mockStorage.set('injectionHistory', [])

      const manager = new StorageManager()
      const storage = await manager.getStorage()

      expect(storage.profiles).toEqual([mockProfile])
      expect(storage.activeProfileId).toBe('test-123')
      expect(storage.injectionHistory).toEqual([])
      expect(storage.settings).toEqual(DEFAULT_STORAGE.settings)
    })

    it('should return defaults when storage is empty', async () => {
      const manager = new StorageManager()
      const storage = await manager.getStorage()

      expect(storage.profiles).toEqual([])
      expect(storage.activeProfileId).toBeNull()
      expect(storage.injectionHistory).toEqual([])
      expect(storage.settings).toEqual(DEFAULT_STORAGE.settings)
    })
  })

  describe('getActiveProfile', () => {
    it('should return null when no active profile is set', async () => {
      const manager = new StorageManager()
      const profile = await manager.getActiveProfile()
      expect(profile).toBeNull()
    })

    it('should return null when active profile ID is set but profile not found', async () => {
      mockStorage.set('activeProfileId', 'non-existent')
      const manager = new StorageManager()
      const profile = await manager.getActiveProfile()
      expect(profile).toBeNull()
    })

    it('should return the active profile', async () => {
      mockStorage.set('profiles', [mockProfile])
      mockStorage.set('activeProfileId', 'test-123')
      const manager = new StorageManager()
      const profile = await manager.getActiveProfile()
      expect(profile).toEqual(mockProfile)
    })

    it('should return profile using created_at when identity.id is missing', async () => {
      mockStorage.set('profiles', [mockProfileNoId])
      mockStorage.set('activeProfileId', '2026-02-21T00:00:00Z')
      const manager = new StorageManager()
      const profile = await manager.getActiveProfile()
      expect(profile).toEqual(mockProfileNoId)
    })

    it('should fetch both values in a single call to avoid race condition', async () => {
      mockStorage.set('profiles', [mockProfile])
      mockStorage.set('activeProfileId', 'test-123')
      const manager = new StorageManager()
      await manager.getActiveProfile()

      // Should only call storage.get once with both keys
      expect(mockChrome.storage.local.get).toHaveBeenCalledTimes(1)
      expect(mockChrome.storage.local.get).toHaveBeenCalledWith(['activeProfileId', 'profiles'])
    })
  })

  describe('getProfiles', () => {
    it('should return empty array when no profiles exist', async () => {
      const manager = new StorageManager()
      const profiles = await manager.getProfiles()
      expect(profiles).toEqual([])
    })

    it('should return all stored profiles', async () => {
      // Set up mock storage with profiles
      mockStorage.set('profiles', [mockProfile])
      const manager = new StorageManager()
      const profiles = await manager.getProfiles()
      expect(profiles).toEqual([mockProfile])
      expect(profiles).toHaveLength(1)
    })

    it('should return multiple profiles', async () => {
      mockStorage.set('profiles', [mockProfile, mockProfileNoId])
      const manager = new StorageManager()
      const profiles = await manager.getProfiles()
      expect(profiles).toHaveLength(2)
    })
  })

  describe('addProfile', () => {
    it('should add a new profile to storage', async () => {
      const manager = new StorageManager()
      await manager.addProfile(mockProfile)
      const profiles = await manager.getProfiles()
      expect(profiles).toEqual([mockProfile])
      expect(mockChrome.storage.local.set).toHaveBeenCalled()
    })

    it('should throw error if profile with same ID already exists', async () => {
      mockStorage.set('profiles', [mockProfile])
      const manager = new StorageManager()
      await expect(manager.addProfile(mockProfile)).rejects.toThrow('Profile with ID test-123 already exists')
    })

    it('should throw error if profile without identity.id but same created_at exists', async () => {
      mockStorage.set('profiles', [mockProfileNoId])
      const manager = new StorageManager()
      await expect(manager.addProfile(mockProfileNoId)).rejects.toThrow('Profile with ID 2026-02-21T00:00:00Z already exists')
    })

    it('should use identity.id as profile ID', async () => {
      const manager = new StorageManager()
      await manager.addProfile(mockProfile)
      const profiles = await manager.getProfiles()
      expect(profiles[0].identity?.id).toBe('test-123')
    })

    it('should use metadata.created_at as profile ID when identity.id is missing', async () => {
      const manager = new StorageManager()
      await manager.addProfile(mockProfileNoId)
      const profiles = await manager.getProfiles()
      expect(profiles[0].metadata.created_at).toBe('2026-02-21T00:00:00Z')
    })
  })

  describe('deleteProfile', () => {
    it('should remove profile by ID and return true', async () => {
      mockStorage.set('profiles', [mockProfile, mockProfileNoId])
      const manager = new StorageManager()
      const result = await manager.deleteProfile('test-123')
      const profiles = await manager.getProfiles()
      expect(result).toBe(true)
      expect(profiles).toHaveLength(1)
      expect(profiles[0]).toEqual(mockProfileNoId)
    })

    it('should return false when deleting non-existent profile', async () => {
      mockStorage.set('profiles', [mockProfile])
      const manager = new StorageManager()
      const result = await manager.deleteProfile('non-existent')
      const profiles = await manager.getProfiles()
      expect(result).toBe(false)
      expect(profiles).toEqual([mockProfile])
    })

    it('should use identity.id to delete profile', async () => {
      mockStorage.set('profiles', [mockProfile])
      const manager = new StorageManager()
      const result = await manager.deleteProfile('test-123')
      const profiles = await manager.getProfiles()
      expect(result).toBe(true)
      expect(profiles).toHaveLength(0)
    })

    it('should use metadata.created_at to delete profile when identity.id is missing', async () => {
      mockStorage.set('profiles', [mockProfileNoId])
      const manager = new StorageManager()
      const result = await manager.deleteProfile('2026-02-21T00:00:00Z')
      const profiles = await manager.getProfiles()
      expect(result).toBe(true)
      expect(profiles).toHaveLength(0)
    })
  })

  describe('getActiveProfileId', () => {
    it('should return null when no active profile is set', async () => {
      const manager = new StorageManager()
      const activeId = await manager.getActiveProfileId()
      expect(activeId).toBeNull()
    })

    it('should return the active profile ID', async () => {
      mockStorage.set('activeProfileId', 'test-123')
      const manager = new StorageManager()
      const activeId = await manager.getActiveProfileId()
      expect(activeId).toBe('test-123')
    })
  })

  describe('setActiveProfileId', () => {
    it('should set the active profile ID', async () => {
      mockStorage.set('profiles', [mockProfile])
      const manager = new StorageManager()
      await manager.setActiveProfileId('test-123')
      const activeId = await manager.getActiveProfileId()
      expect(activeId).toBe('test-123')
      expect(mockChrome.storage.local.set).toHaveBeenCalledWith({ activeProfileId: 'test-123' })
    })

    it('should allow setting null to clear active profile', async () => {
      mockStorage.set('activeProfileId', 'test-123')
      const manager = new StorageManager()
      await manager.setActiveProfileId(null)
      const activeId = await manager.getActiveProfileId()
      expect(activeId).toBeNull()
    })

    it('should throw error when setting non-existent profile ID', async () => {
      mockStorage.set('profiles', [mockProfile])
      const manager = new StorageManager()
      await expect(manager.setActiveProfileId('non-existent')).rejects.toThrow('Profile with ID non-existent does not exist')
    })

    it('should validate profile exists before setting active profile', async () => {
      mockStorage.set('profiles', [mockProfile])
      const manager = new StorageManager()
      await manager.setActiveProfileId('test-123')
      const activeId = await manager.getActiveProfileId()
      expect(activeId).toBe('test-123')
    })
  })

  describe('recordInjection', () => {
    it('should record injection to platform', async () => {
      const platform: Platform = 'claude'
      const manager = new StorageManager()
      await manager.recordInjection(platform, 'test-123')
      const history = await manager.getInjectionHistory()
      expect(history).toHaveLength(1)
      expect(history[0].platform).toBe('claude')
      expect(history[0].profileId).toBe('test-123')
      expect(history[0].timestamp).toBeTypeOf('number')
    })

    it('should append to existing injection history', async () => {
      mockStorage.set('injectionHistory', [
        { platform: 'chatgpt', profileId: 'test-123', timestamp: Date.now() - 1000 }
      ])
      const manager = new StorageManager()
      await manager.recordInjection('claude', 'test-456')
      const history = await manager.getInjectionHistory()
      expect(history).toHaveLength(2)
    })
  })

  describe('getInjectionHistory', () => {
    it('should return empty array when no injections recorded', async () => {
      const manager = new StorageManager()
      const history = await manager.getInjectionHistory()
      expect(history).toEqual([])
    })

    it('should return all injection records', async () => {
      const timestamp = Date.now()
      mockStorage.set('injectionHistory', [
        { platform: 'claude', profileId: 'test-123', timestamp },
        { platform: 'chatgpt', profileId: 'test-456', timestamp: timestamp + 1000 }
      ])
      const manager = new StorageManager()
      const history = await manager.getInjectionHistory()
      expect(history).toHaveLength(2)
      expect(history[0].platform).toBe('claude')
      expect(history[1].platform).toBe('chatgpt')
    })

    it('should return records in chronological order', async () => {
      const timestamp = Date.now()
      mockStorage.set('injectionHistory', [
        { platform: 'chatgpt', profileId: 'test-456', timestamp: timestamp + 2000 },
        { platform: 'claude', profileId: 'test-123', timestamp: timestamp + 1000 },
        { platform: 'gemini', profileId: 'test-789', timestamp }
      ])
      const manager = new StorageManager()
      const history = await manager.getInjectionHistory()
      expect(history[0].timestamp).toBe(timestamp)
      expect(history[1].timestamp).toBe(timestamp + 1000)
      expect(history[2].timestamp).toBe(timestamp + 2000)
    })

    it('should not mutate the original array', async () => {
      const timestamp = Date.now()
      const originalHistory = [
        { platform: 'chatgpt', profileId: 'test-456', timestamp: timestamp + 2000 },
        { platform: 'claude', profileId: 'test-123', timestamp: timestamp + 1000 }
      ]
      mockStorage.set('injectionHistory', originalHistory)

      const manager = new StorageManager()
      const history = await manager.getInjectionHistory()

      // Original should remain unsorted
      expect(originalHistory[0].platform).toBe('chatgpt')
      expect(originalHistory[1].platform).toBe('claude')

      // Returned history should be sorted
      expect(history[0].platform).toBe('claude')
      expect(history[1].platform).toBe('chatgpt')
    })
  })

  describe('getSettings', () => {
    it('should return default settings when none are stored', async () => {
      const manager = new StorageManager()
      const settings = await manager.getSettings()
      expect(settings).toEqual(DEFAULT_STORAGE.settings)
    })

    it('should return stored settings', async () => {
      const customSettings = { ...DEFAULT_STORAGE.settings, autoInject: true }
      mockStorage.set('settings', customSettings)
      const manager = new StorageManager()
      const settings = await manager.getSettings()
      expect(settings).toEqual(customSettings)
    })
  })

  describe('updateSettings', () => {
    it('should update existing settings', async () => {
      mockStorage.set('settings', DEFAULT_STORAGE.settings)
      const manager = new StorageManager()
      await manager.updateSettings({ autoInject: true })
      const settings = await manager.getSettings()
      expect(settings.autoInject).toBe(true)
      expect(settings.showNotifications).toBe(DEFAULT_STORAGE.settings.showNotifications)
    })

    it('should merge partial settings with existing settings', async () => {
      mockStorage.set('settings', { autoInject: false, showNotifications: true })
      const manager = new StorageManager()
      await manager.updateSettings({ autoInject: true })
      const settings = await manager.getSettings()
      expect(settings.autoInject).toBe(true)
      expect(settings.showNotifications).toBe(true)
    })
  })

  describe('clear', () => {
    it('should clear all stored data', async () => {
      mockStorage.set('profiles', [mockProfile])
      mockStorage.set('activeProfileId', 'test-123')
      mockStorage.set('injectionHistory', [{ platform: 'claude', profileId: 'test-123', timestamp: Date.now() }])
      const manager = new StorageManager()
      await manager.clear()
      const profiles = await manager.getProfiles()
      const activeId = await manager.getActiveProfileId()
      const history = await manager.getInjectionHistory()
      expect(profiles).toEqual([])
      expect(activeId).toBeNull()
      expect(history).toEqual([])
    })
  })

  describe('reset', () => {
    it('should reset storage to defaults', async () => {
      mockStorage.set('profiles', [mockProfile])
      mockStorage.set('activeProfileId', 'test-123')
      mockStorage.set('injectionHistory', [{ platform: 'claude', profileId: 'test-123', timestamp: Date.now() }])
      const manager = new StorageManager()
      await manager.reset()
      const storage = await manager.getStorage()
      expect(storage).toEqual(DEFAULT_STORAGE)
    })
  })

  describe('initialize', () => {
    it('should initialize storage with defaults if empty', async () => {
      const manager = new StorageManager()
      await manager.initialize()
      const profiles = await manager.getProfiles()
      const activeId = await manager.getActiveProfileId()
      expect(profiles).toEqual([])
      expect(activeId).toBeNull()
    })

    it('should preserve existing storage data', async () => {
      mockStorage.set('profiles', [mockProfile])
      mockStorage.set('activeProfileId', 'test-123')
      const manager = new StorageManager()
      await manager.initialize()
      const profiles = await manager.getProfiles()
      const activeId = await manager.getActiveProfileId()
      expect(profiles).toEqual([mockProfile])
      expect(activeId).toBe('test-123')
    })
  })
})
