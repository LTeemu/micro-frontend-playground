import { useSharedCount } from '../hooks/useSharedCount'

function ReactWidget() {
    const [count, increment] = useSharedCount()

    return (
        <div className="react-widget-inner" style={{ padding: 'var(--card-padding)', textAlign: 'left', color: 'var(--text-primary)', position: 'relative', height: '100%', boxSizing: 'border-box' }}>
            <div style={{ position: 'relative', zIndex: 1 }}>
                <h3 style={{ color: '#61dafb', marginBottom: '1.5rem', fontSize: '1.25rem' }}>React Widget</h3>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>This is a React component inside a Web Component.</p>
                <button
                    onClick={increment}
                    style={{
                        padding: '0.75rem 1.5rem',
                        background: '#61dafb',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: '600',
                        color: '#000',
                        transition: 'var(--transition-smooth)'
                    }}
                >
                    Count is {count}
                </button>
            </div>
            <div className="framework-watermark">
                <svg viewBox="-11.5 -10.23174 23 20.46348" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="0" cy="0" r="2.05" fill="#61dafb" />
                    <g stroke="#61dafb" strokeWidth="1" fill="none">
                        <ellipse rx="11" ry="4.2" />
                        <ellipse rx="11" ry="4.2" transform="rotate(60)" />
                        <ellipse rx="11" ry="4.2" transform="rotate(120)" />
                    </g>
                </svg>
            </div>
            <style>{`
                .react-widget-inner {
                    --wm-svg-size: 80%;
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
            `}</style>
        </div>
    )
}

export default ReactWidget
