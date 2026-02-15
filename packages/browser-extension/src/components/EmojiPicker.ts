/**
 * Emoji Picker Component
 * Grid-based emoji selection with search functionality
 */

import { LitElement, html, css } from 'lit'
import { property, customElement, state } from 'lit/decorators.js'

export interface EmojiData {
  emoji: string
  name: string
  keywords: string[]
  category: string
}

/**
 * Emoji categories with curated emoji sets
 */
const EMOJI_CATEGORIES: Record<string, string[]> = {
  faces: ['😀', '😃', '😄', '😁', '😆', '😅', '😉', '😊', '😋', '😌', '😍', '😘', '😙', '🥰', '🤩', '😎', '🤯', '😏', '🫥'],
  people: ['👋', '👶', '👴', '👱', '👼', '🧑', '👲', '🧒', '👷', '🧕', '👮', '👺', '👻', '👽', '👾', '👿', '🤚', '🤵', '🤥', '🤲', '🤱', '🤢', '🤡'],
  nature: ['🌞', '⭐', '🌟', '🌠', '☀', '☁', '⚡', '☂', '❄', '❇', '🏔', '🏕', '🌙', '🌈', '🔥', '💧', '🌊'],
  objects: ['⌚', '⌛', '🌐', '💻', '📱', '💡', '🔑', '🔒', '🔓', '🎁', '🎈', '🎉', '🏆', '🔔', '🔕'],
  symbols: ['⭐', '⚓', '⚔', '⚕', '⚖', '⚙', '❌', '✅', '❤', '💔', '🔥', '⚡', '🌟', '💫', '✨', '🎯', '💯'],
  activities: ['✈️', '⚾', '⚽', '🏃', '🎮', '🎨', '🎬', '🎵', '🎸', '🎹', '🎲', '🏊', '🚴', '⛷️', '🏔️'],
  food: ['🍎', '🍊', '🍋', '🍌', '🍕', '🍔', '🍒', '🍓', '🥞', '🥑', '🥘', '🥙', '🍜', '🍣', '🍷', '☕'],
  places: ['🏠', '🏡', '🏢', '🏣', '🏤', '🏥', '🏦', '🏨', '🏩', '🏪', '🏫', '🏰', '🏯', '🏭', '⛪'],
  sports: ['⚽', '⛳', '⛹️', '⛷️', '🎾', '🎽', '🏏', '🏐', '🏓', '🏸', '🥊', '🥋', '⛸️', '🥎', '🎳'],
  travel: ['✈️', '🚗', '🚘', '🚐', '🛬', '🚕', '🚙', '🏰', '🛫', '🚔', '🚢', '🚁', '🚂', '🚆', '🚇']
}

/**
 * Emoji metadata for search
 */
const EMOJI_METADATA: EmojiData[] = [
  { emoji: '😀', name: 'Grinning Face', keywords: ['smile', 'happy', 'joy'], category: 'faces' },
  { emoji: '😃', name: 'Winking Face', keywords: ['wink', 'playful'], category: 'faces' },
  { emoji: '😉', name: 'Winking Face', keywords: ['wink', 'playful', 'mischievous'], category: 'faces' },
  { emoji: '😊', name: 'Smiling Face', keywords: ['smile', 'happy', 'warm'], category: 'faces' },
  { emoji: '😎', name: 'Cool Face', keywords: ['cool', 'sunglasses'], category: 'faces' },
  { emoji: '😍', name: 'Heart Eyes', keywords: ['love', 'heart', 'adore'], category: 'faces' },
  { emoji: '🤩', name: 'Star Eyes', keywords: ['amazed', 'star'], category: 'faces' },
  { emoji: '🤯', name: 'Exploding Head', keywords: ['mind blown', 'amazing'], category: 'faces' },
  { emoji: '🔥', name: 'Fire', keywords: ['fire', 'hot', 'lit'], category: 'symbols' },
  { emoji: '⭐', name: 'Star', keywords: ['star', 'favorite'], category: 'symbols' },
  { emoji: '💯', name: 'Hundred', keywords: ['perfect', 'hundred'], category: 'symbols' },
  { emoji: '✅', name: 'Check Mark', keywords: ['check', 'done', 'verified'], category: 'symbols' },
  { emoji: '❌', name: 'Cross Mark', keywords: ['wrong', 'x', 'no'], category: 'symbols' },
  { emoji: '💡', name: 'Light Bulb', keywords: ['idea', 'light', 'bulb'], category: 'objects' },
  { emoji: '☕', name: 'Coffee', keywords: ['coffee', 'drink', 'caffeine'], category: 'food' },
  { emoji: '🍕', name: 'Pizza', keywords: ['pizza', 'food'], category: 'food' }
]

