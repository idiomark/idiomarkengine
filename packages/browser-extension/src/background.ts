/**
 * Background Service Worker
 * Manages extension state, cloud sync, and communication between content scripts and popup
 *
 * Enhanced with:
 * - Cloud API integration for profile sync
 * - Platform detection using PromptBuilder
 * - Sync on install/update
 * - OAuth authentication flow
 */

import type { PCPProfile, ExtensionState } from './types/extension.js'
import { promptBuilder, type Platform } from './services/prompt-builder.js'
import { cloudAPI, type CloudProfile } from './services/cloud-api.js'

console.log('[PCP] Background service worker loaded')

// Web app origins allowed to communicate with extension
const ALLOWED_WEB_ORIGINS = [
  'https://pcpprotocol.com',
  'https://www.pcpprotocol.com',
  'http://localhost:3000', // Development
  'http://localhost:3001'  // Development
]

// Default state
const defaultState: ExtensionState = {
  enabled: true,
  activeProfile: null,
  profiles: [],
  injectMethod: 'system'
}

// Cloud sync state
let syncInProgress = false
let syncInterval: number | null = null

/**
 * Initialize extension
 */
async function init() {
  console.log('[PCP] Initializing extension...')

  // Initialize Cloud API client
  await cloudAPI.init()

  // Check for existing auth state and sync if authenticated
  if (cloudAPI.isAuthenticated()) {
    console.log('[PCP] User authenticated, starting sync...')
    await performSync()
  } else if (cloudAPI.hasIdentity()) {
    // Auto-authenticate with stored identity
    console.log('[PCP] Found stored identity, attempting auto-authentication...')
    try {
      await cloudAPI.authenticateWithIdentity()
      console.log('[PCP] Auto-authentication successful, starting sync...')
      await performSync()
    } catch (error) {
      console.error('[PCP] Auto-authentication failed:', error)
      // Don't clear identity - user may need to re-connect
    }
  }

  // Set up periodic sync (every 5 minutes)
  syncInterval = setInterval(async () => {
    if (cloudAPI.isAuthenticated()) {
      await performSync()
    } else if (cloudAPI.hasIdentity()) {
      // Try to re-authenticate if we have identity but no session
      try {
        await cloudAPI.authenticateWithIdentity()
        await performSync()
      } catch (error) {
        console.error('[PCP] Periodic re-auth failed:', error)
      }
    }
  }, 5 * 60 * 1000) as unknown as number

  console.log('[PCP] Extension initialized')
}

/**
 * Initialize state from storage
 */
async function getState(): Promise<ExtensionState> {
  const result = await chrome.storage.local.get('state')
  return result.state || defaultState
}

/**
 * Save state to storage
 */
async function saveState(state: Partial<ExtensionState>) {
  const current = await getState()
  const newState = { ...current, ...state }
  await chrome.storage.local.set({ state: newState })
  return newState
}

/**
 * Get active tab
 */
async function getActiveTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
  return tab
}

/**
 * Check if current page supports injection using PromptBuilder
 */
async function checkInjectionSupport() {
  const tab = await getActiveTab()
  if (!tab?.url) return { platform: null, canInject: false }

  const platform = promptBuilder.detectPlatform(tab.url)
  const config = promptBuilder.getPlatformConfig(platform)

  console.log('[PCP] Platform detected:', { platform, config })

  return {
    platform,
    canInject: platform !== 'unknown',
    config
  }
}

/**
 * Send profile to content script
 */
async function injectProfile(profile: PCPProfile) {
  const tab = await getActiveTab()
  if (!tab?.id) return { success: false, error: 'No active tab' }

  try {
    // Detect platform for proper prompt building
    const { platform } = await checkInjectionSupport()

    await chrome.tabs.sendMessage(tab.id, {
      type: 'INJECT_PROFILE',
      profile,
      platform
    })

    await saveState({ activeProfile: profile })
    return { success: true }
  } catch (error) {
    console.error('[PCP] Failed to inject profile:', error)
    return { success: false, error: (error as Error).message }
  }
}

/**
 * Clear profile from content script
 */
