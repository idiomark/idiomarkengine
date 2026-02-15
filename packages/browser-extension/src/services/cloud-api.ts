/**
 * PCP Cloud API Client
 * Handles synchronization with PCP Cloud storage service
 *
 * Features:
 * - Profile CRUD operations
 * - Encrypted storage
 * - Cross-device sync
 * - OAuth authentication
 * - Offline caching
 */

import type { PCPProfile } from '../types/extension.js'

/**
 * Cloud API configuration
 */
const CLOUD_API_CONFIG = {
  // Default to production, can be overridden for development
  baseUrl: typeof chrome !== 'undefined'
    ? 'https://api.pcp.cloud'
    : 'http://localhost:3001',
  apiVersion: 'v1',
  timeout: 10000
}

/**
 * Authentication state
 */
interface AuthState {
  accessToken?: string
  refreshToken?: string
  userId?: string
  expiresAt?: number
}

/**
 * API response wrapper
 */
interface APIResponse<T> {
  success: boolean
  data?: T
  error?: {
    code: string
    message: string
  }
}

/**
 * Cloud profile with metadata
 */
export interface CloudProfile extends PCPProfile {
  cloudId: string
  createdAt: string
  updatedAt: string
  version: number
  isPublic: boolean
  shareToken?: string
}

/**
 * Sync state
 */
interface SyncState {
  lastSyncAt: number
  pendingUploads: string[]
  pendingDownloads: string[]
  conflictProfiles: string[]
}

/**
 * PCP Cloud API Client
 */
export class CloudAPIClient {
  private authState: AuthState = {}
  private syncState: SyncState = {
    lastSyncAt: 0,
    pendingUploads: [],
    pendingDownloads: [],
    conflictProfiles: []
  }

  /**
   * Initialize API client
   */
  async init(): Promise<void> {
    // Load auth state from storage
    await this.loadAuthState()

    // Load sync state from storage
    await this.loadSyncState()

    console.log('[PCP Cloud] Initialized', {
      authenticated: !!this.authState.accessToken,
      lastSync: new Date(this.syncState.lastSyncAt)
    })
  }

  /**
   * ===== AUTHENTICATION =====
   */

  /**
   * Authenticate with OAuth code
   */
  async authenticate(authCode: string): Promise<AuthState> {
    const response = await this.fetchAPI<{
      access_token: string
      refresh_token: string
      user_id: string
      expires_in: number
    }>('/auth/oauth', {
      method: 'POST',
      body: JSON.stringify({
        code: authCode,
        grant_type: 'authorization_code',
        client_id: 'pcp-browser-extension'
      })
    })

    if (response.success && response.data) {
      this.authState = {
        accessToken: response.data.access_token,
        refreshToken: response.data.refresh_token,
        userId: response.data.user_id,
        expiresAt: Date.now() + (response.data.expires_in * 1000)
      }

      await this.saveAuthState()
      return this.authState
    }

    throw new Error(response.error?.message || 'Authentication failed')
  }

