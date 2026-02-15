/**
 * Live Preview Component
 * Real-time preview of generated PCP personality system prompt
 */

import { LitElement, html, css } from 'lit'
import { property, customElement, state } from 'lit/decorators.js'
import { unsafeHTML } from 'lit/directives/unsafe-html.js'
import '../services/prompt-builder.js'

/**
 * PCP Profile interface
 */
interface PCPProfile {
  name: string
  description: string
  personality: {
    voice: {
      tone: number
      formality: number
      humor: number
      sarcasm: number
      enthusiasm: number
      directness: number
    }
    patterns: {
      emojiFrequency: number
      sentenceLength: number
      punctuation: number
    }
    domains: string[]
    values: string[]
    knowledge: string[]
  }
  emojis?: string[]
  version: string
}

/**
 * Live Preview Component
 * Shows real-time generated system prompt based on current profile
 */
@customElement('pcp-live-preview')
export class LivePreview extends LitElement {
  @property({ attribute: false })
  profile: PCPProfile | null = null

  @state()
  selectedPlatform: 'chatgpt' | 'claude' | 'perplexity' = 'chatgpt'

  @state()
  isExpanded: boolean = false

  @state()
  copySuccess: boolean = false

  static styles = css`
    :host {
      display: block;
      width: 100%;
    }

    .live-preview {
      background: white;
      border-radius: 8px;
      border: 1px solid #e2e8f0;
      overflow: hidden;
    }

    .preview-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 16px;
      background: #f8fafc;
      border-bottom: 1px solid #e2e8f0;
      cursor: pointer;
      user-select: none;
    }

    .preview-header:hover {
      background: #f1f5f9;
    }

    .header-left {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .preview-title {
      font-size: 14px;
      font-weight: 600;
      color: #1e293b;
      margin: 0;
    }

    .platform-selector {
      display: flex;
      gap: 4px;
    }

    .platform-btn {
      padding: 4px 10px;
      border: 1px solid #e2e8f0;
      border-radius: 4px;
      background: white;
      font-size: 11px;
      font-weight: 500;
      color: #64748b;
      cursor: pointer;
      transition: all 0.15s;
    }

    .platform-btn:hover {
      border-color: #cbd5e1;
      color: #475569;
    }

    .platform-btn.active {
      background: #10a37f;
      border-color: #10a37f;
      color: white;
    }

    .header-right {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .expand-btn, .copy-btn {
      background: none;
      border: none;
      padding: 6px;
      border-radius: 4px;
      cursor: pointer;
      color: #64748b;
      transition: all 0.15s;
    }

    .expand-btn:hover, .copy-btn:hover {
      background: #e2e8f0;
      color: #1e293b;
    }

    .copy-btn.success {
      color: #10a37f;
    }

    .preview-content {
      max-height: 0;
      overflow: hidden;
      transition: max-height 0.3s ease;
    }

    .preview-content.expanded {
      max-height: 600px;
      overflow-y: auto;
    }

    .prompt-preview {
      padding: 16px;
      font-size: 13px;
      line-height: 1.6;
      color: #334155;
      font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
      white-space: pre-wrap;
      word-break: break-word;
    }

    .prompt-section {
      margin-bottom: 16px;
    }

    .prompt-section:last-child {
      margin-bottom: 0;
    }

    .section-title {
      font-weight: 600;
      color: #0f766e;
      margin-bottom: 8px;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .section-title::before {
      content: '▸';
      color: #10a37f;
    }

    .section-content {
      padding-left: 16px;
      color: #475569;
    }

    .trait-indicator {
      display: inline-block;
      width: 8px;
      height: 8px;
      border-radius: 50%;
      margin-right: 6px;
    }

    .trait-high {
      background: #10a37f;
    }

    .trait-medium {
      background: #f59e0b;
    }

    .trait-low {
      background: #ef4444;
    }

    .emoji-list {
      display: flex;
      gap: 4px;
      flex-wrap: wrap;
    }

    .emoji-tag {
      background: #f1f5f9;
      padding: 2px 6px;
      border-radius: 4px;
      font-size: 12px;
    }

    .domain-tag, .value-tag {
      display: inline-block;
      background: #e0f2fe;
      color: #0369a1;
      padding: 2px 8px;
      border-radius: 4px;
      font-size: 11px;
      margin: 2px;
      white-space: nowrap;
    }

    .value-tag {
      background: #fef3c7;
      color: #92400e;
    }

    .knowledge-item {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      padding: 6px 0;
      border-bottom: 1px solid #f1f5f9;
    }

    .knowledge-item:last-child {
      border-bottom: none;
    }

    .knowledge-bullet {
      color: #10a37f;
      font-weight: bold;
    }

    .empty-state {
      padding: 32px;
      text-align: center;
      color: #94a3b8;
      font-size: 14px;
    }

    .empty-icon {
      font-size: 32px;
      margin-bottom: 12px;
    }

    .word-count {
      font-size: 11px;
      color: #94a3b8;
      text-align: right;
      padding: 8px 16px;
      border-top: 1px solid #f1f5f9;
      background: #f8fafc;
    }
  `