async function clearProfile() {
  const tab = await getActiveTab()
  if (!tab?.id) return { success: false, error: 'No active tab' }

  try {
    await chrome.tabs.sendMessage(tab.id, {
      type: 'CLEAR_PROFILE'
    })

    await saveState({ activeProfile: null })
    return { success: true }
  } catch (error) {
    console.error('[PCP] Failed to clear profile:', error)
    return { success: false, error: (error as Error).message }
  }
}

/**
 * ===== CLOUD SYNC OPERATIONS =====
 */

/**
 * Perform cloud sync
 */
async function performSync() {
  if (syncInProgress) {
    console.log('[PCP] Sync already in progress, skipping')
    return
  }

  syncInProgress = true

  try {
    const state = await getState()
    const result = await cloudAPI.syncProfiles(state.profiles)

    // Merge cloud profiles into local state
    let updatedProfiles = [...state.profiles]

    // Add downloaded profiles
    for (const downloaded of result.downloaded) {
      const exists = updatedProfiles.find(p => p.id === downloaded.id)
      if (!exists) {
        updatedProfiles.push({
          id: downloaded.id,
          name: downloaded.name,
          pcp: downloaded.pcp,
          personality: downloaded.personality,
          updatedAt: downloaded.updatedAt
        } as PCPProfile)
      }
    }

    // Update uploaded profiles with cloud IDs
    for (const uploaded of result.uploaded) {
      const idx = updatedProfiles.findIndex(p => p.id === uploaded.id)
      if (idx >= 0) {
        updatedProfiles[idx] = {
          ...updatedProfiles[idx],
          cloudId: uploaded.cloudId,
          updatedAt: uploaded.updatedAt
        } as PCPProfile & { cloudId: string; updatedAt: string }
      }
    }

    await saveState({ profiles: updatedProfiles })

    // Notify popup of sync completion
    chrome.runtime.sendMessage({
      type: 'SYNC_COMPLETE',
      data: {
        uploaded: result.uploaded.length,
        downloaded: result.downloaded.length,
        conflicts: result.conflicts.length
      }
    }).catch(() => {
      // Popup might not be open
    })

    console.log('[PCP] Sync complete:', result)
  } catch (error) {
    console.error('[PCP] Sync failed:', error)

    // Notify popup of sync error
    chrome.runtime.sendMessage({
      type: 'SYNC_ERROR',
      data: { error: (error as Error).message }
    }).catch(() => {})
  } finally {
    syncInProgress = false
  }
}

/**
 * Manual sync trigger
 */
async function triggerSync() {
  if (!cloudAPI.isAuthenticated()) {
    return {
      success: false,
      error: 'Not authenticated. Please sign in to PCP Cloud.'
    }
  }

  await performSync()
  return { success: true }
}

/**
 * ===== OAUTH FLOW =====
 */

/**
 * Initiate OAuth flow
 */
async function startOAuthFlow() {
  // Generate state for CSRF protection
  const state = btoa(JSON.stringify({
    tab: (await getActiveTab())?.id,
    timestamp: Date.now()
  }))

  // Construct OAuth URL
  const authUrl = new URL('https://cloud.pcp.cloud/oauth/authorize')
  authUrl.searchParams.set('response_type', 'code')
  authUrl.searchParams.set('client_id', 'pcp-browser-extension')
  authUrl.searchParams.set('redirect_uri', chrome.identity.getRedirectURL())
  authUrl.searchParams.set('state', state)
  authUrl.searchParams.set('scope', 'profile:read profile:write')

  // Launch OAuth flow
  chrome.tabs.create({ url: authUrl.toString() })
  return { success: true }
}

/**
 * Handle OAuth callback
 */
async function handleOAuthCallback(authCode: string) {
  try {
    await cloudAPI.authenticate(authCode)
    console.log('[PCP] Authentication successful')

    // Perform initial sync
    await performSync()

    // Notify success
    chrome.runtime.sendMessage({
      type: 'AUTH_SUCCESS',
      data: cloudAPI.getClientInfo()
    }).catch(() => {})

    // Close auth tab
    const tabs = await chrome.tabs.query({})
    for (const tab of tabs) {
      if (tab.url?.includes('cloud.pcp.cloud')) {
        chrome.tabs.remove(tab.id)
      }
    }

    return { success: true }
  } catch (error) {
    console.error('[PCP] Authentication failed:', error)
    return { success: false, error: (error as Error).message }
  }
}

