// src/popup/popup.ts

import type { IdiomarkProfile } from '../types/profile'
import type { Platform } from '../types/platform'
import { PLATFORM_CONFIGS } from '../types/platform'
import { detectPlatform } from '../detectors/platform-detector'
import { idiomarkToCustomInstructions } from '../converters/custom-instructions'
import { parseProfileFile } from '../import/profile-import'
import type { ExtensionMessage, MessageResponse, GetProfilesResponse, GetActiveProfileResponse, InjectIntoTabResponse } from '../background/background'

/**
 * Idiomark Browser Extension Injector - Popup Controller
 *
 * Manages the extension popup UI, including profile selection,
 * platform detection, and profile injection.
 */

interface ProfileWithId extends IdiomarkProfile {
  _id: string
}

/**
 * Popup controller class
 */
class PopupController {
  // UI Elements
  private platformBadge: HTMLElement
  private platformName: HTMLElement
  private profileList: HTMLElement
  private emptyState: HTMLElement
  private injectButton: HTMLButtonElement
  private injectStatus: HTMLElement
  private settingsButton: HTMLButtonElement
  private importButton: HTMLButtonElement
  private copyPromptButton: HTMLButtonElement
  private exportButton: HTMLButtonElement
  private editButton: HTMLButtonElement
  private fileInput: HTMLInputElement

  // State
  private currentPlatform: Platform = 'unknown'
  private profiles: ProfileWithId[] = []
  private activeProfileId: string | null = null

  constructor() {
    // Cache DOM elements
    this.platformBadge = document.getElementById('platformBadge')!
    this.platformName = document.getElementById('platformName')!
    this.profileList = document.getElementById('profileList')!
    this.emptyState = document.getElementById('emptyState')!
    this.injectButton = document.getElementById('injectButton') as HTMLButtonElement
    this.injectStatus = document.getElementById('injectStatus')!
    this.settingsButton = document.getElementById('settingsButton') as HTMLButtonElement
    this.importButton = document.getElementById('importButton') as HTMLButtonElement
    this.copyPromptButton = document.getElementById('copyPromptButton') as HTMLButtonElement
    this.exportButton = document.getElementById('exportButton') as HTMLButtonElement
    this.editButton = document.getElementById('editButton') as HTMLButtonElement
    this.fileInput = document.getElementById('fileInput') as HTMLInputElement
  }

  /**
   * Initialize the popup
   */
  async init(): Promise<void> {
    this.log('Initializing popup...')

    // Apply theme
    this.applyTheme()

    // Detect current platform
    await this.detectPlatform()

    // Load profiles
    await this.loadProfiles()

    // Set up event listeners
    this.setupEventListeners()

    this.log('Popup initialized')
  }

