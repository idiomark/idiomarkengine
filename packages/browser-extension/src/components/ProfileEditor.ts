/**
 * Profile Editor Component
 * Main editor for PCP personality profiles with real-time preview
 */

import { LitElement, html, css } from 'lit'
import { property, customElement, state } from 'lit/decorators.js'
import './TraitSlider.js'
import './EmojiPicker.js'
import './LivePreview.js'
import './KnowledgeDomainEditor.js'
import './ValuesEditor.js'

/**
 * PCP Profile interface
 */
export interface PCPProfile {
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
    values: Array<{
      id: string
      name: string
      category: string
      description: string
      sentiment: number
    }>
    knowledge: string[]
  }
  emojis?: string[]
  version: string
  createdAt?: string
  updatedAt?: string
}

/**
 * Profile Editor Component
 */
@customElement('pcp-profile-editor')
export class ProfileEditor extends LitElement {
  @property({ attribute: false })
  profile: PCPProfile | null = null

  @state()
  activeTab: 'traits' | 'domains' | 'values' | 'knowledge' = 'traits'

  @state()
  hasUnsavedChanges: boolean = false

  @state()
  isEmojiPickerOpen: boolean = false

  @state()
  tempProfile: PCPProfile | null = null

  static styles = css`
    :host {
      display: block;
      width: 100%;
      max-width: 800px;
      margin: 0 auto;
    }

    .profile-editor {
      background: white;
      border-radius: 12px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
      overflow: hidden;
    }

    .editor-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 20px;
      background: linear-gradient(135deg, #10a37f 0%, #1a7f64 100%);
      color: white;
    }

    .header-left {
      flex: 1;
    }

    .profile-name-input {
      background: rgba(255, 255, 255, 0.2);
      border: 1px solid rgba(255, 255, 255, 0.3);
      border-radius: 6px;
      padding: 8px 12px;
      font-size: 18px;
      font-weight: 600;
      color: white;
      width: 100%;
      max-width: 300px;
      outline: none;
    }

    .profile-name-input::placeholder {
      color: rgba(255, 255, 255, 0.6);
    }

    .profile-name-input:focus {
      background: rgba(255, 255, 255, 0.25);
      border-color: rgba(255, 255, 255, 0.5);
    }

    .unsaved-indicator {
      font-size: 12px;
      color: #fbbf24;
      margin-left: 8px;
    }

    .header-actions {
      display: flex;
      gap: 8px;
    }

    .header-btn {
      background: rgba(255, 255, 255, 0.2);
      border: 1px solid rgba(255, 255, 255, 0.3);
      border-radius: 6px;
      padding: 8px 16px;
      color: white;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.15s;
    }

    .header-btn:hover {
      background: rgba(255, 255, 255, 0.3);
    }

    .header-btn.save {
      background: white;
      color: #10a37f;
      border-color: white;
    }

    .header-btn.save:hover {
      background: #f0fdfa;
    }

    .header-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .editor-tabs {
      display: flex;
      background: #f8fafc;
      border-bottom: 1px solid #e2e8f0;
    }

    .tab-btn {
      background: none;
      border: none;
      padding: 14px 20px;
      font-size: 13px;
      font-weight: 500;
      color: #64748b;
      cursor: pointer;
      border-bottom: 2px solid transparent;
      transition: all 0.15s;
    }

    .tab-btn:hover {
      color: #1e293b;
      background: #f1f5f9;
    }

    .tab-btn.active {
      color: #10a37f;
      border-bottom-color: #10a37f;
    }

    .tab-content {
      padding: 20px;
      max-height: 500px;
      overflow-y: auto;
    }

    .traits-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 16px;
    }

    .traits-section {
      margin-bottom: 24px;
    }

    .section-title {
      font-size: 14px;
      font-weight: 600;
      color: #1e293b;
      margin-bottom: 12px;
      padding-bottom: 8px;
      border-bottom: 1px solid #e2e8f0;
    }

    .emoji-selector {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px;
      background: #f8fafc;
      border-radius: 8px;
      margin-bottom: 16px;
    }

    .emoji-display {
      display: flex;
      gap: 8px;
      font-size: 24px;
    }

    .emoji-placeholder {
      color: #94a3b8;
      font-style: italic;
      font-size: 14px;
    }

    .emoji-btn {
      background: #10a37f;
      border: none;
      border-radius: 6px;
      padding: 8px 16px;
      color: white;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.15s;
    }

    .emoji-btn:hover {
      background: #0d8a6a;
    }

    .knowledge-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .knowledge-input {
      display: flex;
      gap: 8px;
    }

    .knowledge-text-input {
      flex: 1;
      padding: 8px 12px;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      font-size: 13px;
    }

    .add-knowledge-btn {
      background: #10a37f;
      border: none;
      border-radius: 6px;
      padding: 8px 16px;
      color: white;
      font-size: 13px;
      cursor: pointer;
    }

    .knowledge-items {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }

    .knowledge-tag {
      background: #e0f2fe;
      color: #0369a1;
      padding: 4px 10px;
      border-radius: 4px;
      font-size: 12px;
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .knowledge-remove {
      background: none;
      border: none;
      cursor: pointer;
      font-size: 14px;
      color: #0369a1;
    }

    .preview-section {
      padding: 20px;
      background: #f8fafc;
      border-top: 1px solid #e2e8f0;
    }

    .empty-state {
      text-align: center;
      padding: 40px;
      color: #94a3b8;
    }

    .empty-icon {
      font-size: 48px;
      margin-bottom: 16px;
    }

    .empty-title {
      font-size: 16px;
      font-weight: 600;
      margin-bottom: 8px;
    }

    .empty-description {
      font-size: 14px;
    }

    .create-btn {
      background: #10a37f;
      border: none;
      border-radius: 6px;
      padding: 10px 20px;
      color: white;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      margin-top: 16px;
    }

    .create-btn:hover {
      background: #0d8a6a;
    }
  `

