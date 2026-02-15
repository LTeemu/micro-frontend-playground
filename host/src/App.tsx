import { useEffect, useState } from 'react'
import './App.css'

interface WidgetCardProps {
  title?: string;
  children: React.ReactNode;
  className?: string;
}

/**
 * PURE UI: The "Shell" that is always visible.
 */
function WidgetCard({ title, children, className = "" }: WidgetCardProps) {
  return (
    <div className={`widget-container glass-panel ${className}`}>
      {title ? <h3>{title}</h3> : null}
      <div className="widget-content">
        {children}
      </div>
    </div>
  );
}

interface DynamicWidgetProps {
  load: () => Promise<any>;
  children: React.ReactNode;
}

/**
 * SKELETON: Simple empty placeholder that blinks while loading.
 */
function WidgetSkeleton() {
  return <div className="widget-skeleton glass-panel skeleton" />;
}

/**
 * SMART SLOT: Manages its own loading/error state internally.
 */
function DynamicWidget({ load, children }: DynamicWidgetProps) {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    load()
      .then(() => setLoaded(true))
      .catch((err) => {
        console.error("MFE Load Error:", err);
        setError(err.message);
      });
  }, [load]);

  if (error) return <div className="error">Error: {error}</div>;

  return (
    <div style={{ position: 'relative' }}>
      {!loaded && <WidgetSkeleton />}
      <div style={{
        opacity: loaded ? 1 : 0,
        pointerEvents: loaded ? 'auto' : 'none',
        transition: 'opacity 0.3s ease-in-out'
      }}>
        {children}
      </div>
    </div>
  );
}

import { useSharedCount } from './hooks/useSharedCount'
import { browserStorage, startMetricsGenerator } from '@mfe/shared'

function App() {
  const [count, increment] = useSharedCount()
  const [theme, setTheme] = useState<'light' | 'dark' | 'aurora'>(
    browserStorage.get('mfe-theme', 'light')
  )
  const [monitorOpen, setMonitorOpen] = useState(false)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    browserStorage.set('mfe-theme', theme);
  }, [theme]);

  useEffect(() => {
    // Start the metrics generator on app mount
    startMetricsGenerator(500);
  }, []);

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>Micro-Frontend</h1>
        <p className="subtitle">Cross-Framework Orchestration with Shared State</p>
      </header>

      <div className="dashboard-layout full-height">
        <button
          className="floating-monitor-button"
          onClick={() => setMonitorOpen(true)}
          title="Open monitors"
          aria-label="Open monitors"
        >
          ☰
        </button>

        <main className="dashboard-content">
        <div className="theme-switcher" style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'center', gap: '1rem' }}>
          {(['light', 'dark', 'aurora'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTheme(t)}
              style={{
                background: theme === t ? 'var(--accent-primary)' : 'var(--btn-bg-inactive)',
                color: theme === t ? 'var(--btn-text)' : 'var(--text-primary)',
                padding: '0.5rem 1.25rem',
                fontSize: '0.8rem',
                textTransform: 'capitalize',
                boxShadow: 'none',
                border: theme === t ? 'none' : '1px solid var(--glass-border)'
              }}
            >
              {t}
            </button>
          ))}
        </div>

        <button onClick={increment}>
          Global Sync Count: {count}
        </button>
        <p style={{ marginTop: '1.5rem', opacity: 0.7, fontSize: '0.9rem' }}>
          This state is reactive across <strong>React, Vue, Lit, and Angular</strong> in real-time.
        </p>

        <section className="widget-grid">
          <DynamicWidget load={() => import('@mfe/react')}>
            <WidgetCard>
              <metrics-gauge />
            </WidgetCard>
          </DynamicWidget>

          <DynamicWidget load={() => import('@mfe/vue')}>
            <WidgetCard>
              <metrics-chart />
            </WidgetCard>
          </DynamicWidget>
          
          <DynamicWidget load={() => import('@mfe/react')}>
            <WidgetCard>
              <react-widget />
            </WidgetCard>
          </DynamicWidget>

          <DynamicWidget load={() => import('@mfe/vue')}>
            <WidgetCard>
              <vue-widget />
            </WidgetCard>
          </DynamicWidget>

          <DynamicWidget load={() => import('@mfe/lit')}>
            <WidgetCard>
              <lit-widget />
            </WidgetCard>
          </DynamicWidget>

          <DynamicWidget load={() => import('@mfe/angular')}>
            <WidgetCard>
              <angular-widget />
            </WidgetCard>
          </DynamicWidget>
        </section>
        </main>
      </div>

      <div className={`monitor-modal ${monitorOpen ? 'open' : ''}`} role="dialog" aria-modal="true" onClick={() => setMonitorOpen(false)}>
        <div className="monitor-modal-content" onClick={(e) => e.stopPropagation()}>
          <DynamicWidget load={() => import('@mfe/vanilla')}>
            <div className="system-center-panel" style={{ height: '100%' }}>
              <system-center />
            </div>
          </DynamicWidget>
        </div>
      </div>

      <footer className="read-the-docs">
        Widgets are loaded only when needed. React is shared between Host and Widget!
      </footer>
    </div>
  )
}

export default App
