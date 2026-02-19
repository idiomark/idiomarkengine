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
  // Cabinet API - the production cloud backend
  baseUrl: typeof chrome !== 'undefined' && chrome.runtime
    ? 'https://api.cabinet.pcpprotocol.com'
    : 'http://localhost:3001',
  apiVersion: 'v1',
  timeout: 30000, // Increased for extraction operations
  // Web app origin for postMessage communication
  webAppOrigin: 'https://pcpprotocol.com'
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
 * Stored identity for challenge-response authentication
 */
interface StoredIdentity {
  publicKey: string // Base64 encoded public key
  privateKey: CryptoKey // Web Crypto API key object (not serializable)
  userId?: string
  provider?: string
  createdAt: number
}

/**
 * Serializable identity for storage (private key exported as JWK)
 */
interface SerializableIdentity {
  publicKey: string
  privateKeyJwk: JsonWebKey
  userId?: string
  provider?: string
  createdAt: number
}

/**
 * Challenge response from server
 */
interface ChallengeResponse {
  challenge: string
  expiresAt: number
}

/**
 * Adapter signup response
 */
interface AdapterSignupResponse {
  userId: string
  publicKey: string
  message: string
}

/**
 * Identity received from web app via postMessage
 */
interface WebAppIdentity {
  type: 'PCP_IDENTITY_TRANSFER'
  privateKey: string // Base64 encoded private key (raw Ed25519)
  publicKey: string  // Base64 encoded public key
  userId: string
  provider: string
  timestamp: number
}

/**
 * Profile sync response from Cabinet API
 */
interface CabinetProfileResponse {
  id: string
  name: string
  specimen: any // The full PCP profile
  createdAt: string
  updatedAt: string
  version: number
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
  private identity: StoredIdentity | null = null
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

    // Load identity from storage
    await this.loadIdentity()

    // Load sync state from storage
    await this.loadSyncState()

