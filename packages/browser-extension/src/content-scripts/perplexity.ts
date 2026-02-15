/**
 * Perplexity Content Script
 * Handles PCP personality injection for Perplexity AI (perplexity.ai)
 *
 * Perplexity-specific considerations:
 * - Perplexity has a unique UI with search + chat combined
 * - Sources are cited in responses
 * - Uses a different textarea selector than ChatGPT/Claude
 */

import type { PCPProfile } from '../types/extension.js'
import { promptBuilder, type Platform } from '../services/prompt-builder.js'

console.log('[PCP] Perplexity content script loaded')

// State
let injected = false
let activeProfile: PCPProfile | null = null
let injectedScriptReady = false
let currentPlatform: Platform = 'perplexity'

/**
 * Inject page-context script
 */
function injectScript() {
  if (injected) return

  const script = document.createElement('script')
  script.src = chrome.runtime.getURL('injected.js')
  script.onload = () => {
    console.log('[PCP] Injected script loaded')
    injected = true
  }
  ;(document.head || document.documentElement).appendChild(script)
}

/**
 * Build system prompt from PCP profile using PromptBuilder
 */
function buildSystemPrompt(profile: PCPProfile): string {
  return promptBuilder.buildSystemPrompt(profile, currentPlatform)
}

/**
 * Inject personality into Perplexity
 *
 * Perplexity-specific approach:
 * - Intercepts API calls to inject system prompt
 * - Monitors for textarea changes to re-inject if needed
 */
async function injectPersonality(profile: PCPProfile) {
  console.log('[PCP] Injecting personality for Perplexity:', profile.name)

  if (!injectedScriptReady) {
    console.warn('[PCP] Injected script not ready yet')
    return
  }

  const systemPrompt = buildSystemPrompt(profile)

  // Send to injected script for API interception
  window.postMessage({
    type: 'PCP_INJECT_PROMPT',
    data: { prompt: systemPrompt }
  }, '*')

  // Also try direct DOM manipulation for Perplexity's custom input
  injectIntoTextarea(profile)

  // Add visual indicator
  showInjectionIndicator(profile.name)
}

/**
 * Direct injection into Perplexity's textarea
 * Perplexity uses a unique textarea structure that may change
 */
function injectIntoTextarea(profile: PCPProfile) {
  // Perplexity uses various selectors - try multiple approaches
  const selectors = [
    'textarea[placeholder*="Ask"]',
    'textarea[placeholder*="Search"]',
    'textarea[data-testid]',
    'div[contenteditable="true"]',
    'div[role="textbox"]'
  ]

  for (const selector of selectors) {
    const element = document.querySelector(selector) as HTMLTextAreaElement | HTMLDivElement
    if (element) {
      console.log('[PCP] Found Perplexity input element:', selector)

      // For contenteditable divs
      if (element instanceof HTMLDivElement && element.isContentEditable) {
        // Store original placeholder
        const originalPlaceholder = element.getAttribute('placeholder') || element.textContent || ''

        // Add visual cue that personality is active
        element.setAttribute('data-pcp-active', 'true')
        element.setAttribute('data-pcp-profile', profile.name)

        console.log('[PCP] Marked Perplexity input for personality injection')
      }

      return true
    }
  }

  console.warn('[PCP] Could not find Perplexity input element')
  return false
}

/**
 * Show visual indicator that personality is active
 * Perplexity-themed styling (purple/pink gradient)
 */