  connectedCallback() {
    super.connectedCallback()
    if (this.profile) {
      this.tempProfile = JSON.parse(JSON.stringify(this.profile))
    } else {
      this._createNewProfile()
    }
  }

  private _createNewProfile() {
    this.tempProfile = {
      name: 'New Profile',
      description: '',
      personality: {
        voice: {
          tone: 0.5,
          formality: 0.5,
          humor: 0.3,
          sarcasm: 0.2,
          enthusiasm: 0.6,
          directness: 0.5
        },
        patterns: {
          emojiFrequency: 0.4,
          sentenceLength: 0.5,
          punctuation: 0.5
        },
        domains: [],
        values: [],
        knowledge: []
      },
      emojis: [],
      version: '1.0'
    }
  }

  private _onTraitChange(e: CustomEvent) {
    if (!this.tempProfile) return

    const { trait, value } = e.detail

    // Map trait to profile structure
    if (trait in this.tempProfile.personality.voice) {
      this.tempProfile.personality.voice[trait as keyof typeof this.tempProfile.personality.voice] = value
    } else if (trait in this.tempProfile.personality.patterns) {
      this.tempProfile.personality.patterns[trait as keyof typeof this.tempProfile.personality.patterns] = value
    }

    this.hasUnsavedChanges = true
    this.requestUpdate()
  }

  private _onEmojiSelect(e: CustomEvent) {
    if (!this.tempProfile) return
    this.tempProfile.emojis = e.detail.emojis
    this.hasUnsavedChanges = true
    this.requestUpdate()
  }

  private _onDomainsChange(e: CustomEvent) {
    if (!this.tempProfile) return
    this.tempProfile.personality.domains = e.detail.domains
    this.hasUnsavedChanges = true
    this.requestUpdate()
  }

  private _onValuesChange(e: CustomEvent) {
    if (!this.tempProfile) return
    this.tempProfile.personality.values = e.detail.values
    this.hasUnsavedChanges = true
    this.requestUpdate()
  }