/**
 * Emoji Picker Component
 */
@customElement('pcp-emoji-picker')
export class EmojiPicker extends LitElement {
  // State
  @state()
  private selectedEmojis: Set<string> = new Set()

  @state()
  private searchQuery: string = ''

  @state()
  private isVisible: boolean = false

  @state()
  private activeCategory: string = 'faces'

  @property({ attribute: false })
  maxSelection: number = 5

  static styles = css`
    :host {
      display: block;
    }

    .emoji-picker {
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      z-index: 10000;
      background: white;
      border-radius: 12px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
      font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      max-width: 400px;
      width: 90vw;
      max-height: 80vh;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }

    .emoji-picker[hidden] {
      display: none;
    }

    .picker-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 16px;
      border-bottom: 1px solid #e2e8f0;
      background: #f8fafc;
      border-radius: 12px 12px 0 0;
    }

    .picker-title {
      font-size: 16px;
      font-weight: 600;
      color: #1e293b;
      margin: 0;
    }

    .close-btn {
      background: none;
      border: none;
      border-radius: 50%;
      cursor: pointer;
      font-size: 16px;
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #64748b;
      transition: background 0.15s;
    }

    .close-btn:hover {
      background: #e2e8f0;
      color: #1e293b;
    }

    .search-bar {
      padding: 12px 16px;
      border-bottom: 1px solid #e2e8f0;
    }

    .search-input {
      width: 100%;
      padding: 10px 14px;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      font-size: 14px;
      outline: none;
      font-family: system-ui;
      transition: border-color 0.15s;
    }

    .search-input:focus {
      border-color: #10a37f;
      box-shadow: 0 0 0 3px rgba(16, 163, 127, 0.1);
    }

    .categories {
      display: flex;
      gap: 4px;
      padding: 8px 16px;
      overflow-x: auto;
      border-bottom: 1px solid #e2e8f0;
      -webkit-overflow-scrolling: touch;
    }

    .categories::-webkit-scrollbar {
      display: none;
    }

    .category-tab {
      background: none;
      border: none;
      padding: 6px 12px;
      border-radius: 6px;
      font-size: 13px;
      color: #64748b;
      cursor: pointer;
      white-space: nowrap;
      transition: all 0.15s;
    }

    .category-tab:hover {
      background: #f1f5f9;
      color: #1e293b;
    }

    .category-tab.active {
      background: #10a37f;
      color: white;
      font-weight: 500;
    }

    .emoji-grid {
      display: grid;
      grid-template-columns: repeat(8, 1fr);
      gap: 4px;
      padding: 16px;
      overflow-y: auto;
      flex: 1;
      -webkit-overflow-scrolling: touch;
    }

    .emoji-btn {
      width: 40px;
      height: 40px;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-size: 22px;
      background: transparent;
      transition: all 0.15s;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .emoji-btn:hover {
      background: #f1f5f9;
      transform: scale(1.1);
    }

    .emoji-btn.selected {
      background: rgba(16, 163, 127, 0.2);
      border: 2px solid #10a37f;
    }

    .selected-bar {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px 16px;
      border-top: 1px solid #e2e8f0;
      background: #f8fafc;
    }

    .selected-count {
      font-size: 12px;
      font-weight: 600;
      color: #64748b;
      white-space: nowrap;
    }

    .selected-emojis {
      display: flex;
      gap: 4px;
      flex: 1;
      overflow-x: auto;
    }

    .selected-emoji {
      font-size: 24px;
      line-height: 1;
    }

    .action-buttons {
      display: flex;
      gap: 8px;
    }

    .clear-btn, .add-all-btn, .confirm-btn {
      padding: 8px 16px;
      border: none;
      border-radius: 6px;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.15s;
    }

    .clear-btn, .add-all-btn {
      background: #e2e8f0;
      color: #475569;
    }

    .clear-btn:hover, .add-all-btn:hover {
      background: #cbd5e1;
    }

    .clear-btn:disabled, .add-all-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .confirm-btn {
      background: #10a37f;
      color: white;
    }

    .confirm-btn:hover {
      background: #0d8a6a;
    }

    .no-results {
      text-align: center;
      padding: 32px;
      color: #94a3b8;
      font-size: 14px;
    }
  `

  show() {
    this.isVisible = true
    this.requestUpdate()
  }