  private _getTraitLevel(value: number): 'high' | 'medium' | 'low' {
    if (value >= 0.67) return 'high'
    if (value >= 0.33) return 'medium'
    return 'low'
  }

  private _getTraitLabel(value: number): string {
    const level = this._getTraitLevel(value)
    const percentage = Math.round(value * 100)
    return `${level} (${percentage}%)`
  }

  private _generatePrompt(): string {
    if (!this.profile) return ''

    try {
      return window.promptBuilder?.buildSystemPrompt(this.profile, this.selectedPlatform) || ''
    } catch {
      return this._generatePromptFallback()
    }
  }

  private _generatePromptFallback(): string {
    if (!this.profile) return ''

    const { voice, patterns, domains, values, knowledge } = this.profile.personality
    const tone = voice.tone * 100
    const formality = voice.formality * 100

    let prompt = `You are speaking with a personality profile.\n\n`

    prompt += `**Voice & Tone**\n`
    prompt += `- Primary Tone: ${tone}% (0=Casual, 100=Formal)\n`
    prompt += `- Formality: ${formality}%\n`
    prompt += `- Humor: ${Math.round(voice.humor * 100)}%\n`
    prompt += `- Sarcasm: ${Math.round(voice.sarcasm * 100)}%\n`
    prompt += `- Enthusiasm: ${Math.round(voice.enthusiasm * 100)}%\n`
    prompt += `- Directness: ${Math.round(voice.directness * 100)}%\n\n`

    prompt += `**Communication Patterns**\n`
    prompt += `- Emoji Frequency: ${Math.round(patterns.emojiFrequency * 100)}%\n`
    prompt += `- Sentence Length: ${Math.round(patterns.sentenceLength * 100)}%\n`
    prompt += `- Punctuation: ${Math.round(patterns.punctuation * 100)}%\n\n`

    if (domains.length > 0) {
      prompt += `**Domains**\n`
      domains.forEach(d => prompt += `- ${d}\n`)
      prompt += `\n`
    }

    if (values.length > 0) {
      prompt += `**Values**\n`
      values.forEach(v => prompt += `- ${v}\n`)
      prompt += `\n`
    }

    if (knowledge.length > 0) {
      prompt += `**Knowledge Areas**\n`
      knowledge.forEach(k => prompt += `- ${k}\n`)
      prompt += `\n`
    }

    if (this.profile.emojis && this.profile.emojis.length > 0) {
      prompt += `**Emojis**\n`
      prompt += `${this.profile.emojis.join(' ')}\n\n`
    }

    return prompt.trim()
  }

  private _getWordCount(): number {
    return this._generatePrompt().split(/\s+/).filter(w => w.length > 0).length
  }

  private _toggleExpanded() {
    this.isExpanded = !this.isExpanded
  }

  private _setPlatform(platform: 'chatgpt' | 'claude' | 'perplexity') {
    this.selectedPlatform = platform
  }

  private async _copyToClipboard() {
    const prompt = this._generatePrompt()
    try {
      await navigator.clipboard.writeText(prompt)
      this.copySuccess = true
      setTimeout(() => {
        this.copySuccess = false
      }, 2000)
    } catch {
      // Fallback for older browsers
      const textarea = document.createElement('textarea')
      textarea.value = prompt
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      this.copySuccess = true
      setTimeout(() => {
        this.copySuccess = false
      }, 2000)
    }
  }

  render() {
    const prompt = this._generatePrompt()
    const wordCount = this._getWordCount()
    const hasProfile = !!this.profile

    return html`
      <div class="live-preview">
        <div class="preview-header" @click="${this._toggleExpanded}">
          <div class="header-left">
            <span class="preview-title">Live Preview</span>
            <div class="platform-selector">
              <button
                class="platform-btn ${this.selectedPlatform === 'chatgpt' ? 'active' : ''}"
                @click="${(e: Event) => { e.stopPropagation(); this._setPlatform('chatgpt') }}"
              >
                ChatGPT
              </button>
              <button
                class="platform-btn ${this.selectedPlatform === 'claude' ? 'active' : ''}"
                @click="${(e: Event) => { e.stopPropagation(); this._setPlatform('claude') }}"
              >
                Claude
              </button>
              <button
                class="platform-btn ${this.selectedPlatform === 'perplexity' ? 'active' : ''}"
                @click="${(e: Event) => { e.stopPropagation(); this._setPlatform('perplexity') }}"
              >
                Perplexity
              </button>
            </div>
          </div>
          <div class="header-right">
            <button
              class="copy-btn ${this.copySuccess ? 'success' : ''}"
              @click="${(e: Event) => { e.stopPropagation(); this._copyToClipboard() }}"
              title="${this.copySuccess ? 'Copied!' : 'Copy to clipboard'}"
            >
              ${this.copySuccess ? '✓' : '📋'}
            </button>
            <button
              class="expand-btn"
              @click="${(e: Event) => { e.stopPropagation(); this._toggleExpanded() }}"
            >
              ${this.isExpanded ? '▼' : '▲'}
            </button>
          </div>
        </div>

        <div class="preview-content ${this.isExpanded ? 'expanded' : ''}">
          ${!hasProfile ? html`
            <div class="empty-state">
              <div class="empty-icon">👤</div>
              <div>No profile selected</div>
              <div>Create or select a personality profile to see the live preview</div>
            </div>
          ` : html`
            <div class="prompt-preview">
              ${this._renderVoiceSection()}
              ${this._renderPatternsSection()}
              ${this._renderDomainsSection()}
              ${this._renderValuesSection()}
              ${this._renderKnowledgeSection()}
              ${this._renderEmojisSection()}
            </div>
            <div class="word-count">${wordCount} words</div>
          `}
        </div>
      </div>
    `
  }

