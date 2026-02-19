/**
 * PCP Website Content Script
 *
 * Handles communication between the PCP website and browser extension.
 * Enables identity transfer and profile sync from /cloud page.
 */

// Allowed origins for postMessage
const ALLOWED_ORIGINS = [
  'https://pcpprotocol.com',
  'https://www.pcpprotocol.com',
  'http://localhost:3000',
  'http://localhost:3001'
]

console.log('[PCP Web Bridge] Content script loaded')

/**
 * Send message to background script and await response
 */
async function sendToBackground<T>(type: string, data?: any): Promise<T> {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage({ type, data }, (response) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message))
      } else {
        resolve(response)
      }
    })
  })
}

/**
 * Handle postMessage from web app
 */
window.addEventListener('message', async (event) => {
  // Validate origin
  if (!ALLOWED_ORIGINS.includes(event.origin)) {
    return
  }

  const { data } = event
  if (!data || typeof data !== 'object') {
    return
  }

  // Only handle PCP messages
  if (!data.type || !data.type.startsWith('PCP_')) {
    return
  }

  console.log('[PCP Web Bridge] Received postMessage:', data.type)

  try {
    switch (data.type) {
      case 'PCP_CHECK_EXTENSION':
        // Web app checking if extension is installed
        const statusResponse = await sendToBackground<{ success: boolean; data?: any }>('PCP_GET_STATUS')
        window.postMessage({
          type: 'PCP_EXTENSION_STATUS',
          installed: true,
          authenticated: statusResponse?.data?.authenticated || false,
          hasIdentity: statusResponse?.data?.hasIdentity || false
        }, '*')
        break

      case 'PCP_IDENTITY_TRANSFER':
        // Web app sending identity to extension
        const transferResult = await sendToBackground<{ success: boolean; error?: string }>(
          'PCP_IDENTITY_TRANSFER',
          data
        )
        window.postMessage({
          type: 'PCP_IDENTITY_TRANSFER_RESULT',
          success: transferResult?.success || false,
          error: transferResult?.error
        }, '*')
        break

      case 'PCP_REQUEST_SYNC':
        // Web app requesting profile sync
        const syncResult = await sendToBackground<{ success: boolean; error?: string }>(
          'PCP_REQUEST_SYNC'
        )
        window.postMessage({
          type: 'PCP_SYNC_RESULT',
          success: syncResult?.success || false,
          error: syncResult?.error
        }, '*')
        break

      case 'PCP_GET_PROFILES':
        // Web app requesting local profiles
        const profiles = await sendToBackground<PCPProfile[]>('GET_PROFILES')
        window.postMessage({
          type: 'PCP_PROFILES_RESPONSE',
          profiles
        }, '*')
        break

      default:
        console.warn('[PCP Web Bridge] Unknown message type:', data.type)
    }
  } catch (error) {
    console.error('[PCP Web Bridge] Error handling message:', error)
    window.postMessage({
      type: `${data.type}_ERROR`,
      error: (error as Error).message
    }, '*')
  }
})

/**
 * Listen for messages from background script
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'SYNC_COMPLETE') {
    // Forward sync completion to web app
    window.postMessage({
      type: 'PCP_SYNC_COMPLETE',
      data: message.data
    }, '*')
  } else if (message.type === 'AUTH_SUCCESS') {
    // Forward auth success to web app
    window.postMessage({
      type: 'PCP_AUTH_SUCCESS',
      data: message.data
    }, '*')
  }
  return true
})

/**
 * Announce extension presence to web app
 */
function announceExtension() {
  sendToBackground<{ success: boolean; data?: any }>('PCP_GET_STATUS')
    .then(status => {
      window.postMessage({
        type: 'PCP_EXTENSION_READY',
        installed: true,
        authenticated: status?.data?.authenticated || false,
        hasIdentity: status?.data?.hasIdentity || false,
        identity: status?.data?.identity || null
      }, '*')
    })
    .catch(() => {
      // Extension context might not be ready yet
      window.postMessage({
        type: 'PCP_EXTENSION_READY',
        installed: true,
        authenticated: false,
        hasIdentity: false
      }, '*')
    })
}

// Announce on load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', announceExtension)
} else {
  announceExtension()
}

// Re-announce on navigation (SPA support)
let lastUrl = location.href
new MutationObserver(() => {
  const url = location.href
  if (url !== lastUrl) {
    lastUrl = url
    announceExtension()
  }
}).observe(document, { subtree: true, childList: true })

interface PCPProfile {
  id: string
  name: string
  pcp: string
  personality: any
}