    console.log('[PCP Cloud] Initialized', {
      authenticated: !!this.authState.accessToken,
      hasIdentity: !!this.identity,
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
   * ===== IDENTITY-BASED AUTHENTICATION =====
   */

  /**
   * Generate a new Ed25519 key pair for identity
   */
  private async generateKeyPair(): Promise<CryptoKeyPair> {
    const keyPair = await crypto.subtle.generateKey(
      {
        name: 'Ed25519',
        namedCurve: 'Ed25519'
      } as EcKeyGenParams,
      true, // extractable
      ['sign', 'verify']
    )
    return keyPair
  }

  /**
   * Export public key to base64 string
   */
  private async exportPublicKey(publicKey: CryptoKey): Promise<string> {
    const exported = await crypto.subtle.exportKey('raw', publicKey)
    return btoa(String.fromCharCode(...new Uint8Array(exported)))
  }

  /**
   * Export private key to JWK for storage
   */
  private async exportPrivateKey(privateKey: CryptoKey): Promise<JsonWebKey> {
    return await crypto.subtle.exportKey('jwk', privateKey)
  }

  /**
   * Import private key from JWK
   */
  private async importPrivateKey(jwk: JsonWebKey): Promise<CryptoKey> {
    return await crypto.subtle.importKey(
      'jwk',
      jwk,
      {
        name: 'Ed25519',
        namedCurve: 'Ed25519'
      } as EcKeyImportParams,
      true, // extractable
      ['sign']
    )
  }

  /**
   * Sign a challenge using the stored private key
   */
  async signChallenge(challenge: string, privateKey?: CryptoKey): Promise<string> {
    const key = privateKey || this.identity?.privateKey
    if (!key) {
      throw new Error('No private key available for signing')
    }

    const encoder = new TextEncoder()
    const data = encoder.encode(challenge)

    const signature = await crypto.subtle.sign(
      {
        name: 'Ed25519'
      },
      key,
      data
    )

    // Return base64 encoded signature
    return btoa(String.fromCharCode(...new Uint8Array(signature)))
  }

  /**
   * Sign up via adapter OAuth and create identity
   * This initiates the OAuth flow and creates a new identity
   */
  async adapterSignup(provider: string): Promise<{ authUrl: string; state: string }> {
    // Generate a new key pair for this identity
    const keyPair = await this.generateKeyPair()
    const publicKeyBase64 = await this.exportPublicKey(keyPair.publicKey)

    // Generate state for CSRF protection
    const state = btoa(JSON.stringify({
      provider,
      timestamp: Date.now(),
      publicKey: publicKeyBase64
    }))

    // Store the private key temporarily during OAuth flow
    const tempIdentity: StoredIdentity = {
      publicKey: publicKeyBase64,
      privateKey: keyPair.privateKey,
      createdAt: Date.now(),
      provider
    }
    this.identity = tempIdentity

    // Store temporarily (will be confirmed after OAuth callback)
    await this.saveIdentityTemp(publicKeyBase64, keyPair.privateKey, provider)

    // Construct OAuth URL
    const authUrl = new URL(`${CLOUD_API_CONFIG.baseUrl}/oauth/${provider}/authorize`)
    authUrl.searchParams.set('response_type', 'code')
    authUrl.searchParams.set('client_id', 'pcp-browser-extension')
    authUrl.searchParams.set('redirect_uri', chrome.identity.getRedirectURL())
    authUrl.searchParams.set('state', state)
    authUrl.searchParams.set('scope', 'identity')
    authUrl.searchParams.set('public_key', publicKeyBase64)

    return {
      authUrl: authUrl.toString(),
      state
    }
  }

  /**
   * Complete adapter signup after OAuth callback
   */
  async completeAdapterSignup(authCode: string, provider: string): Promise<AdapterSignupResponse> {
    // Load the temp identity
    const tempIdentity = await this.loadIdentityTemp()
    if (!tempIdentity) {
      throw new Error('No pending identity found. Please restart the signup process.')
    }

    const response = await this.fetchAPI<AdapterSignupResponse>('/auth/adapter/complete', {
      method: 'POST',
      body: JSON.stringify({
        code: authCode,
        provider,
        public_key: tempIdentity.publicKey,
        client_id: 'pcp-browser-extension',
        redirect_uri: chrome.identity.getRedirectURL()
      })
    })

    if (response.success && response.data) {
      // Store the identity permanently
      this.identity = {
        publicKey: tempIdentity.publicKey,
        privateKey: tempIdentity.privateKey,
        userId: response.data.userId,
        provider,
        createdAt: Date.now()
      }

      await this.saveIdentity()

      // Clear temp identity
      await chrome.storage.local.remove('pcp_temp_identity')

      console.log('[PCP Cloud] Identity created for user:', response.data.userId)
      return response.data
    }

    throw new Error(response.error?.message || 'Adapter signup failed')
  }

  /**
   * Authenticate using stored identity (challenge-response)
   */
  async authenticateWithIdentity(): Promise<AuthState> {
    if (!this.identity) {
      await this.loadIdentity()
    }

    if (!this.identity) {
      throw new Error('No identity stored. Please connect an adapter first.')
    }

    // Request challenge from server
    const challengeResponse = await this.fetchAPI<ChallengeResponse>('/auth/challenge', {
      method: 'POST',
      body: JSON.stringify({
        public_key: this.identity.publicKey
      })
    })

    if (!challengeResponse.success || !challengeResponse.data) {
      throw new Error(challengeResponse.error?.message || 'Failed to get challenge')
    }

    // Sign the challenge
    const signature = await this.signChallenge(challengeResponse.data.challenge)

    // Submit signed challenge
    const authResponse = await this.fetchAPI<{
      access_token: string
      refresh_token: string
      user_id: string
      expires_in: number
    }>('/auth/challenge/verify', {
      method: 'POST',
      body: JSON.stringify({
        public_key: this.identity.publicKey,
        challenge: challengeResponse.data.challenge,
        signature
      })
    })

    if (authResponse.success && authResponse.data) {
      this.authState = {
        accessToken: authResponse.data.access_token,
        refreshToken: authResponse.data.refresh_token,
        userId: authResponse.data.user_id,
        expiresAt: Date.now() + (authResponse.data.expires_in * 1000)
      }

      // Update identity with userId if not set
      if (!this.identity.userId) {
        this.identity.userId = authResponse.data.user_id
        await this.saveIdentity()
      }

      await this.saveAuthState()
      console.log('[PCP Cloud] Authenticated via identity:', this.identity.userId)
      return this.authState
    }

    throw new Error(authResponse.error?.message || 'Challenge authentication failed')
  }

  /**
   * Check if identity is stored
   */
  hasIdentity(): boolean {
    return !!this.identity
  }

  /**
   * Get identity info (without private key)
   */
  getIdentityInfo(): { publicKey: string; userId?: string; provider?: string; createdAt: number } | null {
    if (!this.identity) return null
    return {
      publicKey: this.identity.publicKey,
      userId: this.identity.userId,
      provider: this.identity.provider,
      createdAt: this.identity.createdAt
    }
  }

  /**
   * Clear identity (for logout/disconnect)
   */
  async clearIdentity(): Promise<void> {
    this.identity = null
    await chrome.storage.local.remove('pcp_identity')
    console.log('[PCP Cloud] Identity cleared')
  }

  /**
   * Receive identity from web app via postMessage
   * This is called when the user clicks an adapter button on /cloud
   */
  async receiveIdentityFromWebApp(identityData: WebAppIdentity): Promise<void> {
    console.log('[PCP Cloud] Receiving identity from web app:', identityData.provider)

    // Validate the identity data
    if (!identityData.privateKey || !identityData.publicKey || !identityData.userId) {
      throw new Error('Invalid identity data received')
    }

    // Check timestamp is recent (within 5 minutes)
    const age = Date.now() - identityData.timestamp
    if (age > 5 * 60 * 1000) {
      throw new Error('Identity transfer expired')
    }

    // Import the private key from base64 raw format
    const privateKeyRaw = Uint8Array.from(atob(identityData.privateKey), c => c.charCodeAt(0))
    const privateKey = await crypto.subtle.importKey(
      'raw',
      privateKeyRaw,
      {
        name: 'Ed25519',
        namedCurve: 'Ed25519'
      } as EcKeyImportParams,
      true,
      ['sign']
    )

    // Store the identity
    this.identity = {
      publicKey: identityData.publicKey,
      privateKey,
      userId: identityData.userId,
      provider: identityData.provider,
      createdAt: Date.now()
    }

    await this.saveIdentity()
    console.log('[PCP Cloud] Identity stored successfully for user:', identityData.userId)
  }

  /**
   * Import identity from base64-encoded private key string
   * Used when receiving identity from web app
   */
  async importIdentityFromBase64(
    privateKeyBase64: string,
    publicKeyBase64: string,
    userId: string,
    provider: string
  ): Promise<void> {
    const privateKeyRaw = Uint8Array.from(atob(privateKeyBase64), c => c.charCodeAt(0))

    const privateKey = await crypto.subtle.importKey(
      'raw',
      privateKeyRaw,
      {
        name: 'Ed25519',
        namedCurve: 'Ed25519'
      } as EcKeyImportParams,
      true,
      ['sign']
    )

    this.identity = {
      publicKey: publicKeyBase64,
      privateKey,
      userId,
      provider,
      createdAt: Date.now()
    }

    await this.saveIdentity()
    console.log('[PCP Cloud] Identity imported for user:', userId)
  }

  /**
   * Save identity to chrome.storage
   */
  private async saveIdentity(): Promise<void> {
    if (!this.identity) return

    const privateKeyJwk = await this.exportPrivateKey(this.identity.privateKey)

    const serializable: SerializableIdentity = {
      publicKey: this.identity.publicKey,
      privateKeyJwk,
      userId: this.identity.userId,
      provider: this.identity.provider,
      createdAt: this.identity.createdAt
    }

    await chrome.storage.local.set({ pcp_identity: serializable })
    console.log('[PCP Cloud] Identity saved to storage')
  }

  /**
   * Load identity from chrome.storage
   */
  private async loadIdentity(): Promise<void> {
    const result = await chrome.storage.local.get('pcp_identity')
    if (result.pcp_identity) {
      const stored = result.pcp_identity as SerializableIdentity

      try {
        const privateKey = await this.importPrivateKey(stored.privateKeyJwk)

        this.identity = {
          publicKey: stored.publicKey,
          privateKey,
          userId: stored.userId,
          provider: stored.provider,
          createdAt: stored.createdAt
        }

        console.log('[PCP Cloud] Identity loaded from storage')
      } catch (error) {
        console.error('[PCP Cloud] Failed to load identity:', error)
        // Clear corrupted identity
        await chrome.storage.local.remove('pcp_identity')
      }
    }
  }

  /**
   * Save temporary identity during OAuth flow
   */
  private async saveIdentityTemp(publicKey: string, privateKey: CryptoKey, provider: string): Promise<void> {
    const privateKeyJwk = await this.exportPrivateKey(privateKey)

    await chrome.storage.local.set({
      pcp_temp_identity: {
        publicKey,
        privateKeyJwk,
        provider,
        createdAt: Date.now()
      }
    })
  }

  /**
   * Load temporary identity during OAuth flow
   */
  private async loadIdentityTemp(): Promise<{ publicKey: string; privateKey: CryptoKey; provider: string } | null> {
    const result = await chrome.storage.local.get('pcp_temp_identity')
    if (result.pcp_temp_identity) {
      const stored = result.pcp_temp_identity

      try {
        const privateKey = await this.importPrivateKey(stored.privateKeyJwk)
        return {
          publicKey: stored.publicKey,
          privateKey,
          provider: stored.provider
        }
      } catch (error) {
        console.error('[PCP Cloud] Failed to load temp identity:', error)
        return null
      }
    }
    return null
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
