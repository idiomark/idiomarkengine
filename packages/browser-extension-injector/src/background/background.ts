// src/background/background.ts

import { StorageManager } from './storage'
import type { IdiomarkProfile } from '../types/profile'
import { detectPlatform } from '../detectors/platform-detector'

/**
 * Idiomark Browser Extension Injector - Background Service Worker
 *
 * Manages extension lifecycle, storage, and message handling for profile injection.
 */

console.log('[Idiomark Injector] Background service worker loaded')

// Global storage manager instance
const storage = new StorageManager()

/**
 * Message type constant for content script injection
 */
export const INJECT_MESSAGE_TYPE = 'IDIOMARK_INJECT' as const

/**
 * Extract a unique profile ID from a Idiomark profile
 * Uses identity.id if available, otherwise falls back to metadata.created_at
 *
 * @param profile - The profile to extract ID from
 * @returns The profile's unique identifier
 */
function getProfileId(profile: IdiomarkProfile): string {
  return profile.identity?.id || profile.metadata.created_at
}

/**
 * Message types supported by the background service worker
 */
export type MessageType =
  | 'GET_PROFILES'
  | 'ADD_PROFILE'
  | 'DELETE_PROFILE'
  | 'SET_ACTIVE_PROFILE'
  | 'GET_ACTIVE_PROFILE'
  | 'INJECT_INTO_TAB'

/**
 * Base message interface
 */
export interface Message {
  type: MessageType
}

/**
 * GET_PROFILES message - returns all stored profiles
 */
export interface GetProfilesMessage extends Message {
  type: 'GET_PROFILES'
}

/**
 * ADD_PROFILE message - adds a new profile to storage
 */
export interface AddProfileMessage extends Message {
  type: 'ADD_PROFILE'
  profile: IdiomarkProfile
}

/**
 * DELETE_PROFILE message - deletes a profile by ID
 */
export interface DeleteProfileMessage extends Message {
  type: 'DELETE_PROFILE'
  profileId: string
}

/**
 * SET_ACTIVE_PROFILE message - sets the active profile ID
 */
export interface SetActiveProfileMessage extends Message {
  type: 'SET_ACTIVE_PROFILE'
  profileId: string | null
}

/**
 * GET_ACTIVE_PROFILE message - returns the active profile
 */
export interface GetActiveProfileMessage extends Message {
  type: 'GET_ACTIVE_PROFILE'
}

/**
 * INJECT_INTO_TAB message - injects a profile into a specific tab
 */
export interface InjectIntoTabMessage extends Message {
  type: 'INJECT_INTO_TAB'
  tabId: number
  profileId?: string
}

/**
 * Union type of all messages
 */
export type ExtensionMessage =
  | GetProfilesMessage
  | AddProfileMessage
  | DeleteProfileMessage
  | SetActiveProfileMessage
  | GetActiveProfileMessage
  | InjectIntoTabMessage

/**
 * Response types for messages
 */
export interface MessageResponse {
  success: boolean
  data?: unknown
  error?: string
}

/**
 * Response for GET_PROFILES
 */
export interface GetProfilesResponse {
  profiles: IdiomarkProfile[]
}

/**
 * Response for ADD_PROFILE
 */
export interface AddProfileResponse {
  profileId: string
}

/**
 * Response for DELETE_PROFILE
 */
export interface DeleteProfileResponse {
  deleted: boolean
}

/**
 * Response for SET_ACTIVE_PROFILE
 */
export interface SetActiveProfileResponse {
  profileId: string | null
}

/**
 * Response for GET_ACTIVE_PROFILE
 */
export interface GetActiveProfileResponse {
  profile: IdiomarkProfile | null
}

/**
 * Response for INJECT_INTO_TAB
 */
export interface InjectIntoTabResponse {
  injected: boolean
  platform?: string
}

/**
 * Message sent to content script for injection
 */
export interface IdiomarkInjectMessage {
  type: typeof INJECT_MESSAGE_TYPE
  profile: IdiomarkProfile
}

/**
 * Extension install handler
 * Initializes storage with default values
 */
chrome.runtime.onInstalled.addListener(async (details) => {
  if (details.reason === 'install') {
    console.log('[Idiomark Injector] Extension installed')
    await storage.initialize()
  } else if (details.reason === 'update') {
    console.log(`[Idiomark Injector] Extension updated to version ${chrome.runtime.getManifest().version}`)
    // Ensure storage has all required fields after update
    await storage.initialize()
  }
})

/**
 * Message listener for handling communications from popup and content scripts
 */
