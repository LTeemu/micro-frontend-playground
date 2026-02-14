import { useEffect, useState } from 'react'
import './App.css'

interface WidgetCardProps {
  title: string;
  children: React.ReactNode;
  className?: string;
}

/**
 * PURE UI: The "Shell" that is always visible.
 */
function WidgetCard({ title, children, className = "" }: WidgetCardProps) {
  return (
    <div className={`widget-container glass-panel ${className}`}>
      <h3>{title}</h3>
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
  if (!loaded) return <div className="loader">Loading component...</div>;

  return <>{children}</>;
}

import { useSharedCount } from './hooks/useSharedCount'

function App() {
  const [count, increment] = useSharedCount()
  const [theme, setTheme] = useState<'light' | 'dark' | 'aurora'>('light')

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>Micro-Frontend</h1>
        <p className="subtitle">Cross-Framework Orchestration with Shared State</p>
      </header>

      <main className="dashboard-content">
        <WidgetCard title="Shared Application State" className="main-controls">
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
        </WidgetCard>

        <section className="widget-grid">
          <WidgetCard title="React Component">
            <DynamicWidget load={() => import('@mfe/react')}>
              <react-widget />
            </DynamicWidget>
          </WidgetCard>

          <WidgetCard title="Vue Component">
            <DynamicWidget load={() => import('@mfe/vue')}>
              <vue-widget />
            </DynamicWidget>
          </WidgetCard>

          <WidgetCard title="Lit Component">
            <DynamicWidget load={() => import('@mfe/lit')}>
              <lit-widget />
            </DynamicWidget>
          </WidgetCard>

          <WidgetCard title="Angular Component">
            <DynamicWidget load={() => import('@mfe/angular')}>
              <angular-widget />
            </DynamicWidget>
          </WidgetCard>
        </section>
      </main>

      <footer className="read-the-docs">
        Widgets are loaded only when needed. React is shared between Host and Widget!
      </footer>
    </div>
  )
}

export default App
