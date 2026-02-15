import { Component, OnInit, OnDestroy, signal, ElementRef, inject } from '@angular/core';
import { sharedStateQueue, eventBus } from '@mfe/shared';

@Component({
  selector: 'angular-widget-comp',
  standalone: true,
  template: `
    <div class="angular-widget" style="position: relative; transition: all 0.5s ease;">
      <div style="position: relative; z-index: 1;">
        <h3>Angular Widget</h3>
        <p>This is an Angular component inside a Web Component.</p>
        <div class="counter-controls">
          <button (click)="decrement()" class="btn-secondary">-1</button>
          <div class="count-display">Count is {{ count() }}</div>
          <button (click)="increment()" class="btn-primary">+1</button>
        </div>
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
      border-radius: 12px;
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
    }
    .btn-primary { background: #dd0031; }
    .btn-secondary { background: rgba(221, 0, 49, 0.1); color: #dd0031; border: 1px solid #dd0031; }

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
  count = signal(sharedStateQueue.getState());
  private el = inject(ElementRef);
  private unsubscribe?: () => void;


  ngOnInit() {
    this.unsubscribe = sharedStateQueue.subscribe((newCount) => {
      this.count.set(newCount);
    });
  }

  ngOnDestroy() {
    if (this.unsubscribe) this.unsubscribe();

  }

  increment() {
    eventBus.emit('MFE_COUNT_REQUEST', { framework: 'Angular', type: 'INCREMENT' });
  }

  decrement() {
    eventBus.emit('MFE_COUNT_REQUEST', { framework: 'Angular', type: 'DECREMENT' });
  }
}