  private _onProfileNameChange(e: Event) {
    if (!this.tempProfile) return
    this.tempProfile.name = (e.target as HTMLInputElement).value
    this.hasUnsavedChanges = true
  }

  private _onSave() {
    if (!this.tempProfile) return

    this.tempProfile.updatedAt = new Date().toISOString()

    this.dispatchEvent(new CustomEvent('profile-save', {
      detail: { profile: this.tempProfile },
      bubbles: true,
      composed: true
    }))

    this.hasUnsavedChanges = false
    this.profile = this.tempProfile
  }

  private _onCancel() {
    this.dispatchEvent(new CustomEvent('profile-cancel', {
      bubbles: true,
      composed: true
    }))
  }

  render() {
    if (!this.tempProfile) {
      return html`
        <div class="profile-editor">
          <div class="empty-state">
            <div class="empty-icon">👤</div>
            <div class="empty-title">No Profile Selected</div>
            <div class="empty-description">Create a new personality profile or select an existing one to edit</div>
            <button class="create-btn" @click="${this._createNewProfile}">Create New Profile</button>
          </div>
        </div>
      `
    }

    return html`
      <div class="profile-editor">
        <div class="editor-header">
          <div class="header-left">
            <input
              type="text"
              class="profile-name-input"
              placeholder="Profile Name"
              value="${this.tempProfile.name}"
              @input="${this._onProfileNameChange}"
            />
            ${this.hasUnsavedChanges ? html`<span class="unsaved-indicator●</span>` : ''}
          </div>
          <div class="header-actions">
            <button class="header-btn" @click="${this._onCancel}">Cancel</button>
            <button class="header-btn save" @click="${this._onSave}">Save Profile</button>
          </div>
        </div>

        <div class="editor-tabs">
          <button
            class="tab-btn ${this.activeTab === 'traits' ? 'active' : ''}"
            @click="${() => this.activeTab = 'traits'}"
          >
            Voice & Tone
          </button>
          <button
            class="tab-btn ${this.activeTab === 'domains' ? 'active' : ''}"
            @click="${() => this.activeTab = 'domains'}"
          >
            Domains
          </button>
          <button
            class="tab-btn ${this.activeTab === 'values' ? 'active' : ''}"
            @click="${() => this.activeTab = 'values'}"
          >
            Values
          </button>
          <button
            class="tab-btn ${this.activeTab === 'knowledge' ? 'active' : ''}"
            @click="${() => this.activeTab = 'knowledge'}"
          >
            Knowledge
          </button>
        </div>

        <div class="tab-content">
          ${this._renderActiveTab()}
        </div>

        <div class="preview-section">
          <pcp-live-preview
            .profile="${this.tempProfile}"
          ></pcp-live-preview>
        </div>

        ${this.isEmojiPickerOpen ? html`
          <pcp-emoji-picker
            .selectedEmojis="${new Set(this.tempProfile.emojis || [])}"
            @emoji-selection-confirm="${this._onEmojiSelect}"
          ></pcp-emoji-picker>
        ` : ''}
      </div>
    `
  }

  private _renderActiveTab() {
    if (!this.tempProfile) return ''

    switch (this.activeTab) {
      case 'traits':
        return this._renderTraitsTab()
      case 'domains':
        return this._renderDomainsTab()
      case 'values':
        return this._renderValuesTab()
      case 'knowledge':
        return this._renderKnowledgeTab()
      default:
        return ''
    }
  }

  private _renderTraitsTab() {
    if (!this.tempProfile) return ''

    const voice = this.tempProfile.personality.voice
    const patterns = this.tempProfile.personality.patterns

    return html`
      <div class="traits-section">
        <div class="emoji-selector">
          <div class="emoji-display">
            ${this.tempProfile.emojis && this.tempProfile.emojis.length > 0
              ? this.tempProfile.emojis.map(e => html`<span>${e}</span>`)
              : html`<span class="emoji-placeholder">Select emojis...</span>`
            }
          </div>
          <button class="emoji-btn" @click="${() => this.isEmojiPickerOpen = true}">
            ${this.tempProfile.emojis && this.tempProfile.emojis.length > 0 ? 'Change Emojis' : 'Select Emojis'}
          </button>
        </div>

        <div class="traits-grid">
          <div>
            <div class="section-title">Voice & Tone</div>
            <pcp-trait-slider
              .config="${{ trait: 'Tone', value: voice.tone }}"
              @trait-change="${this._onTraitChange}"
            ></pcp-trait-slider>
            <pcp-trait-slider
              .config="${{ trait: 'Formality', value: voice.formality }}"
              @trait-change="${this._onTraitChange}"
            ></pcp-trait-slider>
            <pcp-trait-slider
              .config="${{ trait: 'Humor', value: voice.humor }}"
              @trait-change="${this._onTraitChange}"
            ></pcp-trait-slider>
            <pcp-trait-slider
              .config="${{ trait: 'Sarcasm', value: voice.sarcasm }}"
              @trait-change="${this._onTraitChange}"
            ></pcp-trait-slider>
            <pcp-trait-slider
              .config="${{ trait: 'Enthusiasm', value: voice.enthusiasm }}"
              @trait-change="${this._onTraitChange}"
            ></pcp-trait-slider>
            <pcp-trait-slider
              .config="${{ trait: 'Directness', value: voice.directness }}"
              @trait-change="${this._onTraitChange}"
            ></pcp-trait-slider>
          </div>

          <div>
            <div class="section-title">Communication Patterns</div>
            <pcp-trait-slider
              .config="${{ trait: 'Emoji Frequency', value: patterns.emojiFrequency }}"
              @trait-change="${this._onTraitChange}"
            ></pcp-trait-slider>
            <pcp-trait-slider
              .config="${{ trait: 'Sentence Length', value: patterns.sentenceLength }}"
              @trait-change="${this._onTraitChange}"
            ></pcp-trait-slider>
            <pcp-trait-slider
              .config="${{ trait: 'Punctuation', value: patterns.punctuation }}"
              @trait-change="${this._onTraitChange}"
            ></pcp-trait-slider>
          </div>
        </div>
      </div>
    `
  }

  private _renderDomainsTab() {
    return html`
      <pcp-domain-editor
        .selectedDomains="${this.tempProfile?.personality.domains || []}"
        @domains-change="${this._onDomainsChange}"
      ></pcp-domain-editor>
    `
  }

  private _renderValuesTab() {
    return html`
      <pcp-values-editor
        .values="${this.tempProfile?.personality.values || []}"
        @values-change="${this._onValuesChange}"
      ></pcp-values-editor>
    `
  }

  private _renderKnowledgeTab() {
    if (!this.tempProfile) return ''

    const knowledge = this.tempProfile.personality.knowledge || []
    let newKnowledge = ''

    return html`
      <div class="knowledge-list">
        <div class="knowledge-input">
          <input
            type="text"
            class="knowledge-text-input"
            placeholder="Add knowledge area (e.g., 'Software Engineering', 'Creative Writing')"
            @input="${(e: Event) => newKnowledge = (e.target as HTMLInputElement).value}"
            @keypress="${(e: KeyboardEvent) => {
              if (e.key === 'Enter' && newKnowledge.trim()) {
                this.tempProfile!.personality.knowledge = [
                  ...this.tempProfile!.personality.knowledge,
                  newKnowledge.trim()
                ]
                this.hasUnsavedChanges = true
                this.requestUpdate()
              }
            }}"
          />
          <button class="add-knowledge-btn">Add</button>
        </div>
        <div class="knowledge-items">
          ${knowledge.map(k => html`
            <div class="knowledge-tag">
              ${k}
              <button
                class="knowledge-remove"
                @click="${() => {
                  this.tempProfile!.personality.knowledge = this.tempProfile!.personality.knowledge.filter(item => item !== k)
                  this.hasUnsavedChanges = true
                  this.requestUpdate()
                }}"
              >
                ✕
              </button>
            </div>
          `)}
        </div>
      </div>
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'pcp-profile-editor': ProfileEditor
  }
}
