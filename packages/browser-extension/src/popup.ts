/**
 * Popup Script
 * Handles UI logic for the extension popup
 */

import type { PCPProfile, ExtensionState } from './types/extension.js'

console.log('[PCP] Popup loaded')

// DOM Elements
const elements = {
  status: document.getElementById('status'),
  statusText: document.querySelector('.status-text'),
  statusDot: document.querySelector('.status-dot'),
  platformName: document.getElementById('platformName'),
  platformStatus: document.getElementById('platformStatus'),
  platformIcon: document.getElementById('platformIcon'),
  platformInfo: document.getElementById('platformInfo'),
  activeProfileSection: document.getElementById('activeProfileSection'),
  activeProfile: document.getElementById('activeProfile'),
  clearBtn: document.getElementById('clearBtn'),
  profileList: document.getElementById('profileList'),
  importBtn: document.getElementById('importBtn'),
  fileInput: document.getElementById('fileInput') as HTMLInputElement,
  createProfileBtn: document.getElementById('createProfileBtn'),
  profileEditorModal: document.getElementById('profileEditorModal'),
  closeEditorBtn: document.getElementById('closeEditorBtn'),
  profileEditor: document.getElementById('profileEditor')
}

// State
let currentState: ExtensionState | null = null
let currentPlatform: { platform: string | null; canInject: boolean } | null = null

/**
 * Initialize popup
 */
async function init() {
  try {
    // Get state and platform info in parallel
    const [state, platformInfo] = await Promise.all([
      sendMessage('GET_STATE'),
      sendMessage('CHECK_INJECTION')
    ])

    currentState = state
    currentPlatform = platformInfo

    console.log('[PCP] State:', state)
    console.log('[PCP] Platform:', platformInfo)

    updateUI()
  } catch (error) {
    console.error('[PCP] Init error:', error)
    showError('Failed to initialize')
  }
}

/**
 * Send message to background
 */
function sendMessage(type: string, data?: any): Promise<any> {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage({ type, data }, (response) => {
      if (chrome.runtime.lastError) {
        reject(chrome.runtime.lastError)
      } else {
        resolve(response)
      }
    })
  })
}

/**
 * Update all UI elements
 */
function updateUI() {
  updateStatus()
  updatePlatformInfo()
  updateActiveProfile()
  updateProfileList()
  setupEventListeners()
}

/**
 * Update status indicator
 */
function updateStatus() {
  if (!currentPlatform?.canInject) {
    elements.statusText!.textContent = 'Not supported'
    elements.statusDot!.setAttribute('data-status', 'error')
    return
  }

  if (currentState?.activeProfile) {
    elements.statusText!.textContent = 'Active'
    elements.statusDot!.setAttribute('data-status', 'active')
  } else {
    elements.statusText!.textContent = 'Ready'
    elements.statusDot!.setAttribute('data-status', 'ready')
  }
}

/**
 * Update platform detection info
 */
function updatePlatformInfo() {
  if (!currentPlatform) {
    elements.platformName!.textContent = 'Detecting...'
    return
  }

  if (!currentPlatform.platform) {
    elements.platformName!.textContent = 'Not supported'
    elements.platformStatus!.textContent = 'Navigate to ChatGPT or Claude'
    elements.platformIcon!.textContent = '⚠️'
    elements.platformIcon!.className = 'platform-icon warning'
    return
  }

  if (currentPlatform.platform === 'chatgpt') {
    elements.platformName!.textContent = 'ChatGPT'
    elements.platformStatus!.textContent = 'Personality injection ready'
    elements.platformIcon!.innerHTML = `<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-.5157 4.9108 48.3 48.3 0 0 0-.5157.6681l-.0175.0263a36.827 36.827 0 0 1-2.2253 2.8125 39.095 39.095 0 0 1-1.2706-1.4352 48.3 48.3 0 0 0-.5157-.6681 5.9847 5.9847 0 0 0 .5157-4.9108 6.0462 6.0462 0 0 1 6.5098-2.9 6.0651 6.0651 0 0 1 10.2757 2.1814z"/></svg>`
    elements.platformIcon!.className = 'platform-icon chatgpt'
  } else if (currentPlatform.platform === 'claude') {
    elements.platformName!.textContent = 'Claude'
    elements.platformStatus!.textContent = 'Personality injection ready'
    elements.platformIcon!.innerHTML = `<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14H9v-2h2v2zm0-4H9V7h2v5z"/></svg>`
    elements.platformIcon!.className = 'platform-icon claude'
  }
}

