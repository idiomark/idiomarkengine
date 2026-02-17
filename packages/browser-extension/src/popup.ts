/**
 * Popup Script - Status Only
 * Extension is a silent background worker. All configuration happens on the web dashboard.
 */

console.log('[PCP] Popup loaded')

// DOM Elements
const elements = {
  statusDot: document.querySelector('.status-dot'),
  statusText: document.querySelector('.status-text'),
  statusLabel: document.querySelector('.status-label'),
  openDashboardBtn: document.getElementById('openDashboardBtn'),
  platformName: document.getElementById('platformName'),
  platformStatus: document.getElementById('platformStatus')
}

// Cloud dashboard URL
const CLOUD_DASHBOARD_URL = 'https://cloud.pcp.cloud/cloud'

/**
 * Initialize popup
 */
async function init() {
  try {
    // Get state and platform info in parallel
    const [state, platformInfo, cloudStatus, identityInfo] = await Promise.all([
      sendMessage('GET_STATE'),
      sendMessage('CHECK_INJECTION'),
      sendMessage('GET_CLOUD_STATUS'),
      sendMessage('GET_IDENTITY')
    ])

    console.log('[PCP] State:', state)
    console.log('[PCP] Platform:', platformInfo)
    console.log('[PCP] Cloud Status:', cloudStatus)
    console.log('[PCP] Identity:', identityInfo)

    updateStatus(cloudStatus, identityInfo, state)
    updatePlatformInfo(platformInfo, state)
    setupEventListeners()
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
 * Update connection status display
 */
function updateStatus(cloudStatus: any, identityInfo: any, state: any) {
  const isConnected = cloudStatus?.isAuthenticated || identityInfo?.hasIdentity
  const hasActiveProfile = state?.activeProfile !== null

  if (isConnected) {
    elements.statusText!.textContent = 'Connected'
    elements.statusDot!.setAttribute('data-status', 'connected')
    elements.statusLabel!.textContent = hasActiveProfile
      ? 'Personality active'
      : 'Ready to inject'
  } else {
    elements.statusText!.textContent = 'Not connected'
    elements.statusDot!.setAttribute('data-status', 'disconnected')
    elements.statusLabel!.textContent = 'Open dashboard to configure'
  }
}

/**
 * Update platform detection info
 */
function updatePlatformInfo(platformInfo: any, state: any) {
  if (!platformInfo?.platform) {
    elements.platformName!.textContent = 'No AI platform detected'
    elements.platformStatus!.textContent = 'Navigate to ChatGPT, Claude, or Perplexity'
    return
  }

  const platformNames: Record<string, string> = {
    chatgpt: 'ChatGPT',
    claude: 'Claude',
    perplexity: 'Perplexity'
  }

  const platformName = platformNames[platformInfo.platform] || platformInfo.platform
  elements.platformName!.textContent = platformName

  if (state?.activeProfile) {
    elements.platformStatus!.textContent = `${state.activeProfile.name} personality active`
  } else {
    elements.platformStatus!.textContent = 'Ready for personality injection'
  }
}

/**
 * Setup event listeners
 */
function setupEventListeners() {
  // Open dashboard button
  elements.openDashboardBtn?.addEventListener('click', () => {
    chrome.tabs.create({ url: CLOUD_DASHBOARD_URL })
    window.close() // Close the popup
  })

  // Click anywhere on container also opens dashboard
  document.querySelector('.container')?.addEventListener('click', (e) => {
    // Don't trigger if clicking on a button or link
    if ((e.target as HTMLElement).closest('button, a')) return
    chrome.tabs.create({ url: CLOUD_DASHBOARD_URL })
    window.close()
  })
}

/**
 * Show error state
 */
function showError(message: string) {
  elements.statusText!.textContent = 'Error'
  elements.statusDot!.setAttribute('data-status', 'error')
  elements.statusLabel!.textContent = message
  console.error('[PCP]', message)
}

// Initialize on load
init()
