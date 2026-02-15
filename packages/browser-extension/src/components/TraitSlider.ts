/**
 * Range Slider Component
 * Reusable slider for personality traits with live value display
 */

import { LitElement, html, css } from 'lit'
import { property, customElement } from 'lit/decorators.js'
import { repeat } from 'lit/directives/repeat.js'

export interface TraitSliderConfig {
  trait: string
  min?: number
  max?: number
  step?: number
  value?: number
  unit?: string
}

/**
 * Represents a single trait slider with value display
 */
@customElement('pcp-trait-slider')
export class TraitSlider extends LitElement {
  // Properties
  @property({ attribute: false })
  config: TraitSliderConfig = {
    trait: 'Tone',
    min: 0,
    max: 1,
    step: 0.01,
    value: 0.5,
    unit: ''
  }

  // Internal state
  private _value: number = 0.5

  static styles = css`
    :host {
      display: block;
      width: 100%;
      margin: 12px 0;
    }

    .trait-slider {
      position: relative;
      width: 100%;
    }

    .slider-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
    }

    .trait-label {
      font-size: 14px;
      font-weight: 500;
      color: #1e293b;
      white-space: nowrap;
    }

    .value-display {
      background: linear-gradient(135deg, #10a37f 0%, #1a7f64 100%);
      border-radius: 6px;
      padding: 4px 12px;
      min-width: 45px;
      text-align: center;
      color: white;
      font-size: 13px;
      font-weight: 600;
      box-shadow: 0 2px 4px rgba(16, 163, 127, 0.2);
    }

    .slider-container {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .slider-track {
      flex: 1;
      position: relative;
      height: 6px;
      background: #e2e8f0;
      border-radius: 3px;
      overflow: hidden;
    }

    .slider-fill {
      position: absolute;
      left: 0;
      top: 0;
      height: 100%;
      background: linear-gradient(90deg, #10a37f 0%, #1a7f64 100%);
      transition: width 0.15s ease;
    }

    .slider-input {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      opacity: 0;
      cursor: pointer;
    }

    .slider-thumb {
      position: absolute;
      top: 50%;
      transform: translate(-50%, -50%);
      width: 18px;
      height: 18px;
      background: white;
      border: 3px solid #10a37f;
      border-radius: 50%;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
      pointer-events: none;
      transition: left 0.15s ease;
    }

    .controls {
      display: flex;
      gap: 6px;
      margin-top: 8px;
    }

    .control-btn {
      background: #f1f5f9;
      border: none;
      border-radius: 4px;
      padding: 4px 8px;
      font-size: 11px;
      font-weight: 500;
      color: #475569;
      cursor: pointer;
      transition: all 0.15s;
    }

    .control-btn:hover {
      background: #e2e8f0;
      color: #1e293b;
    }

    .unit {
      font-size: 11px;
      color: #94a3b8;
      margin-left: 4px;
    }
  `

  set value(v: number) {
    const clamped = Math.max(
      this.config.min ?? 0,
      Math.min(this.config.max ?? 1, v)
    )
    if (this._value !== clamped) {
      this._value = clamped
      this.requestUpdate()
    }
  }

  get value(): number {
    return this._value
  }

  willUpdate() {
    if (this.config.value !== undefined) {
      this._value = this.config.value
    }
  }

  private _getPercentage(): number {
    const min = this.config.min ?? 0
    const max = this.config.max ?? 1
    return Math.round((this._value - min) / (max - min) * 100)
  }

  private _formatValue(): string {
    return Math.round(this._value * 100).toString()
  }

  private _onInputChange(e: Event) {
    const input = e.target as HTMLInputElement
    this.value = parseFloat(input.value)
    this._dispatchChange()
  }

  private _stepUp() {
    const step = this.config.step ?? 0.01
    const max = this.config.max ?? 1
    this.value = Math.min(max, this._value + step)
    this._dispatchChange()
  }