/**
 * Logout from cloud
 */
async function logout() {
  await cloudAPI.logout()
  // Note: We don't clear identity on logout - user can re-auth automatically

  chrome.runtime.sendMessage({
    type: 'LOGOUT_SUCCESS'
  }).catch(() => {})

  return { success: true }
}

/**
 * ===== IDENTITY-BASED AUTH FLOW =====
 */

/**
 * Initiate adapter signup flow (creates identity)
 */
async function handleAdapterSignup(provider: string) {
  try {
    const result = await cloudAPI.adapterSignup(provider)

    // Open OAuth tab
    chrome.tabs.create({ url: result.authUrl })

    return { success: true, state: result.state }
  } catch (error) {
    console.error('[PCP] Adapter signup failed:', error)
    return { success: false, error: (error as Error).message }
  }
}

/**
 * Handle OAuth callback from adapter
 */
async function handleAdapterCallback(code: string, provider: string) {
  try {
    const result = await cloudAPI.completeAdapterSignup(code, provider)
    console.log('[PCP] Adapter signup completed:', result.userId)

    // Perform initial sync
    await performSync()

    // Notify success
    chrome.runtime.sendMessage({
      type: 'AUTH_SUCCESS',
      data: {
        ...cloudAPI.getClientInfo(),
        identity: cloudAPI.getIdentityInfo()
      }
    }).catch(() => {})

    // Close auth tabs
    const tabs = await chrome.tabs.query({})
    for (const tab of tabs) {
      if (tab.url?.includes('cloud.pcp.cloud') || tab.url?.includes('localhost:3001')) {
        chrome.tabs.remove(tab.id)
      }
    }

    return { success: true, userId: result.userId }
  } catch (error) {
    console.error('[PCP] Adapter callback failed:', error)
    return { success: false, error: (error as Error).message }
  }
}

/**
 * Clear identity (disconnect adapter)
 */
async function handleClearIdentity() {
  await cloudAPI.clearIdentity()
  await cloudAPI.logout()

  chrome.runtime.sendMessage({
    type: 'IDENTITY_CLEARED'
  }).catch(() => {})

  return { success: true }
}

/**
 * Re-authenticate with stored identity
 */
async function handleReauthIdentity() {
  try {
    if (!cloudAPI.hasIdentity()) {
      return { success: false, error: 'No identity stored. Please connect an adapter first.' }
    }

    await cloudAPI.authenticateWithIdentity()
    await performSync()

    chrome.runtime.sendMessage({
      type: 'AUTH_SUCCESS',
      data: {
        ...cloudAPI.getClientInfo(),
        identity: cloudAPI.getIdentityInfo()
      }
    }).catch(() => {})

    return { success: true }
  } catch (error) {
    console.error('[PCP] Re-auth failed:', error)
    return { success: false, error: (error as Error).message }
  }
}

/**
 * ===== MESSAGE HANDLER =====
 */

/**
 * Handle messages from web app (via content script or external)
 * These are identity transfer messages from /cloud page
 */