chrome.runtime.onMessage.addListener(
  (message: ExtensionMessage, sender: chrome.runtime.MessageSender, sendResponse: (response: MessageResponse) => void) => {
    // Handle each message type asynchronously
    ;(async () => {
      try {
        let response: MessageResponse

        switch (message.type) {
          case 'GET_PROFILES': {
            const profiles = await storage.getProfiles()
            response = {
              success: true,
              data: { profiles } satisfies GetProfilesResponse
            }
            break
          }

          case 'ADD_PROFILE': {
            await storage.addProfile(message.profile)
            const profileId = getProfileId(message.profile)
            response = {
              success: true,
              data: { profileId } satisfies AddProfileResponse
            }
            break
          }

          case 'DELETE_PROFILE': {
            const deleted = await storage.deleteProfile(message.profileId)
            response = {
              success: deleted,
              data: { deleted } satisfies DeleteProfileResponse
            }
            break
          }

          case 'SET_ACTIVE_PROFILE': {
            await storage.setActiveProfileId(message.profileId)
            response = {
              success: true,
              data: { profileId: message.profileId } satisfies SetActiveProfileResponse
            }
            break
          }

          case 'GET_ACTIVE_PROFILE': {
            const profile = await storage.getActiveProfile()
            response = {
              success: true,
              data: { profile } satisfies GetActiveProfileResponse
            }
            break
          }

          case 'INJECT_INTO_TAB': {
            const result = await injectIntoTab(message.tabId, message.profileId)
            response = {
              success: true,
              data: result satisfies InjectIntoTabResponse
            }
            break
          }

          default: {
            response = {
              success: false,
              error: `Unknown message type: ${(message as Message).type}`
            }
          }
        }

        sendResponse(response)
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred'
        console.error('[Idiomark Injector] Error handling message:', errorMessage)
        sendResponse({
          success: false,
          error: errorMessage
        })
      }
    })()

    // Return true to indicate we will send a response asynchronously
    return true
  }
)

/**
 * Inject a profile into a specific tab
 *
 * @param tabId - The ID of the tab to inject into
 * @param profileId - Optional profile ID to inject (uses active profile if not provided)
 * @returns Promise resolving to injection result
 * @throws Error if no active profile is set or tab cannot be accessed
 */
async function injectIntoTab(tabId: number, profileId?: string): Promise<InjectIntoTabResponse> {
  // Get the profile to inject
  let profile: IdiomarkProfile | null

  if (profileId) {
    // Get specific profile
    const profiles = await storage.getProfiles()
    profile = profiles.find(
      (p) => getProfileId(p) === profileId
    ) || null

    if (!profile) {
      throw new Error(`Profile with ID ${profileId} not found`)
    }
  } else {
    // Use active profile
    profile = await storage.getActiveProfile()
    if (!profile) {
      throw new Error('No active profile set. Please select a profile first.')
    }
  }

  // Get tab information for platform detection
  let tab: chrome.tabs.Tab
  try {
    tab = await chrome.tabs.get(tabId)
  } catch (error) {
    throw new Error(`Failed to access tab ${tabId}: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }

  // Detect platform from tab URL
  const platform = detectPlatform(tab.url || '')

  // Record the injection
  const finalProfileId = getProfileId(profile)
  await storage.recordInjection(platform, finalProfileId)

  // Send injection message to content script
  try {
    await chrome.tabs.sendMessage(tabId, {
      type: INJECT_MESSAGE_TYPE,
      profile
    } satisfies IdiomarkInjectMessage)

    return {
      injected: true,
      platform
    }
  } catch (error) {
    // Content script may not be loaded or ready
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    throw new Error(`Failed to send message to content script: ${errorMessage}. The content script may not be loaded yet.`)
  }
}

/**
 * Handle keyboard shortcuts (optional, for future use)
 * Currently placeholder for potential hotkey functionality
 */
chrome.commands.onCommand.addListener(async (command) => {
  console.log('[Idiomark Injector] Command received:', command)

  // Future: Implement quick inject via hotkey
  // if (command === 'quick-inject') {
  //   const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
  //   if (tab.id) {
  //     await injectIntoTab(tab.id)
  //   }
  // }
})

/**
 * Handle tab updates for potential auto-inject (future feature)
 */
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  // Only process when page is fully loaded
  if (changeInfo.status !== 'complete' || !tab.url) {
    return
  }

  // Check if auto-inject is enabled
  const settings = await storage.getSettings()
  if (!settings.autoInject) {
    return
  }

  // Check if there's an active profile
  const activeProfile = await storage.getActiveProfile()
  if (!activeProfile) {
    return
  }

  // Detect if this is a supported platform
  const platform = detectPlatform(tab.url)
  if (platform === 'unknown') {
    return
  }

  // Auto-inject if enabled and on a supported platform
  try {
    console.log(`[Idiomark Injector] Auto-injecting into ${platform} for tab ${tabId}`)
    await injectIntoTab(tabId)
  } catch (error) {
    console.error('[Idiomark Injector] Auto-inject failed:', error)
  }
})

export { storage }
