import { LitElement, html, css } from 'lit'
import { sharedStateQueue, eventBus } from '@mfe/shared'

export class LitWidget extends LitElement {
  count: number = sharedStateQueue.getState()
  private _unsubscribe?: () => void

  static properties = {
    count: { type: Number },
  }

  static styles = css`
    @import '@mfe/shared/theme.css';

    :host {
      display: block;
      padding: var(--card-padding);
      font-family: inherit;
      color: var(--text-primary);
      text-align: left;
      position: relative;
      --wm-svg-size: 65%; /* Framework-specific visual weight */
    }
    h3 {
      color: #324fff;
      margin-top: 0;
      margin-bottom: 1.5rem;
      font-size: 1.25rem;
    }
    .counter-controls {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .count-display {
      font-weight: 600;
    }

    button {
      padding: 0.6rem 1.2rem;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 600;
      color: white;
      transition: all 0.3s ease;
      font-family: inherit;
    }

    .btn-primary { background: #324fff; }
    .btn-secondary { background: rgba(50, 79, 255, 0.1); color: #324fff; border: 1px solid #324fff; }

    button:hover {
      filter: brightness(1.1);
      transform: translateY(-2px);
    }

    .framework-watermark {
      position: absolute;
      bottom: 15px;
      right: 15px;
      width: 110px;
      height: 110px;
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: var(--wm-opacity, 0.3);
      pointer-events: none;
      z-index: 0;
      transform: rotate(var(--wm-rotate, -15deg)) scale(var(--wm-scale, 1));
      transition: var(--transition-smooth);
      overflow: hidden;
    }

    :host(.is-glowing) .lit-widget {
      box-shadow: inset 0 0 50px rgba(50, 71, 94, 0.3), 0 0 20px rgba(50, 71, 94, 0.4);
      background: rgba(50, 71, 94, 0.05) !important;
    }

    .framework-watermark svg {
      width: var(--wm-svg-size, 80%);
      height: auto;
      max-height: var(--wm-svg-size, 80%);
      filter: drop-shadow(0 0 10px rgba(0, 0, 0, 0.1));
    }
  `

  connectedCallback() {
    super.connectedCallback()
    this._unsubscribe = sharedStateQueue.subscribe((newCount) => {
      this.count = newCount
    })
  }

  disconnectedCallback() {
    super.disconnectedCallback()
    if (this._unsubscribe) this._unsubscribe()
  }

  render() {
    return html`
      <div class="lit-widget" style="position: relative; z-index: 1;">
        <h3>Lit Widget</h3>
        <p>This is a Lit component inside a Web Component.</p>
        <div class="counter-controls">
          <button @click=${this._decrement} class="btn-secondary">-1</button>
          <div class="count-display">Count is ${this.count}</div>
          <button @click=${this._increment} class="btn-primary">+1</button>
        </div>
      </div>
      <div class="framework-watermark">
        <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
          <path fill="#324fff" d="M50 0 L100 25 L100 75 L50 100 L0 75 L0 25 Z"/>
          <path fill="white" d="M35 30 L35 70 L65 70 L65 62 L43 62 L43 30 Z" />
        </svg>
      </div>
    `
  }

  private _increment() {
    eventBus.emit('MFE_COUNT_REQUEST', { framework: 'Lit', type: 'INCREMENT' });
  }

  private _decrement() {
    eventBus.emit('MFE_COUNT_REQUEST', { framework: 'Lit', type: 'DECREMENT' });
  }
}

customElements.define('lit-widget', LitWidget)