  private _renderVoiceSection() {
    if (!this.profile?.personality.voice) return ''
    const voice = this.profile.personality.voice

    return html`
      <div class="prompt-section">
        <div class="section-title">Voice & Tone</div>
        <div class="section-content">
          <div>
            <span class="trait-indicator ${this._getTraitClass(voice.tone)}"></span>
            <strong>Tone:</strong> ${this._getTraitLabel(voice.tone)}
          </div>
          <div>
            <span class="trait-indicator ${this._getTraitClass(voice.formality)}"></span>
            <strong>Formality:</strong> ${this._getTraitLabel(voice.formality)}
          </div>
          <div>
            <span class="trait-indicator ${this._getTraitClass(voice.humor)}"></span>
            <strong>Humor:</strong> ${this._getTraitLabel(voice.humor)}
          </div>
          <div>
            <span class="trait-indicator ${this._getTraitClass(voice.sarcasm)}"></span>
            <strong>Sarcasm:</strong> ${this._getTraitLabel(voice.sarcasm)}
          </div>
          <div>
            <span class="trait-indicator ${this._getTraitClass(voice.enthusiasm)}"></span>
            <strong>Enthusiasm:</strong> ${this._getTraitLabel(voice.enthusiasm)}
          </div>
          <div>
            <span class="trait-indicator ${this._getTraitClass(voice.directness)}"></span>
            <strong>Directness:</strong> ${this._getTraitLabel(voice.directness)}
          </div>
        </div>
      </div>
    `
  }

  private _renderPatternsSection() {
    if (!this.profile?.personality.patterns) return ''
    const patterns = this.profile.personality.patterns

    return html`
      <div class="prompt-section">
        <div class="section-title">Communication Patterns</div>
        <div class="section-content">
          <div>
            <span class="trait-indicator ${this._getTraitClass(patterns.emojiFrequency)}"></span>
            <strong>Emoji Frequency:</strong> ${this._getTraitLabel(patterns.emojiFrequency)}
          </div>
          <div>
            <span class="trait-indicator ${this._getTraitClass(patterns.sentenceLength)}"></span>
            <strong>Sentence Length:</strong> ${this._getTraitLabel(patterns.sentenceLength)}
          </div>
          <div>
            <span class="trait-indicator ${this._getTraitClass(patterns.punctuation)}"></span>
            <strong>Punctuation:</strong> ${this._getTraitLabel(patterns.punctuation)}
          </div>
        </div>
      </div>
    `
  }

  private _renderDomainsSection() {
    const domains = this.profile?.personality.domains || []
    if (domains.length === 0) return ''

    return html`
      <div class="prompt-section">
        <div class="section-title">Domains</div>
        <div class="section-content">
          ${domains.map(d => html`<span class="domain-tag">${d}</span>`)}
        </div>
      </div>
    `
  }

  private _renderValuesSection() {
    const values = this.profile?.personality.values || []
    if (values.length === 0) return ''

    return html`
      <div class="prompt-section">
        <div class="section-title">Values</div>
        <div class="section-content">
          ${values.map(v => html`<span class="value-tag">${v}</span>`)}
        </div>
      </div>
    `
  }

  private _renderKnowledgeSection() {
    const knowledge = this.profile?.personality.knowledge || []
    if (knowledge.length === 0) return ''

    return html`
      <div class="prompt-section">
        <div class="section-title">Knowledge Areas</div>
        <div class="section-content">
          ${knowledge.map(k => html`
            <div class="knowledge-item">
              <span class="knowledge-bullet">•</span>
              <span>${k}</span>
            </div>
          `)}
        </div>
      </div>
    `
  }

  private _renderEmojisSection() {
    const emojis = this.profile?.emojis || []
    if (emojis.length === 0) return ''

    return html`
      <div class="prompt-section">
        <div class="section-title">Emojis</div>
        <div class="section-content">
          <div class="emoji-list">
            ${emojis.map(e => html`<span class="emoji-tag">${e}</span>`)}
          </div>
        </div>
      </div>
    `
  }

  private _getTraitClass(value: number): string {
    const level = this._getTraitLevel(value)
    return `trait-${level}`
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'pcp-live-preview': LivePreview
  }

  interface Window {
    promptBuilder?: {
      buildSystemPrompt(profile: PCPProfile, platform: string): string
    }
  }
}