async function handleWebAppMessage(message: any, sender: chrome.runtime.MessageSender): Promise<{ success: boolean; error?: string }> {
  // Validate origin
  const origin = sender.url ? new URL(sender.url).origin : ''
  if (!ALLOWED_WEB_ORIGINS.includes(origin)) {
    console.warn('[PCP] Rejected message from unauthorized origin:', origin)
    return { success: false, error: 'Unauthorized origin' }
  }

  console.log('[PCP] Received web app message:', message.type, 'from', origin)

  switch (message.type) {
    case 'PCP_IDENTITY_TRANSFER':
      try {
        await cloudAPI.receiveIdentityFromWebApp(message)
        // After receiving identity, immediately authenticate
        await cloudAPI.authenticateWithIdentity()
        // Perform initial sync
        await performSync()
        return { success: true }
      } catch (error) {
        console.error('[PCP] Failed to receive identity:', error)
        return { success: false, error: (error as Error).message }
      }

    case 'PCP_CHECK_EXTENSION':
      // Web app checking if extension is installed
      return { success: true }

    case 'PCP_GET_STATUS':
      // Return current auth and identity status
      return {
        success: true,
        data: {
          authenticated: cloudAPI.isAuthenticated(),
          hasIdentity: cloudAPI.hasIdentity(),
          identity: cloudAPI.getIdentityInfo(),
          clientInfo: cloudAPI.getClientInfo()
        }
      }

    case 'PCP_REQUEST_SYNC':
      // Manual sync trigger from web app
      if (!cloudAPI.isAuthenticated()) {
        return { success: false, error: 'Not authenticated' }
      }
      await performSync()
      return { success: true }

    default:
      return { success: false, error: 'Unknown message type' }
  }
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('[PCP] Background received:', message.type)

  switch (message.type) {
    case 'GET_STATE':
      getState().then(state => sendResponse(state))
      return true

    case 'SET_STATE':
      saveState(message.data).then(state => sendResponse(state))
      return true

    case 'GET_PROFILES':
      getState().then(state => sendResponse(state.profiles))
      return true

    case 'SAVE_PROFILE':
      getState().then(async state => {
        const existing = state.profiles.findIndex(p => p.id === message.profile.id)
        const newProfiles = [...state.profiles]

        if (existing >= 0) {
          newProfiles[existing] = message.profile
        } else {
          newProfiles.push(message.profile)
        }

        const newState = await saveState({ profiles: newProfiles })

        // If authenticated, upload to cloud
        if (cloudAPI.isAuthenticated()) {
          cloudAPI.uploadProfile(message.profile).catch(err => {
            console.error('[PCP] Cloud upload failed:', err)
          })
        }

        sendResponse(newState.profiles)
      })
      return true

    case 'DELETE_PROFILE':
      getState().then(async state => {
        const profile = state.profiles.find(p => p.id === message.id)

        // Delete from cloud if it has a cloudId
        if (profile && (profile as any).cloudId) {
          cloudAPI.deleteProfile((profile as any).cloudId).catch(err => {
            console.error('[PCP] Cloud delete failed:', err)
          })
        }

        const newProfiles = state.profiles.filter(p => p.id !== message.id)
        saveState({ profiles: newProfiles }).then(state => sendResponse(state.profiles))
      })
      return true

    case 'INJECT_PROFILE':
      injectProfile(message.profile).then(result => sendResponse(result))
      return true

    case 'CLEAR_PROFILE':
      clearProfile().then(result => sendResponse(result))
      return true

    case 'CHECK_INJECTION':
      checkInjectionSupport().then(result => sendResponse(result))
      return true

    case 'CONTENT_SCRIPT_READY':
      console.log('[PCP] Content script ready for:', message.platform)
      // Notify popup if open
      chrome.runtime.sendMessage({
        type: 'CONTENT_READY',
        platform: message.platform
      }).catch(() => {
        // Popup might not be open, ignore error
      })
      break

    // Cloud sync messages
    case 'SYNC_NOW':
      triggerSync().then(result => sendResponse(result))
      return true

    case 'GET_CLOUD_STATUS':
      sendResponse(cloudAPI.getClientInfo())
      return true

    // Auth messages
    case 'START_OAUTH':
      startOAuthFlow().then(result => sendResponse(result))
      return true

    case 'LOGOUT':
      logout().then(result => sendResponse(result))
      return true

    // Identity-based auth messages
    case 'ADAPTER_SIGNUP':
      handleAdapterSignup(message.provider).then(result => sendResponse(result))
      return true

    case 'ADAPTER_CALLBACK':
      handleAdapterCallback(message.code, message.provider).then(result => sendResponse(result))
      return true

    case 'GET_IDENTITY':
      sendResponse(cloudAPI.getIdentityInfo())
      return true

    case 'HAS_IDENTITY':
      sendResponse({ hasIdentity: cloudAPI.hasIdentity() })
      return true

    case 'CLEAR_IDENTITY':
      handleClearIdentity().then(result => sendResponse(result))
      return true

    case 'REAUTH_IDENTITY':
      handleReauthIdentity().then(result => sendResponse(result))
      return true

    // Web app communication (via content script)
    case 'WEB_APP_MESSAGE':
      handleWebAppMessage(message.data, sender).then(result => sendResponse(result))
      return true

    // External messages from web app
    case 'PCP_IDENTITY_TRANSFER':
    case 'PCP_CHECK_EXTENSION':
    case 'PCP_GET_STATUS':
    case 'PCP_REQUEST_SYNC':
      handleWebAppMessage(message, sender).then(result => sendResponse(result))
      return true
  }

  return true // Keep message channel open for async response
})