  /**
   * Refresh access token
   */
  private async refreshAccessToken(): Promise<void> {
    if (!this.authState.refreshToken) {
      throw new Error('No refresh token available')
    }

    const response = await this.fetchAPI<{
      access_token: string
      expires_in: number
    }>('/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({
        refresh_token: this.authState.refreshToken
      })
    })

    if (response.success && response.data) {
      this.authState.accessToken = response.data.access_token
      this.authState.expiresAt = Date.now() + (response.data.expires_in * 1000)
      await this.saveAuthState()
    } else {
      // Clear auth if refresh fails
      await this.logout()
      throw new Error('Token refresh failed')
    }
  }

  /**
   * Logout and clear auth state
   */
  async logout(): Promise<void> {
    this.authState = {}
    await chrome.storage.local.remove('pcp_auth_state')
    console.log('[PCP Cloud] Logged out')
  }

  /**
   * Check if authenticated
   */
  isAuthenticated(): boolean {
    const { accessToken, expiresAt } = this.authState
    return !!accessToken && (!expiresAt || expiresAt > Date.now())
  }

  /**
   * ===== PROFILE OPERATIONS =====
   */

  /**
   * Upload profile to cloud
   */
  async uploadProfile(profile: PCPProfile): Promise<CloudProfile> {
    this.ensureAuthenticated()

    const response = await this.fetchAPI<CloudProfile>('/profiles', {
      method: 'POST',
      body: JSON.stringify({
        profile: this.encryptProfile(profile),
        name: profile.name,
        is_public: false
      })
    })

    if (response.success && response.data) {
      console.log('[PCP Cloud] Profile uploaded:', response.data.cloudId)
      return response.data
    }

    throw new Error(response.error?.message || 'Upload failed')
  }

  /**
   * Update existing profile
   */
  async updateProfile(cloudId: string, profile: PCPProfile): Promise<CloudProfile> {
    this.ensureAuthenticated()

    const response = await this.fetchAPI<CloudProfile>(`/profiles/${cloudId}`, {
      method: 'PUT',
      body: JSON.stringify({
        profile: this.encryptProfile(profile),
        version: 1 // Increment version
      })
    })

    if (response.success && response.data) {
      console.log('[PCP Cloud] Profile updated:', cloudId)
      return response.data
    }

    throw new Error(response.error?.message || 'Update failed')
  }

  /**
   * Delete profile from cloud
   */
  async deleteProfile(cloudId: string): Promise<void> {
    this.ensureAuthenticated()

    const response = await this.fetchAPI<void>(`/profiles/${cloudId}`, {
      method: 'DELETE'
    })

    if (!response.success) {
      throw new Error(response.error?.message || 'Delete failed')
    }

    console.log('[PCP Cloud] Profile deleted:', cloudId)
  }

  /**
   * Get all profiles from cloud
   */
  async getProfiles(): Promise<CloudProfile[]> {
    this.ensureAuthenticated()

    const response = await this.fetchAPI<CloudProfile[]>('/profiles', {
      method: 'GET'
    })

    if (response.success && response.data) {
      return response.data.map(p => this.decryptProfile(p))
    }

    throw new Error(response.error?.message || 'Failed to fetch profiles')
  }

  /**
   * Get specific profile by ID
   */
  async getProfile(cloudId: string): Promise<CloudProfile | null> {
    this.ensureAuthenticated()

    const response = await this.fetchAPI<CloudProfile>(`/profiles/${cloudId}`, {
      method: 'GET'
    })

    if (response.success && response.data) {
      return this.decryptProfile(response.data)
    }

    return null
  }

  /**
   * Share profile with generated token
   */
  async shareProfile(cloudId: string): Promise<string> {
    this.ensureAuthenticated()

    const response = await this.fetchAPI<{ share_token: string }>(`/profiles/${cloudId}/share`, {
      method: 'POST'
    })

    if (response.success && response.data) {
      return response.data.share_token
    }

    throw new Error(response.error?.message || 'Share failed')
  }

  /**
   * Import profile from share token
   */
  async importProfile(shareToken: string): Promise<CloudProfile> {
    const response = await this.fetchAPI<CloudProfile>(`/profiles/import/${shareToken}`, {
      method: 'GET'
    })

    if (response.success && response.data) {
      return this.decryptProfile(response.data)
    }

    throw new Error(response.error?.message || 'Import failed')
  }

  /**
   * ===== SYNC OPERATIONS =====
   */

  /**
   * Sync local profiles with cloud
   */
  async syncProfiles(localProfiles: PCPProfile[]): Promise<{
    uploaded: CloudProfile[]
    downloaded: CloudProfile[]
    conflicts: CloudProfile[]
  }> {
    if (!this.isAuthenticated()) {
      console.log('[PCP Cloud] Skipping sync - not authenticated')
      return { uploaded: [], downloaded: [], conflicts: [] }
    }

    console.log('[PCP Cloud] Starting sync...')

    const cloudProfiles = await this.getProfiles()
    const result = {
      uploaded: [] as CloudProfile[],
      downloaded: [] as CloudProfile[],
      conflicts: [] as CloudProfile[]
    }

    // Find profiles to upload (not in cloud)
    for (const local of localProfiles) {
      const cloudMatch = cloudProfiles.find(c => c.id === local.id)

      if (!cloudMatch) {
        // Upload new profile
        try {
          const uploaded = await this.uploadProfile(local)
          result.uploaded.push(uploaded)
        } catch (error) {
          console.error('[PCP Cloud] Upload failed:', local.id, error)
        }
      } else {
        // Check for conflicts (cloud has newer version)
        const localDate = new Date(local.updatedAt || Date.now())
        const cloudDate = new Date(cloudMatch.updatedAt)

        if (cloudDate > localDate) {
          // Cloud version is newer - mark for download
          result.downloaded.push(cloudMatch)
        } else if (localDate > cloudDate) {
          // Local version is newer - upload
          try {
            const uploaded = await this.updateProfile(cloudMatch.cloudId, local)
            result.uploaded.push(uploaded)
          } catch (error) {
            console.error('[PCP Cloud] Update failed:', local.id, error)
          }
        }
      }
    }

    // Find profiles to download (not in local)
    for (const cloud of cloudProfiles) {
      const localMatch = localProfiles.find(l => l.id === cloud.id)
      if (!localMatch && !result.downloaded.includes(cloud)) {
        result.downloaded.push(cloud)
      }
    }

    // Update sync state
    this.syncState.lastSyncAt = Date.now()
    await this.saveSyncState()

    console.log('[PCP Cloud] Sync complete:', {
      uploaded: result.uploaded.length,
      downloaded: result.downloaded.length,
      conflicts: result.conflicts.length
    })

    return result
  }

  /**
   * ===== ENCRYPTION =====
   */

  /**
   * Encrypt profile for cloud storage
   * Note: This is a placeholder. Real implementation would use Libsodium.
   */
  private encryptProfile(profile: PCPProfile): string {
    // TODO: Implement proper encryption using Libsodium
    // For now, just encode as base64
    const json = JSON.stringify(profile)
    return btoa(json)
  }

  /**
   * Decrypt profile from cloud storage
   */
  private decryptProfile(cloudProfile: CloudProfile): CloudProfile {
    // TODO: Implement proper decryption using Libsodium
    // For now, just decode from base64
    const decrypted = { ...cloudProfile }

    // If profile is encrypted (doesn't have cloudId yet), decrypt it
    if (typeof (cloudProfile as any).personality === 'string') {
      try {
        const json = atob((cloudProfile as any).personality)
        ;(decrypted as any).personality = JSON.parse(json)
      } catch (error) {
        console.error('[PCP Cloud] Decryption failed:', error)
      }
    }

    return decrypted
  }

  /**
   * ===== STORAGE HELPERS =====
   */

  /**
   * Save auth state to chrome.storage
   */
  private async saveAuthState(): Promise<void> {
    await chrome.storage.local.set({ pcp_auth_state: this.authState })
  }

  /**
   * Load auth state from chrome.storage
   */
  private async loadAuthState(): Promise<void> {
    const result = await chrome.storage.local.get('pcp_auth_state')
    if (result.pcp_auth_state) {
      this.authState = result.pcp_auth_state as AuthState

      // Auto-refresh if expired
      if (this.authState.expiresAt && this.authState.expiresAt < Date.now()) {
        await this.refreshAccessToken()
      }
    }
  }

  /**
   * Save sync state to chrome.storage
   */
  private async saveSyncState(): Promise<void> {
    await chrome.storage.local.set({ pcp_sync_state: this.syncState })
  }

  /**
   * Load sync state from chrome.storage
   */
  private async loadSyncState(): Promise<void> {
    const result = await chrome.storage.local.get('pcp_sync_state')
    if (result.pcp_sync_state) {
      this.syncState = result.pcp_sync_state as SyncState
    }
  }

  /**
   * ===== API HELPERS =====
   */

  /**
   * Ensure user is authenticated, throw if not
   */
  private ensureAuthenticated(): void {
    if (!this.isAuthenticated()) {
      throw new Error('Not authenticated. Please sign in to PCP Cloud.')
    }
  }

  /**
   * Make authenticated API request
   */
  private async fetchAPI<T>(endpoint: string, options: RequestInit = {}): Promise<APIResponse<T>> {
    // Auto-refresh token if needed
    if (this.authState.expiresAt && this.authState.expiresAt < Date.now()) {
      await this.refreshAccessToken()
    }

    const url = `${CLOUD_API_CONFIG.baseUrl}/api${CLOUD_API_CONFIG.apiVersion}${endpoint}`

    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      'X-Client-Version': chrome.runtime.getManifest().version,
      'X-Client-Platform': 'browser-extension'
    }

    if (this.authState.accessToken) {
      headers['Authorization'] = `Bearer ${this.authState.accessToken}`
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
        signal: AbortSignal.timeout(CLOUD_API_CONFIG.timeout)
      })

      const data = await response.json()

      if (!response.ok) {
        return {
          success: false,
          error: {
            code: data.error || 'API_ERROR',
            message: data.message || response.statusText
          }
        }
      }

      return {
        success: true,
        data: data as T
      }
    } catch (error) {
      return {
        success: false,
        error: {
          code: 'NETWORK_ERROR',
          message: (error as Error).message || 'Network request failed'
        }
      }
    }
  }

  /**
   * Get API client info for debugging
   */
  getClientInfo() {
    return {
      baseUrl: CLOUD_API_CONFIG.baseUrl,
      authenticated: this.isAuthenticated(),
      userId: this.authState.userId,
      lastSync: new Date(this.syncState.lastSyncAt)
    }
  }
}

// Export singleton instance
export const cloudAPI = new CloudAPIClient()

/**
 * Extend AbortSignal with timeout
 */
declare global {
  interface AbortSignal {
    timeout(ms: number): AbortSignal
  }
}

AbortSignal.timeout = (ms: number): AbortSignal => {
  const controller = new AbortController()
  setTimeout(() => controller.abort(), ms)
  return controller.signal
}
