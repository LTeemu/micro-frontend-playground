import { useRef } from 'react'
import { useSharedCount } from '../hooks/useSharedCount'
import { eventBus } from '@mfe/shared'

function ReactWidget() {
    const [count] = useSharedCount()
    const containerRef = useRef<HTMLDivElement>(null)

    const handleIncrement = () => {
        eventBus.emit('MFE_COUNT_REQUEST', {
            framework: 'React',
            type: 'INCREMENT'
        });
    };

    const handleCountChange = (type: "INCREMENT" | "DECREMENT") => {
    eventBus.emit('MFE_COUNT_REQUEST', {
        framework: 'React',
        type
    });
};


    return (
        <div
            ref={containerRef}
            className={`react-widget-inner`}
            style={{
                padding: 'var(--card-padding)',
                textAlign: 'left',
                color: 'var(--text-primary)',
                position: 'relative',
                height: '100%',
                boxSizing: 'border-box',
                transition: 'all 0.5s ease'
            }}
        >
            <div style={{ position: 'relative', zIndex: 1 }}>
                <h3 style={{ color: '#61dafb', marginBottom: '1.5rem', fontSize: '1.25rem' }}>React Widget</h3>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>This is a React component inside a Web Component.</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <button
                        onClick={() => handleCountChange("DECREMENT")}
                        style={{ padding: '0.6rem 1rem', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600, color: '#61dafb', background: 'rgba(97, 218, 251, 0.08)' }}
                    >
                        -1
                    </button>

                    <div style={{ fontWeight: 600 }}>Count is {count}</div>

                    <button
                        onClick={() => handleCountChange("INCREMENT")}
                        style={{ padding: '0.6rem 1rem', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600, color: '#000', background: '#61dafb' }}
                    >
                        +1
                    </button>
                </div>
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