  hide() {
    this.isVisible = false
    this.requestUpdate()
  }

  toggle() {
    this.isVisible = !this.isVisible
    this.requestUpdate()
  }

  private _getFilteredEmojis(): { emoji: string; name?: string; keywords?: string[] }[] {
    // If searching, use metadata
    if (this.searchQuery.trim()) {
      const query = this.searchQuery.toLowerCase()
      return EMOJI_METADATA.filter(e =>
        e.name.toLowerCase().includes(query) ||
        e.keywords.some(k => k.toLowerCase().includes(query))
      )
    }

    // Otherwise show category
    return EMOJI_CATEGORIES[this.activeCategory]?.map(emoji => ({ emoji })) || []
  }

  private _toggleEmoji(emoji: string) {
    const newSelected = new Set(this.selectedEmojis)

    if (newSelected.has(emoji)) {
      newSelected.delete(emoji)
    } else {
      if (newSelected.size >= this.maxSelection) {
        // Remove first (oldest) selection
        const first = newSelected.values().next().value
        newSelected.delete(first)
      }
      newSelected.add(emoji)
    }

    this.selectedEmojis = newSelected
  }

  private _clearSelection() {
    this.selectedEmojis = new Set()
  }

  private _addAllFromCategory() {
    const emojis = EMOJI_CATEGORIES[this.activeCategory] || []
    const newSelected = new Set(this.selectedEmojis)

    for (const emoji of emojis) {
      if (newSelected.size >= this.maxSelection) break
      if (!newSelected.has(emoji)) {
        newSelected.add(emoji)
      }
    }

    this.selectedEmojis = newSelected
  }

  private _confirmSelection() {
    this.dispatchEvent(new CustomEvent('emoji-selection-confirm', {
      detail: {
        emojis: Array.from(this.selectedEmojis)
      },
      bubbles: true,
      composed: true
    }))
    this.hide()
  }

  private _onSearchInput(e: Event) {
    this.searchQuery = (e.target as HTMLInputElement).value
  }

  private _onClearSearch() {
    this.searchQuery = ''
  }

  render() {
    if (!this.isVisible) {
      return html`<div class="emoji-picker" hidden></div>`
    }

    const filteredEmojis = this._getFilteredEmojis()
    const selectedList = Array.from(this.selectedEmojis)

    return html`
      <div class="emoji-picker">
        <div class="picker-header">
          <div class="picker-title">Select Emojis</div>
          <button class="close-btn" @click="${() => this.hide()}">✕</button>
        </div>

        <div class="search-bar">
          <input
            type="text"
            class="search-input"
            placeholder="Search emojis..."
            value="${this.searchQuery}"
            @input="${this._onSearchInput}"
          />
        </div>

        ${!this.searchQuery ? html`
          <div class="categories">
            ${Object.keys(EMOJI_CATEGORIES).map(category => html`
              <button
                class="category-tab ${this.activeCategory === category ? 'active' : ''}"
                @click="${() => { this.activeCategory = category }}"
              >
                ${category.charAt(0).toUpperCase() + category.slice(1)}
              </button>
            `)}
          </div>
        ` : ''}

        <div class="emoji-grid">
          ${filteredEmojis.length > 0 ? filteredEmojis.map(({ emoji, name, keywords }) => html`
            <button
              class="emoji-btn ${this.selectedEmojis.has(emoji) ? 'selected' : ''}"
              title="${name || ''}"
              @click="${() => this._toggleEmoji(emoji)}"
            >
              ${emoji}
            </button>
          `) : html`
            <div class="no-results">No emojis found</div>
          `}
        </div>

        <div class="selected-bar">
          <div class="selected-count">${selectedList.length} / ${this.maxSelection} selected</div>
          <div class="selected-emojis">
            ${selectedList.map(emoji => html`
              <span class="selected-emoji">${emoji}</span>
            `)}
          </div>
          <div class="action-buttons">
            <button
              class="clear-btn"
              @click="${this._clearSelection}"
              ?disabled="${selectedList.length === 0}"
            >
              Clear
            </button>
            <button
              class="add-all-btn"
              @click="${this._addAllFromCategory}"
              ?disabled="${selectedList.length >= this.maxSelection}"
            >
              Add Top ${this.maxSelection}
            </button>
            <button
              class="confirm-btn"
              @click="${this._confirmSelection}"
              ?disabled="${selectedList.length === 0}"
            >
              Confirm
            </button>
          </div>
        </div>
      </div>
    `
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'pcp-emoji-picker': EmojiPicker
  }
}
