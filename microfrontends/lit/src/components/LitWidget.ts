import { LitElement, html, css } from 'lit'
import { sharedStore } from '@mfe/shared'

export class LitWidget extends LitElement {
  count: number = sharedStore.getCount()
  private _unsubscribe?: () => void

  static properties = {
    count: { type: Number }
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
    p {
      color: var(--text-secondary);
      margin-bottom: 2rem;
    }
    button {
      padding: 0.75rem 1.5rem;
      background: #324fff;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 600;
      color: white;
      transition: var(--transition-smooth);
    }
    button:hover {
      filter: brightness(1.1);
      transform: scale(1.02);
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
    this._unsubscribe = sharedStore.subscribe((newCount) => {
      this.count = newCount
    })
  }

  disconnectedCallback() {
    super.disconnectedCallback()
    if (this._unsubscribe) this._unsubscribe()
  }

  render() {
    return html`
      <div style="position: relative; z-index: 1;">
        <h3>Lit Widget</h3>
        <p>This is a Lit component inside a Web Component.</p>
        <button @click=${this._increment}>Count is ${this.count}</button>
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
    sharedStore.increment()
  }
}

customElements.define('lit-widget', LitWidget)