function showInjectionIndicator(profileName: string) {
  // Remove existing indicator
  const existing = document.querySelector('[data-pcp-indicator]')
  if (existing) existing.remove()

  // Create indicator with Perplexity branding colors
  const indicator = document.createElement('div')
  indicator.setAttribute('data-pcp-indicator', 'true')
  indicator.innerHTML = `
    <div style="
      position: fixed;
      top: 10px;
      right: 10px;
      background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #d946ef 100%);
      color: white;
      padding: 8px 16px;
      border-radius: 20px;
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 13px;
      font-weight: 500;
      z-index: 999999;
      box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3);
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 8px;
      animation: pcpSlideIn 0.3s ease-out;
    ">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" style="flex-shrink: 0;">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z"/>
      </svg>
      <span style="white-space: nowrap;">PCP: ${profileName}</span>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" style="opacity: 0.7;">
        <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
      </svg>
    </div>
    <style>
      @keyframes pcpSlideIn {
        from {
          opacity: 0;
          transform: translateY(-20px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
      [data-pcp-indicator]:hover {
        transform: scale(1.02);
      }
    </style>
  `

  indicator.addEventListener('click', () => {
    // Toggle personality off
    activeProfile = null
    indicator.remove()

    // Clear injected prompt
    window.postMessage({
      type: 'PCP_INJECT_PROMPT',
      data: { prompt: '' }
    }, '*')

    // Remove input markers
    const markedElements = document.querySelectorAll('[data-pcp-active]')
    markedElements.forEach(el => {
      el.removeAttribute('data-pcp-active')
      el.removeAttribute('data-pcp-profile')
    })
  })

  document.body.appendChild(indicator)

  // Auto-hide after 5 seconds, show small dot instead
  setTimeout(() => {
    if (document.body.contains(indicator)) {
      indicator.style.animation = 'pcpSlideIn 0.3s ease-out reverse'
      setTimeout(() => {
        if (document.body.contains(indicator)) {
          indicator.innerHTML = `
            <div style="
              position: fixed;
              top: 10px;
              right: 10px;
              width: 12px;
              height: 12px;
              background: linear-gradient(135deg, #6366f1 0%, #d946ef 100%);
              border-radius: 50%;
              z-index: 999999;
              box-shadow: 0 2px 8px rgba(99, 102, 241, 0.4);
              cursor: pointer;
            " title="PCP: ${profileName} (click to disable)">
            </div>
          `
        }
      }, 300)
    }
  }, 5000)
}

/**
 * Watch for Perplexity's dynamic DOM changes
 * Perplexity uses React and may re-render elements
 */
function observePerplexityUI() {
  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutation.type === 'childList') {
        // Check if textarea was added/re-added
        if (activeProfile) {
          injectIntoTextarea(activeProfile)
        }
      }
    }
  })

  // Start observing
  observer.observe(document.body, {
    childList: true,
    subtree: true
  })

  console.log('[PCP] Observing Perplexity UI changes')
}

/**
 * Handle messages from background/popup
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('[PCP] Perplexity content script received:', message)

  switch (message.type) {
    case 'GET_PAGE_INFO':
      sendResponse({
        platform: 'perplexity',
        url: window.location.href,
        canInject: true
      })
      break

    case 'INJECT_PROFILE':
      activeProfile = message.profile
      injectPersonality(message.profile)
      sendResponse({ success: true })
      break

    case 'CLEAR_PROFILE':
      activeProfile = null
      const indicator = document.querySelector('[data-pcp-indicator]')
      if (indicator) indicator.remove()

      // Clear input markers
      const markedElements = document.querySelectorAll('[data-pcp-active]')
      markedElements.forEach(el => {
        el.removeAttribute('data-pcp-active')
        el.removeAttribute('data-pcp-profile')
      })

      window.postMessage({
        type: 'PCP_INJECT_PROMPT',
        data: { prompt: '' }
      }, '*')

      sendResponse({ success: true })
      break
  }

  return true // Keep message channel open for async response
})

/**
 * Listen for injected script ready signal
 */
window.addEventListener('message', (event) => {
  if (event.source !== window) return

  if (event.data.type === 'PCP_INJECTED_READY') {
    console.log('[PCP] Injected script is ready')
    injectedScriptReady = true

    // Notify background that we're ready
    chrome.runtime.sendMessage({
      type: 'CONTENT_SCRIPT_READY',
      platform: 'perplexity'
    })
  }

  if (event.data.type === 'PCP_INJECTION_SUCCESS') {
    console.log('[PCP] Personality injected successfully')
  }
})

// Initialize when page is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    injectScript()
    observePerplexityUI()
  })
} else {
  injectScript()
  observePerplexityUI()
}

// Re-inject on page navigation (SPA)
const originalPushState = history.pushState
const originalReplaceState = history.replaceState

history.pushState = function (...args) {
  originalPushState.apply(this, args)
  setTimeout(() => {
    injectScript()
    if (activeProfile) injectIntoTextarea(activeProfile)
  }, 100)
}

history.replaceState = function (...args) {
  originalReplaceState.apply(this, args)
  setTimeout(() => {
    injectScript()
    if (activeProfile) injectIntoTextarea(activeProfile)
  }, 100)
}

window.addEventListener('popstate', () => {
  setTimeout(() => {
    injectScript()
    if (activeProfile) injectIntoTextarea(activeProfile)
  }, 100)
})
