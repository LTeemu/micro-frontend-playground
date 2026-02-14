import { Component, OnInit, OnDestroy, signal } from '@angular/core';
import { sharedStore } from '@mfe/shared';

@Component({
  selector: 'angular-widget-comp',
  standalone: true,
  template: `
    <div class="angular-widget" style="position: relative;">
      <div style="position: relative; z-index: 1;">
        <h3>Angular Widget</h3>
        <p>This is an Angular component inside a Web Component.</p>
        <button (click)="increment()">Count is {{ count() }}</button>
      </div>
      <div class="framework-watermark">
        <svg viewBox="0 0 250 250" xmlns="http://www.w3.org/2000/svg">
          <path fill="#DD0031" d="M125 30L31.9 63.2l14.2 123.1L125 230l78.9-43.7 14.2-123.1z"/>
          <path fill="#FFF" d="M125 52.1L66.8 182.6h21.7l11.7-29.2h49.4l11.7 29.2h21.7L125 52.1zm17 83.3h-34l17-40.9 17 40.9z"/>
        </svg>
      </div>
    </div>
  `,
  styles: [`
    @import '@mfe/shared/theme.css';
    .angular-widget {
      padding: var(--card-padding);
      font-family: inherit;
      color: var(--text-primary);
      text-align: left;
      position: relative;
      --wm-svg-size: 80%;
    }
    h3 {
      color: #dd0031;
      margin-top: 0;
      margin-bottom: 1.5rem;
      font-size: 1.25rem;
    }
    p {
      color: var(--text-secondary);
      margin-bottom: 1.5rem;
    }
    button {
      padding: 0.75rem 1.5rem;
      background: #dd0031;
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
  `]
})
export class AngularWidgetComponent implements OnInit, OnDestroy {
  count = signal(sharedStore.getCount());
  private unsubscribe?: () => void;

  ngOnInit() {
    this.unsubscribe = sharedStore.subscribe((newCount) => {
      this.count.set(newCount);
    });
  }

  ngOnDestroy() {
    if (this.unsubscribe) this.unsubscribe();
  }

  increment() {
    sharedStore.increment();
  }
}
