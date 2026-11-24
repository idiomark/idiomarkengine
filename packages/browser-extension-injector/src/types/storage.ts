// src/types/storage.ts

import type { IdiomarkProfile } from './profile'
import type { Platform } from './platform'

export interface ExtensionStorage {
  profiles: IdiomarkProfile[]
  activeProfileId: string | null
  settings: ExtensionSettings
  injectionHistory: InjectionRecord[]
}

export interface ExtensionSettings {
  theme: 'light' | 'dark' | 'system'
  autoDetect: boolean
  showOverlay: boolean
  autoInject: boolean
}

export interface InjectionRecord {
  platform: Platform
  profileId: string
  timestamp: number
}

export const DEFAULT_STORAGE: ExtensionStorage = {
  profiles: [],
  activeProfileId: null,
  settings: {
    theme: 'system',
    autoDetect: true,
    showOverlay: true,
    autoInject: false
  },
  injectionHistory: []
}