/**
 * ===== INSTALLATION =====
 */

chrome.runtime.onInstalled.addListener(async (details) => {
  console.log('[PCP] Extension installed/updated:', details.reason)

  // Initialize extension
  await init()

  // Load sample profiles if first install
  if (details.reason === 'install') {
    const state = await getState()
    if (state.profiles.length === 0) {
      await loadSampleProfiles()
    }
  }

  // Open welcome page on first install
  if (details.reason === 'install') {
    chrome.tabs.create({ url: 'https://github.com/pcp-protocol/pcp-protocol' })
  }
})

/**
 * Load sample profiles for new users
 */
async function loadSampleProfiles() {
  const sampleProfiles: PCPProfile[] = [
    {
      id: 'sample-sarcastic-dev',
      name: 'Sarcastic Developer',
      pcp: '1.0.0',
      personality: {
        voice: {
          tone: { primary: 'sarcastic', confidence: 0.9 },
          formality: 0.2,
          humor: 0.95,
          sarcasm: 0.9,
          enthusiasm: 0.3,
          directness: 0.85
        },
        patterns: {
          sentence_length: { mean: 12, stddev: 5 },
          emoji_usage: { frequency: 'low', top_emojis: ['🙄', '💀', '😤'] },
          punctuation: { exclamation_frequency: 0.1, question_frequency: 0.3 }
        },
        domains: [
          { name: 'software development', confidence: 0.9 },
          { name: 'system design', confidence: 0.8 }
        ],
        values: [
          { name: 'code quality', sentiment: 'positive', confidence: 0.9 },
          { name: 'buzzwords', sentiment: 'negative', confidence: 0.95 }
        ],
        knowledge: {
          frequent_terms: ['refactor', 'technical debt', 'clean code', 'optimization'],
          topics: { primary: ['programming', 'software architecture'] }
        }
      }
    },
    {
      id: 'sample-enthusiastic-mentor',
      name: 'Enthusiastic Mentor',
      pcp: '1.0.0',
      personality: {
        voice: {
          tone: { primary: 'encouraging', confidence: 0.95 },
          formality: 0.4,
          humor: 0.7,
          sarcasm: 0.1,
          enthusiasm: 0.95,
          directness: 0.5
        },
        patterns: {
          sentence_length: { mean: 15, stddev: 6 },
          emoji_usage: { frequency: 'high', top_emojis: ['🎉', '✨', '💪', '🚀'] },
          punctuation: { exclamation_frequency: 0.6, question_frequency: 0.2 }
        },
        domains: [
          { name: 'teaching', confidence: 0.95 },
          { name: 'motivation', confidence: 0.9 }
        ],
        values: [
          { name: 'learning', sentiment: 'positive', confidence: 0.95 },
          { name: 'growth mindset', sentiment: 'positive', confidence: 0.9 }
        ],
        knowledge: {
          frequent_terms: ['awesome', 'great job', 'keep going', 'you got this'],
          topics: { primary: ['education', 'personal development'] }
        }
      }
    }
  ]

  await saveState({ profiles: sampleProfiles })
  console.log('[PCP] Sample profiles loaded')
}

/**
 * ===== KEEP ALIVE =====
 */

// Keep service worker alive (Chrome aggressively terminates inactive SWs)
chrome.alarms.create('keepAlive', { periodInMinutes: 1 })
chrome.alarms.onAlarm.addListener(() => {
  // Ping to keep alive
  console.log('[PCP] Keep-alive ping')
})

// Initialize on load
init()