/**
 * Update active profile display
 */
function updateActiveProfile() {
  if (!currentState?.activeProfile) {
    elements.activeProfileSection!.setAttribute('style', 'display: none;')
    return
  }

  elements.activeProfileSection!.removeAttribute('style')
  const profile = currentState.activeProfile

  elements.activeProfile!.innerHTML = `
    <div class="profile-card active">
      <div class="profile-header">
        <div class="profile-avatar">
          ${profile.name.charAt(0).toUpperCase()}
        </div>
        <div class="profile-info">
          <div class="profile-name">${profile.name}</div>
          <div class="profile-meta">PCP v${profile.pcp}</div>
        </div>
      </div>
      <div class="profile-traits">
        <span class="trait">${profile.personality.voice.tone.primary}</span>
        <span class="trait">${Math.round(profile.personality.voice.formality * 100)}% formal</span>
        <span class="trait">${Math.round(profile.personality.voice.humor * 100)}% humor</span>
      </div>
    </div>
  `
}

/**
 * Update profile list
 */
function updateProfileList() {
  if (!currentState?.profiles || currentState.profiles.length === 0) {
    elements.profileList!.innerHTML = `
      <div class="empty-state">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
          <circle cx="9" cy="7" r="4"/>
          <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>
        </svg>
        <p>No profiles yet</p>
        <p class="hint">Import a .pcp file to get started</p>
      </div>
    `
    return
  }

  const activeId = currentState.activeProfile?.id

  elements.profileList!.innerHTML = currentState.profiles.map(profile => `
    <div class="profile-card ${profile.id === activeId ? 'active' : ''}"
         data-profile-id="${profile.id}">
      <div class="profile-header">
        <div class="profile-avatar">${profile.name.charAt(0).toUpperCase()}</div>
        <div class="profile-info">
          <div class="profile-name">${profile.name}</div>
          <div class="profile-meta">${profile.personality.voice.tone.primary}</div>
        </div>
        ${profile.id === activeId
          ? '<div class="active-badge">Active</div>'
          : '<button class="btn-icon delete-btn" data-delete-id="' + profile.id + '" title="Delete">×</button>'
        }
      </div>
      <div class="profile-traits">
        <span class="trait">${Math.round(profile.personality.voice.formality * 100)}% formal</span>
        <span class="trait">${Math.round(profile.personality.voice.humor * 100)}% humor</span>
        <span class="trait">${Math.round(profile.personality.voice.sarcasm * 100)}% sarcasm</span>
      </div>
      ${profile.id !== activeId ? `
        <button class="btn btn-primary btn-small inject-btn" data-inject-id="${profile.id}">
          Inject Personality
        </button>
      ` : ''}
    </div>
  `).join('')
}

/**
 * Setup event listeners
 */
