/**
 * Popup UI - Full Inject Experience
 *
 * Platform detection → Profile selector → Inject button
 * Implements the PCP Injector Extension design spec (phases 1-2).
 */

import type { PCPProfile, ExtensionState } from './types/extension.js'
import { promptBuilder, type Platform } from './services/prompt-builder.js'

console.log('[PCP] Popup loaded')

// ─── Types ────────────────────────────────────────────────────────────────────

interface PlatformInfo {
  platform: Platform | null
  canInject: boolean
  config?: { name: string; maxPromptLength: number }
}

interface UIState {
  profiles: PCPProfile[]
  selectedProfileId: string | null
  platform: Platform | null
  canInject: boolean
  activeProfile: PCPProfile | null
  theme: 'light' | 'dark'
}

// ─── Constants ────────────────────────────────────────────────────────────────

const CLOUD_DASHBOARD_URL = 'https://cloud.pcp.cloud/cloud'

const PLATFORM_META: Record<string, { label: string; color: string; emoji: string }> = {
  chatgpt:    { label: 'ChatGPT',    color: '#10a37f', emoji: '🤖' },
  claude:     { label: 'Claude',     color: '#cc785c', emoji: '🧠' },
  perplexity: { label: 'Perplexity', color: '#6366f1', emoji: '🔍' },
  gemini:     { label: 'Gemini',     color: '#4285f4', emoji: '♊' },
  copilot:    { label: 'Copilot',    color: '#0078d4', emoji: '🪟' },
  deepseek:   { label: 'DeepSeek',   color: '#1e6bff', emoji: '🔷' },
  x:          { label: 'Grok / X',   color: '#000000', emoji: '𝕏'  },
  unknown:    { label: 'No AI platform detected', color: '#9b9b9b', emoji: '🌐' },
}

// ─── State ────────────────────────────────────────────────────────────────────

const ui: UIState = {
  profiles: [],
  selectedProfileId: null,
  platform: null,
  canInject: false,
  activeProfile: null,
  theme: 'light'
}

// ─── DOM refs ─────────────────────────────────────────────────────────────────

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T

const els = {
  platformBadge:    $('platformBadge'),
  platformDot:      $('platformDot'),
  platformLabel:    $('platformLabel'),
  platformHint:     $('platformHint'),
  profileList:      $('profileList'),
  emptyState:       $('emptyState'),
  addProfileBtn:    $<HTMLButtonElement>('addProfileBtn'),
  importProfileBtn: $<HTMLButtonElement>('importProfileBtn'),
  injectBtn:        $<HTMLButtonElement>('injectBtn'),
  injectBtnLabel:   $('injectBtnLabel'),
  injectFeedback:   $('injectFeedback'),
  copyPromptBtn:    $<HTMLButtonElement>('copyPromptBtn'),
  clearBtn:         $<HTMLButtonElement>('clearBtn'),
  openDashboardBtn: $<HTMLButtonElement>('openDashboardBtn'),
  historySection:   $('historySection'),
  historyItem:      $('historyItem'),
  themeToggleBtn:   $<HTMLButtonElement>('themeToggleBtn'),
  settingsBtn:      $<HTMLButtonElement>('settingsBtn'),
  importModal:      $('importModal'),
  importJson:       $<HTMLTextAreaElement>('importJson'),
  importError:      $('importError'),
  closeModalBtn:    $<HTMLButtonElement>('closeModalBtn'),
  cancelImportBtn:  $<HTMLButtonElement>('cancelImportBtn'),
  confirmImportBtn: $<HTMLButtonElement>('confirmImportBtn'),
}

// ─── Messaging helper ─────────────────────────────────────────────────────────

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

// ─── Platform UI ─────────────────────────────────────────────────────────────

function renderPlatform(info: PlatformInfo) {
  ui.platform = info.platform
  ui.canInject = info.canInject

  const platform = info.platform || 'unknown'
  const meta = PLATFORM_META[platform] || PLATFORM_META.unknown

  els.platformBadge.setAttribute('data-platform', platform)
  els.platformDot.style.background = info.canInject ? meta.color : '#9b9b9b'
  els.platformLabel.textContent = info.canInject
    ? `${meta.emoji} ${meta.label} detected`
    : 'No AI platform detected'

  els.platformHint.textContent = info.canInject
    ? `Ready to inject into ${meta.label}`
    : 'Navigate to ChatGPT, Claude, or Perplexity'

  updateInjectButton()
}

// ─── Profile List ─────────────────────────────────────────────────────────────