  private _stepDown() {
    const step = this.config.step ?? 0.01
    const min = this.config.min ?? 0
    this.value = Math.max(min, this._value - step)
    this._dispatchChange()
  }

  private _setMin() {
    this.value = this.config.min ?? 0
    this._dispatchChange()
  }

  private _setMax() {
    this.value = this.config.max ?? 1
    this._dispatchChange()
  }

  private _dispatchChange() {
    this.dispatchEvent(new CustomEvent('trait-change', {
      detail: {
        trait: this.config.trait,
        value: this._value,
        formatted: this._formatValue()
      },
      bubbles: true,
      composed: true
    }))
  }

  render() {
    const displayValue = this._formatValue()
    const percentage = this._getPercentage()
    const min = this.config.min ?? 0
    const max = this.config.max ?? 1

    return html`
      <div class="trait-slider">
        <div class="slider-header">
          <div class="trait-label">
            ${this.config.trait}
            ${this.config.unit ? html`<span class="unit">(${this.config.unit})</span>` : ''}
          </div>
          <div class="value-display">${displayValue}</div>
        </div>

        <div class="slider-container">
          <div class="slider-track">
            <div class="slider-fill" style="width: ${percentage}%"></div>
            <div class="slider-thumb" style="left: ${percentage}%"></div>
            <input
              type="range"
              class="slider-input"
              min="${min}"
              max="${max}"
              step="${this.config.step ?? 0.01}"
              value="${this._value}"
              @input="${this._onInputChange}"
            />
          </div>
        </div>

        <div class="controls">
          <button class="control-btn" @click="${this._stepDown}" title="Decrease">
            −
          </button>
          <button class="control-btn" @click="${this._stepUp}" title="Increase">
            +
          </button>
          <button class="control-btn" @click="${this._setMin}" title="Set to minimum">
            Min
          </button>
          <button class="control-btn" @click="${this._setMax}" title="Set to maximum">
            Max
          </button>
        </div>
      </div>
    `
  }
}

/**
 * Trait configuration presets for all personality dimensions
 */
export const TRAIT_PRESETS: Record<string, Omit<TraitSliderConfig, 'trait'>> = {
  // Voice & Tone (0-1 scale)
  tone: { min: 0, max: 1, step: 0.01, value: 0.5 },
  formality: { min: 0, max: 1, step: 0.01, value: 0.5 },
  humor: { min: 0, max: 1, step: 0.01, value: 0.3 },
  sarcasm: { min: 0, max: 1, step: 0.01, value: 0.2 },
  enthusiasm: { min: 0, max: 1, step: 0.01, value: 0.6 },
  directness: { min: 0, max: 1, step: 0.01, value: 0.5 },

  // Communication Patterns (0-1 scale)
  emojiFrequency: { min: 0, max: 1, step: 0.01, value: 0.4 },
  sentenceLength: { min: 0, max: 1, step: 0.01, value: 0.5 },
  punctuation: { min: 0, max: 1, step: 0.01, value: 0.5 },

  // Content (V2 experimental)
  cognitivePatterns: { min: 0, max: 1, step: 0.01, value: 0.5 },
  emotionalPatterns: { min: 0, max: 1, step: 0.01, value: 0.5 },
  socialDynamics: { min: 0, max: 1, step: 0.01, value: 0.5 }
}

/**
 * Trait display names
 */
export const TRAIT_NAMES: Record<string, string> = {
  tone: 'Primary Tone',
  formality: 'Formality Level',
  humor: 'Humor Level',
  sarcasm: 'Sarcasm Level',
  enthusiasm: 'Enthusiasm Level',
  directness: 'Directness Level',
  emojiFrequency: 'Emoji Usage Frequency',
  sentenceLength: 'Sentence Length',
  punctuation: 'Punctuation Patterns',
  cognitivePatterns: 'Cognitive Patterns',
  emotionalPatterns: 'Emotional Patterns',
  socialDynamics: 'Social Dynamics'
}

declare global {
  interface HTMLElementTagNameMap {
    'pcp-trait-slider': TraitSlider
  }
}