function setupEventListeners() {
  // Create profile button - open Profile Editor
  elements.createProfileBtn?.addEventListener('click', () => {
    openProfileEditor()
  })

  // Close editor button
  elements.closeEditorBtn?.addEventListener('click', () => {
    closeProfileEditor()
  })

  // Close modal on overlay click
  elements.profileEditorModal?.addEventListener('click', (e) => {
    if (e.target === elements.profileEditorModal) {
      closeProfileEditor()
    }
  })

  // Listen for profile save event from Profile Editor
  elements.profileEditor?.addEventListener('profile-save', async (e: any) => {
    const profile = e.detail.profile
    await saveProfileFromEditor(profile)
    closeProfileEditor()
  })

  // Listen for profile cancel event from Profile Editor
  elements.profileEditor?.addEventListener('profile-cancel', () => {
    closeProfileEditor()
  })

  // Clear active profile
  elements.clearBtn!.addEventListener('click', async () => {
    try {
      await sendMessage('CLEAR_PROFILE')
      currentState!.activeProfile = null
      updateUI()
    } catch (error) {
      console.error('[PCP] Clear error:', error)
    }
  })

  // Import button
  elements.importBtn!.addEventListener('click', () => {
    elements.fileInput!.click()
  })

  // File input
  elements.fileInput!.addEventListener('change', async (e) => {
    const file = (e.target as HTMLInputElement).files?.[0]
    if (!file) return

    try {
      const text = await file.text()
      const data = JSON.parse(text)

      const profile: PCPProfile = {
        id: data.id || `imported-${Date.now()}`,
        name: data.metadata?.entity?.name || data.name || 'Imported Profile',
        pcp: data.pcp || '1.0.0',
        personality: data.personality
      }

      await sendMessage('SAVE_PROFILE', { profile })
      currentState!.profiles.push(profile)
      updateUI()
    } catch (error) {
      console.error('[PCP] Import error:', error)
      alert('Failed to import profile. Please check the file format.')
    }
  })

  // Profile list clicks (event delegation)
  elements.profileList!.addEventListener('click', async (e) => {
    const target = e.target as HTMLElement

    // Inject button
    const injectBtn = target.closest('.inject-btn') as HTMLElement
    if (injectBtn) {
      const profileId = injectBtn.getAttribute('data-inject-id')
      const profile = currentState!.profiles.find(p => p.id === profileId)

      if (profile) {
        try {
          await sendMessage('INJECT_PROFILE', { profile })
          currentState!.activeProfile = profile
          updateUI()
        } catch (error) {
          console.error('[PCP] Inject error:', error)
        }
      }
      return
    }

    // Delete button
    const deleteBtn = target.closest('.delete-btn') as HTMLElement
    if (deleteBtn) {
      const profileId = deleteBtn.getAttribute('data-delete-id')
      if (confirm('Delete this profile?')) {
        try {
          await sendMessage('DELETE_PROFILE', { id: profileId })
          currentState!.profiles = currentState!.profiles.filter(p => p.id !== profileId)
          updateUI()
        } catch (error) {
          console.error('[PCP] Delete error:', error)
        }
      }
      return
    }
  })
}

/**
 * Show error message
 */
function showError(message: string) {
  elements.statusText!.textContent = 'Error'
  elements.statusDot!.setAttribute('data-status', 'error')
  console.error('[PCP]', message)
}

/**
 * Open Profile Editor modal
 */
function openProfileEditor(profile?: PCPProfile) {
  if (!elements.profileEditor || !elements.profileEditorModal) return

  // Set profile on the editor component
  if (profile) {
    (elements.profileEditor as any).profile = profile
  } else {
    (elements.profileEditor as any).profile = null
  }

  // Show modal
  elements.profileEditorModal.style.display = 'flex'
}

/**
 * Close Profile Editor modal
 */
function closeProfileEditor() {
  if (!elements.profileEditorModal) return
  elements.profileEditorModal.style.display = 'none'
}

/**
 * Save profile from editor
 */
async function saveProfileFromEditor(profile: any) {
  try {
    // Convert to PCP format
    const pcpProfile: PCPProfile = {
      id: `profile-${Date.now()}`,
      name: profile.name,
      pcp: profile.version,
      personality: {
        voice: {
          tone: profile.personality.voice.tone,
          primary: profile.personality.voice.tone > 0.5 ? 'professional' : 'casual',
          formality: profile.personality.voice.formality,
          humor: profile.personality.voice.humor,
          sarcasm: profile.personality.voice.sarcasm,
          enthusiasm: profile.personality.voice.enthusiasm,
          directness: profile.personality.voice.directness
        },
        patterns: {
          emojiFrequency: profile.personality.patterns.emojiFrequency,
          sentenceLength: profile.personality.patterns.sentenceLength,
          punctuation: profile.personality.patterns.punctuation
        },
        domains: profile.personality.domains || [],
        values: profile.personality.values || [],
        knowledge: profile.personality.knowledge || []
      }
    }

    await sendMessage('SAVE_PROFILE', { profile: pcpProfile })
    currentState!.profiles.push(pcpProfile)
    updateUI()
  } catch (error) {
    console.error('[PCP] Save profile error:', error)
    alert('Failed to save profile')
  }
}

// Initialize on load
init()