function renderProfiles() {
  const { profiles, selectedProfileId } = ui

  // Clear old profile items (keep emptyState)
  const oldItems = els.profileList.querySelectorAll('.profile-item')
  oldItems.forEach(el => el.remove())

  if (profiles.length === 0) {
    els.emptyState.style.display = ''
    els.addProfileBtn.style.display = 'none'
    return
  }

  els.emptyState.style.display = 'none'
  els.addProfileBtn.style.display = ''

  for (const profile of profiles) {
    const item = document.createElement('div')
    item.className = 'profile-item' + (profile.id === selectedProfileId ? ' selected' : '')
    item.setAttribute('data-profile-id', profile.id)

    const summary = profileSummary(profile)
    const isActive = ui.activeProfile?.id === profile.id

    item.innerHTML = `
      <div class="profile-radio">
        <div class="radio-dot"></div>
      </div>
      <div class="profile-info">
        <div class="profile-name">
          ${escapeHtml(profile.name)}
          ${isActive ? '<span class="active-badge">Active</span>' : ''}
        </div>
        <div class="profile-summary">${escapeHtml(summary)}</div>
      </div>
      <button class="profile-delete" data-profile-id="${profile.id}" title="Remove profile">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </button>
    `

    item.addEventListener('click', (e) => {
      if ((e.target as HTMLElement).closest('.profile-delete')) return
      selectProfile(profile.id)
    })

    item.querySelector('.profile-delete')?.addEventListener('click', (e) => {
      e.stopPropagation()
      removeProfile(profile.id)
    })

    els.profileList.appendChild(item)
  }

  updateInjectButton()
}

function profileSummary(profile: PCPProfile): string {
  try {
    return promptBuilder.getPersonalitySummary(profile)
  } catch {
    return profile.personality?.voice?.tone?.primary || 'Custom profile'
  }
}

function selectProfile(id: string) {
  ui.selectedProfileId = id
  renderProfiles()
  updateInjectButton()
}

async function removeProfile(id: string) {
  await sendMessage('DELETE_PROFILE', id)
  ui.profiles = ui.profiles.filter(p => p.id !== id)
  if (ui.selectedProfileId === id) ui.selectedProfileId = null
  renderProfiles()
}

// ─── Inject Button ────────────────────────────────────────────────────────────

function updateInjectButton() {
  const hasProfile = ui.selectedProfileId !== null
  const canInject = ui.canInject && hasProfile

  els.injectBtn.disabled = !canInject
  els.copyPromptBtn.disabled = !hasProfile
  els.clearBtn.disabled = ui.activeProfile === null

  if (!hasProfile && !ui.canInject) {
    els.injectBtnLabel.textContent = 'INJECT'
  } else if (!hasProfile) {
    els.injectBtnLabel.textContent = 'Select a Profile'
  } else if (!ui.canInject) {
    els.injectBtnLabel.textContent = 'Navigate to an AI Platform'
  } else {
    els.injectBtnLabel.textContent = 'INJECT'
  }
}

async function handleInject() {
  const profile = ui.profiles.find(p => p.id === ui.selectedProfileId)
  if (!profile || !ui.canInject) return

  setFeedback('Injecting…', 'pending')
  els.injectBtn.disabled = true

  try {
    const result = await sendMessage('INJECT_PROFILE', profile)
    if (result?.success) {
      ui.activeProfile = profile
      setFeedback(`✓ ${profile.name} injected into ${platformName()}!`, 'success')
      renderProfiles() // update active badge
      updateInjectButton()
      saveInjectionHistory(profile)
    } else {
      setFeedback(`Failed: ${result?.error || 'Unknown error'}`, 'error')
    }
  } catch (err) {
    setFeedback('Injection failed — is the page loaded?', 'error')
  } finally {
    setTimeout(() => {
      els.injectBtn.disabled = !ui.canInject || !ui.selectedProfileId
    }, 500)
  }
}

function platformName(): string {
  const meta = PLATFORM_META[ui.platform || 'unknown']
  return meta?.label || 'AI platform'
}

function setFeedback(msg: string, type: 'pending' | 'success' | 'error' | '') {
  els.injectFeedback.textContent = msg
  els.injectFeedback.setAttribute('data-type', type)
  if (type === 'success' || type === 'error') {
    setTimeout(() => {
      if (els.injectFeedback.getAttribute('data-type') === type) {
        els.injectFeedback.textContent = ''
      }
    }, 4000)
  }
}

// ─── Copy Prompt ──────────────────────────────────────────────────────────────

async function handleCopyPrompt() {
  const profile = ui.profiles.find(p => p.id === ui.selectedProfileId)
  if (!profile) return

  try {
    const platform = ui.platform || 'chatgpt'
    const prompt = promptBuilder.buildSystemPrompt(profile, platform)
    await navigator.clipboard.writeText(prompt)
    setFeedback('✓ Prompt copied to clipboard!', 'success')
  } catch {
    setFeedback('Clipboard access denied', 'error')
  }
}

// ─── Clear Profile ────────────────────────────────────────────────────────────

async function handleClear() {
  try {
    await sendMessage('CLEAR_PROFILE')
    ui.activeProfile = null
    setFeedback('Personality cleared', 'success')
    renderProfiles()
    updateInjectButton()
  } catch {
    setFeedback('Failed to clear', 'error')
  }
}

// ─── History ──────────────────────────────────────────────────────────────────

function saveInjectionHistory(profile: PCPProfile) {
  const entry = {
    profileName: profile.name,
    platform: ui.platform,
    timestamp: Date.now()
  }
  chrome.storage.local.set({ lastInjection: entry })
  renderHistory(entry)
}