  /**
   * Apply theme based on stored settings
   */
  private async applyTheme(): Promise<void> {
    try {
      // Get settings directly from chrome.storage
      const result = await chrome.storage.local.get('settings')

      if (result.settings?.theme) {
        const theme = result.settings.theme
        if (theme === 'dark') {
          document.documentElement.setAttribute('data-theme', 'dark')
        } else if (theme === 'light') {
          document.documentElement.setAttribute('data-theme', 'light')
        } else {
          // System theme - check prefers-color-scheme
          if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
            document.documentElement.setAttribute('data-theme', 'dark')
          }
        }
      } else {
        // Default to system preference
        if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
          document.documentElement.setAttribute('data-theme', 'dark')
        }
      }
    } catch (error) {
      this.log('Failed to apply theme:', error)
      // Fallback to system preference
      if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        document.documentElement.setAttribute('data-theme', 'dark')
      }
    }
  }

  /**
   * Detect the platform of the current tab
   */
  private async detectPlatform(): Promise<void> {
    try {
      // Get the active tab
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })

      if (tab?.url) {
        this.currentPlatform = detectPlatform(tab.url)
        this.updatePlatformBadge()
      } else {
        this.currentPlatform = 'unknown'
        this.platformName.textContent = 'No tab'
      }
    } catch (error) {
      this.log('Failed to detect platform:', error)
      this.currentPlatform = 'unknown'
      this.platformName.textContent = 'Unknown'
    }
  }

  /**
   * Update the platform badge display
   */
  private updatePlatformBadge(): void {
    this.platformBadge.setAttribute('data-platform', this.currentPlatform)

    const platformNames: Record<Platform, string> = {
      chatgpt: 'ChatGPT',
      claude: 'Claude',
      gemini: 'Gemini',
      copilot: 'Copilot',
      perplexity: 'Perplexity',
      deepseek: 'DeepSeek',
      grok: 'Grok',
      character_ai: 'Character.AI',
      unknown: 'Unknown'
    }

    this.platformName.textContent = platformNames[this.currentPlatform]
  }

  /**
   * Load profiles from storage
   */
  private async loadProfiles(): Promise<void> {
    try {
      const response = await this.sendMessage({
        type: 'GET_PROFILES'
      })

      if (response.success && response.data) {
        const { profiles } = response.data as GetProfilesResponse
        this.profiles = profiles.map((profile: IdiomarkProfile) => ({
          ...profile,
          _id: profile.identity?.id || profile.metadata.created_at
        }))
      } else {
        this.profiles = []
      }

      // Load active profile
      await this.loadActiveProfile()

      // Render profiles
      this.renderProfiles()
    } catch (error) {
      this.log('Failed to load profiles:', error)
      this.profiles = []
      this.renderProfiles()
    }
  }

  /**
   * Load the active profile ID
   */
  private async loadActiveProfile(): Promise<void> {
    try {
      const response = await this.sendMessage({
        type: 'GET_ACTIVE_PROFILE'
      })

      if (response.success && (response.data as GetActiveProfileResponse | undefined)?.profile) {
        const profile = (response.data as GetActiveProfileResponse).profile!
        this.activeProfileId = profile.identity?.id || profile.metadata.created_at
      } else {
        this.activeProfileId = null
      }
    } catch (error) {
      this.log('Failed to load active profile:', error)
      this.activeProfileId = null
    }
  }

  /**
   * Render the profile list
   */
  private renderProfiles(): void {
    // Clear existing profiles (keep empty state)
    const profileItems = this.profileList.querySelectorAll('.profile-item')
    profileItems.forEach(item => item.remove())

    // Show/hide empty state
    if (this.profiles.length === 0) {
      this.emptyState.style.display = 'flex'
      this.updateActionButtons()
      return
    }

    this.emptyState.style.display = 'none'

    // Render each profile
    this.profiles.forEach(profile => {
      const item = this.createProfileItem(profile)
      this.profileList.appendChild(item)
    })

    this.updateActionButtons()
  }

  /**
   * Create a profile item element
   */
  private createProfileItem(profile: ProfileWithId): HTMLElement {
    const item = document.createElement('div')
    item.className = 'profile-item'
    item.dataset.profileId = profile._id

    if (profile._id === this.activeProfileId) {
      item.classList.add('active')
    }

    // Avatar
    const avatar = document.createElement('div')
    avatar.className = 'profile-avatar'

    if (profile.identity?.avatar_url) {
      const img = document.createElement('img')
      img.src = profile.identity.avatar_url
      img.alt = profile.identity.name || 'Profile'
      avatar.appendChild(img)
    } else {
      const fallback = document.createElement('span')
      fallback.className = 'profile-avatar-fallback'
      fallback.textContent = (profile.identity?.name || 'P').charAt(0).toUpperCase()
      avatar.appendChild(fallback)
    }

    // Info
    const info = document.createElement('div')
    info.className = 'profile-info'

    const name = document.createElement('div')
    name.className = 'profile-name'
    name.textContent = profile.identity?.name || 'Unnamed Profile'

    const description = document.createElement('div')
    description.className = 'profile-description'
    description.textContent = profile.metadata?.description || 'No description'

    info.appendChild(name)
    info.appendChild(description)

    // Delete button
    const deleteBtn = document.createElement('button')
    deleteBtn.className = 'profile-delete'
    deleteBtn.innerHTML = `
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M4 4L10 10M10 4L4 10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
      </svg>
    `
    deleteBtn.title = 'Delete profile'
    deleteBtn.onclick = (e) => {
      e.stopPropagation()
      this.deleteProfile(profile._id)
    }

    item.appendChild(avatar)
    item.appendChild(info)
    item.appendChild(deleteBtn)

    // Click handler
    item.onclick = () => this.selectProfile(profile._id)

    return item
  }

  /**
   * Select a profile
   */
  private async selectProfile(profileId: string): Promise<void> {
    try {
      const response = await this.sendMessage({
        type: 'SET_ACTIVE_PROFILE',
        profileId
      })

      if (response.success) {
        this.activeProfileId = profileId
        this.renderProfiles()
        this.log('Profile selected:', profileId)
      }
    } catch (error) {
      this.log('Failed to select profile:', error)
      this.showToast('Failed to select profile', 'error')
    }
  }

  /**
   * Delete a profile
   */
  private async deleteProfile(profileId: string): Promise<void> {
    if (!confirm('Are you sure you want to delete this profile?')) {
      return
    }

    try {
      const response = await this.sendMessage({
        type: 'DELETE_PROFILE',
        profileId
      })

      if (response.success && (response.data as { deleted: boolean } | undefined)?.deleted) {
        // Remove from local state
        this.profiles = this.profiles.filter(p => p._id !== profileId)

        // Clear active profile if it was deleted
        if (this.activeProfileId === profileId) {
          this.activeProfileId = null
        }

        this.renderProfiles()
        this.showToast('Profile deleted', 'success')
      }
    } catch (error) {
      this.log('Failed to delete profile:', error)
      this.showToast('Failed to delete profile', 'error')
    }
  }

  /**
   * Update action buttons state
   */
  private updateActionButtons(): void {
    const hasActiveProfile = this.activeProfileId !== null
    const isSupportedPlatform = this.currentPlatform !== 'unknown'

    this.injectButton.disabled = !hasActiveProfile || !isSupportedPlatform
    this.copyPromptButton.disabled = !hasActiveProfile
    this.exportButton.disabled = !hasActiveProfile
    this.editButton.disabled = !hasActiveProfile

    // Update inject button text
    if (!hasActiveProfile) {
      this.injectButton.querySelector('.inject-text')!.textContent = 'Select a Profile'
    } else if (!isSupportedPlatform) {
      this.injectButton.querySelector('.inject-text')!.textContent = 'Unsupported Platform'
    } else {
      this.injectButton.querySelector('.inject-text')!.textContent = 'Inject Profile'
    }
  }

  /**
   * Set up event listeners
   */
  private setupEventListeners(): void {
    // Inject button
    this.injectButton.addEventListener('click', () => this.injectProfile())

    // Import button
    this.importButton.addEventListener('click', () => this.fileInput.click())

    // File input
    this.fileInput.addEventListener('change', () => this.handleFileImport())

    // Copy prompt button
    this.copyPromptButton.addEventListener('click', () => this.copyPrompt())

    // Export button
    this.exportButton.addEventListener('click', () => this.exportProfile())

    // Edit button
    this.editButton.addEventListener('click', () => this.editProfile())

    // Settings button
    this.settingsButton.addEventListener('click', () => this.openSettings())
  }

  /**
   * Inject the active profile into the current tab
   */
  private async injectProfile(): Promise<void> {
    if (!this.activeProfileId) {
      this.showToast('Please select a profile first', 'error')
      return
    }

    if (this.currentPlatform === 'unknown') {
      this.showToast('Unsupported platform', 'error')
      return
    }

    try {
      // Get the active tab
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })

      if (!tab?.id) {
        this.showToast('Could not access current tab', 'error')
        return
      }

      // Show loading state
      this.injectButton.disabled = true
      this.injectButton.querySelector('.inject-text')!.textContent = 'Injecting...'

      // Send injection message
      const response = await this.sendMessage({
        type: 'INJECT_INTO_TAB',
        tabId: tab.id,
        profileId: this.activeProfileId
      })

      if (response.success && (response.data as InjectIntoTabResponse | undefined)?.injected) {
        this.showToast(`Injected into ${this.platformName.textContent}`, 'success')
        this.injectStatus.textContent = `Instructions copied - paste them into ${this.platformName.textContent} settings`
        this.injectStatus.className = 'inject-status success'

        // Open the platform's settings page so the user can paste.
        // Done here (not in the content script) so the page isn't navigated
        // away before the injection response reaches the background worker.
        const settingsUrl = PLATFORM_CONFIGS[this.currentPlatform].settingsUrl
        if (settingsUrl) {
          chrome.tabs.create({ url: settingsUrl })
        }

        // Clear status after 3 seconds
        setTimeout(() => {
          this.injectStatus.textContent = ''
        }, 3000)
      } else {
        throw new Error(response.error || 'Injection failed')
      }
    } catch (error) {
      this.log('Failed to inject profile:', error)
      this.showToast('Failed to inject profile', 'error')
      this.injectStatus.textContent = 'Injection failed'
      this.injectStatus.className = 'inject-status error'
    } finally {
      this.injectButton.disabled = false
      this.updateActionButtons()
    }
  }

  /**
   * Handle file import
   */
  private async handleFileImport(): Promise<void> {
    const file = this.fileInput.files?.[0]
    if (!file) return

    try {
      const text = await file.text()
      // Accepts native Idiomark profiles and .idiomark persona files
      const profile = parseProfileFile(text)

      // Add profile
      const response = await this.sendMessage({
        type: 'ADD_PROFILE',
        profile
      })

      if (response.success) {
        // Activate the first imported profile so inject is one click away
        const importedId = (response.data as { profileId: string } | undefined)?.profileId
        if (this.activeProfileId === null && importedId) {
          await this.selectProfile(importedId)
        }

        // Reload profiles
        await this.loadProfiles()
        this.showToast('Profile imported successfully', 'success')
      }
    } catch (error) {
      this.log('Failed to import profile:', error)
      const reason = error instanceof Error ? error.message : 'Unknown error'
      this.showToast(`Failed to import profile: ${reason}`, 'error')
    } finally {
      // Reset file input
      this.fileInput.value = ''
    }
  }

  /**
   * Copy the current prompt to clipboard
   */
  private async copyPrompt(): Promise<void> {
    const profile = this.profiles.find(p => p._id === this.activeProfileId)
    if (!profile) {
      this.showToast('No profile selected', 'error')
      return
    }

    try {
      // Convert to custom instructions
      const prompt = idiomarkToCustomInstructions(profile, this.currentPlatform)

      const text = typeof prompt === 'string' ? prompt : prompt.join('\n\n---\n\n')

      // Copy to clipboard
      await navigator.clipboard.writeText(text)

      this.showToast('Prompt copied to clipboard', 'success')
    } catch (error) {
      this.log('Failed to copy prompt:', error)
      this.showToast('Failed to copy prompt', 'error')
    }
  }

  /**
   * Export the current profile
   */
  private async exportProfile(): Promise<void> {
    const profile = this.profiles.find(p => p._id === this.activeProfileId)
    if (!profile) {
      this.showToast('No profile selected', 'error')
      return
    }

    try {
      // Create blob and download
      const { _id, ...profileWithoutId } = profile
      const json = JSON.stringify(profileWithoutId, null, 2)
      const blob = new Blob([json], { type: 'application/json' })
      const url = URL.createObjectURL(blob)

      const a = document.createElement('a')
      a.href = url
      a.download = `${profile.identity?.name || 'profile'}.idiomark.json`
      a.click()

      URL.revokeObjectURL(url)
      this.showToast('Profile exported', 'success')
    } catch (error) {
      this.log('Failed to export profile:', error)
      this.showToast('Failed to export profile', 'error')
    }
  }

  /**
   * Edit the current profile (placeholder)
   */
  private editProfile(): void {
    const profile = this.profiles.find(p => p._id === this.activeProfileId)
    if (!profile) {
      this.showToast('No profile selected', 'error')
      return
    }

    // For now, just export - in the future could open an editor
    this.showToast('Edit feature coming soon', 'error')
  }

  /**
   * Open settings (placeholder)
   */
  private openSettings(): void {
    // For now, just show a toast
    this.showToast('Settings coming soon', 'error')
  }

  /**
   * Show a toast notification
   */
  private showToast(message: string, type: 'success' | 'error' = 'success'): void {
    const toast = document.createElement('div')
    toast.className = `toast ${type}`
    toast.textContent = message
    document.body.appendChild(toast)

    setTimeout(() => {
      toast.classList.add('toastOut')
      setTimeout(() => toast.remove(), 300)
    }, 2000)
  }

  /**
   * Send a message to the background script.
   * The caller narrows response.data to the expected response type.
   */
  private sendMessage(message: ExtensionMessage): Promise<MessageResponse> {
    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage(message, (response) => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError)
        } else if (response?.success) {
          resolve(response)
        } else {
          reject(new Error(response?.error || 'Unknown error'))
        }
      })
    })
  }

  /**
   * Log a message to the console
   */
  private log(...args: unknown[]): void {
    console.log('[Idiomark Popup]', ...args)
  }
}

// Initialize the popup when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  const controller = new PopupController()
  controller.init().catch((error) => {
    console.error('[Idiomark Popup] Failed to initialize:', error)
  })
})

export { PopupController }