function renderHistory(entry: { profileName: string; platform: string | null; timestamp: number }) {
  const platform = PLATFORM_META[entry.platform || 'unknown']?.label || 'unknown'
  const time = formatRelativeTime(entry.timestamp)
  els.historyItem.textContent = `${entry.profileName} → ${platform} (${time})`
  els.historySection.style.display = ''
}

function formatRelativeTime(ts: number): string {
  const diff = Date.now() - ts
  if (diff < 60000) return 'just now'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`
  return `${Math.floor(diff / 86400000)}d ago`
}

// ─── Import Modal ─────────────────────────────────────────────────────────────

function openImportModal() {
  els.importJson.value = ''
  els.importError.textContent = ''
  els.importModal.style.display = 'flex'
  setTimeout(() => els.importJson.focus(), 50)
}

function closeImportModal() {
  els.importModal.style.display = 'none'
}

async function handleImport() {
  const raw = els.importJson.value.trim()
  if (!raw) {
    els.importError.textContent = 'Please paste a PCP JSON profile'
    return
  }

  try {
    const parsed = JSON.parse(raw)

    // Basic validation
    if (!parsed.id || !parsed.name || !parsed.personality) {
      throw new Error('Missing required fields: id, name, personality')
    }
    if (!parsed.pcp) parsed.pcp = '1.0.0'

    // Save to background
    const profiles = await sendMessage('SAVE_PROFILE', parsed)
    ui.profiles = profiles || [...ui.profiles, parsed]
    ui.selectedProfileId = parsed.id

    closeImportModal()
    renderProfiles()
    setFeedback(`✓ "${parsed.name}" imported!`, 'success')
  } catch (err) {
    els.importError.textContent = `Invalid JSON: ${(err as Error).message}`
  }
}

// ─── Theme ────────────────────────────────────────────────────────────────────

function applyTheme(theme: 'light' | 'dark') {
  ui.theme = theme
  document.documentElement.setAttribute('data-theme', theme)
  chrome.storage.local.set({ theme })
}

function toggleTheme() {
  applyTheme(ui.theme === 'light' ? 'dark' : 'light')
}

// ─── Utils ────────────────────────────────────────────────────────────────────

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

// ─── Init ─────────────────────────────────────────────────────────────────────

async function init() {
  // Load theme
  const stored = await chrome.storage.local.get(['theme', 'lastInjection'])
  if (stored.theme) applyTheme(stored.theme as 'light' | 'dark')
  if (stored.lastInjection) renderHistory(stored.lastInjection)

  // Load state and platform in parallel
  let state: ExtensionState | null = null
  let platformInfo: PlatformInfo | null = null

  try {
    ;[state, platformInfo] = await Promise.all([
      sendMessage('GET_STATE'),
      sendMessage('CHECK_INJECTION')
    ])
  } catch (err) {
    console.error('[PCP] Init error:', err)
  }

  if (state) {
    ui.profiles = state.profiles || []
    ui.activeProfile = state.activeProfile || null
    // Default to first profile or active profile
    if (!ui.selectedProfileId && ui.profiles.length > 0) {
      ui.selectedProfileId = ui.activeProfile?.id || ui.profiles[0].id
    }
  }

  if (platformInfo) {
    renderPlatform(platformInfo)
  } else {
    renderPlatform({ platform: null, canInject: false })
  }

  renderProfiles()
  setupEventListeners()
}

function setupEventListeners() {
  els.injectBtn.addEventListener('click', handleInject)
  els.copyPromptBtn.addEventListener('click', handleCopyPrompt)
  els.clearBtn.addEventListener('click', handleClear)
  els.themeToggleBtn.addEventListener('click', toggleTheme)
  els.openDashboardBtn.addEventListener('click', () => {
    chrome.tabs.create({ url: CLOUD_DASHBOARD_URL })
    window.close()
  })
  els.settingsBtn.addEventListener('click', () => {
    chrome.tabs.create({ url: CLOUD_DASHBOARD_URL })
    window.close()
  })

  // Import modal
  els.addProfileBtn.addEventListener('click', openImportModal)
  els.importProfileBtn?.addEventListener('click', openImportModal)
  els.closeModalBtn.addEventListener('click', closeImportModal)
  els.cancelImportBtn.addEventListener('click', closeImportModal)
  els.confirmImportBtn.addEventListener('click', handleImport)
  els.importModal.addEventListener('click', (e) => {
    if (e.target === els.importModal) closeImportModal()
  })
  els.importJson.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) handleImport()
  })

  // Listen for background events (sync, auth)
  chrome.runtime.onMessage.addListener((message) => {
    if (message.type === 'SYNC_COMPLETE') {
      sendMessage('GET_STATE').then((state: ExtensionState) => {
        ui.profiles = state.profiles || []
        renderProfiles()
      })
    }
    if (message.type === 'CONTENT_READY') {
      sendMessage('CHECK_INJECTION').then((info: PlatformInfo) => {
        renderPlatform(info)
      })
    }
  })
}

// Boot
init()
