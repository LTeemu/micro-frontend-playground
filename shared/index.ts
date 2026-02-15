import { SharedStateQueue, sharedStateQueue as localSharedStateQueue } from './SharedStateQueue.js';
import { eventBus as localEventBus } from './bus.js';

// Metrics state shape
export interface MetricsState {
    value: number;
    history: Array<{ timestamp: number; value: number }>;
    alerts: Array<{ id: string; timestamp: number; message: string; severity: 'warning' | 'critical' }>;
}

// Ensure a single runtime instance across microfrontends by plumbing to globalThis
const g = (globalThis as any);
if (!g.__MFE_SHARED__) g.__MFE_SHARED__ = {};
g.__MFE_SHARED__.sharedStateQueue = g.__MFE_SHARED__.sharedStateQueue ?? localSharedStateQueue;
g.__MFE_SHARED__.eventBus = g.__MFE_SHARED__.eventBus ?? localEventBus;

// Create metrics queue instance if not already created
if (!g.__MFE_SHARED__.metricsStateQueue) {
    const initialMetricsState: MetricsState = {
        value: 50,
        history: [],
        alerts: []
    };
    g.__MFE_SHARED__.metricsStateQueue = new SharedStateQueue<MetricsState>(initialMetricsState);
}

export const sharedCountQueue = g.__MFE_SHARED__.sharedStateQueue as typeof localSharedStateQueue;
export const sharedMetricsQueue = g.__MFE_SHARED__.metricsStateQueue as SharedStateQueue<MetricsState>;
export const eventBus = g.__MFE_SHARED__.eventBus as typeof localEventBus;
export { SharedStateQueue };

// Backward compatibility
export const sharedStateQueue = sharedCountQueue;

/**
 * Wire up the event bus to both queues
 */
if (!g.__MFE_SHARED__._initialized) {
    g.__MFE_SHARED__._initialized = true;
    
    // Set event emitters
    sharedCountQueue.setEventEmitter(eventBus);
    sharedCountQueue.setQueueName('count');

    sharedMetricsQueue.setEventEmitter(eventBus);
    sharedMetricsQueue.setQueueName('metrics');
    
    // Auto-subscribe to MFE_COUNT_REQUEST events to dispatch them
    eventBus.on('MFE_COUNT_REQUEST', (req) => {
        void sharedCountQueue.dispatch(req).catch(() => {});
    });
}

// Seed a large demo queue once per runtime (useful for SystemCenter demo)
export function seedDemoQueue() {
    if (g.__MFE_SHARED__._seededDemo) {
        try { g.__MFE_SHARED__.eventBus?.emit('SYSTEM_LOG', { framework: 'Demo', message: 'seedDemoQueue skipped (already seeded)' }); } catch (e) {}
        return;
    }
    g.__MFE_SHARED__._seededDemo = true;
    try {
        console.log('[Demo] Starting seedDemoQueue with 100 requests');
        
        // Generate 100 random demo operations queued immediately
        const operationTypes: Array<'INCREMENT' | 'DECREMENT'> = ['INCREMENT', 'INCREMENT', 'INCREMENT', 'DECREMENT'];
        for (let i = 0; i < 100; i++) {
            const operation = operationTypes[Math.floor(Math.random() * operationTypes.length)];
            console.log(`[Demo] Dispatching ${operation} (${i + 1}/100)`);
            void sharedCountQueue.dispatch({ framework: 'Demo', type: operation });
        }
        console.log('[Demo] Queued all 100 requests');
    } catch (e) {
        console.error('[Demo] seedDemoQueue error:', e);
    }
}

/**
 * Auto-generate metrics data continuously
 * Called once to start the interval timer
 */
export function startMetricsGenerator(intervalMs = 500) {
    if (g.__MFE_SHARED__._metricsGeneratorRunning) {
        return;
    }
    g.__MFE_SHARED__._metricsGeneratorRunning = true;

    const generateMetrics = () => {
        try {
            const currentMetrics = sharedMetricsQueue.getState();
            const newValue = Math.max(0, Math.min(100, 50 + Math.random() * 50 - 25)); // Random walk 0-100
            const now = Date.now();

            // Update history (keep last 100 points)
            const newHistory = [...currentMetrics.history, { timestamp: now, value: Math.round(newValue) }].slice(-100);

            // Check for alerts
            const newAlerts = [...currentMetrics.alerts];
            if (newValue > 80 && !currentMetrics.alerts.some(a => a.severity === 'critical')) {
                newAlerts.push({
                    id: `alert-${now}`,
                    timestamp: now,
                    message: 'High metric value detected',
                    severity: 'critical'
                });
            } else if (newValue < 20 && !currentMetrics.alerts.some(a => a.severity === 'warning')) {
                newAlerts.push({
                    id: `alert-${now}`,
                    timestamp: now,
                    message: 'Low metric value detected',
                    severity: 'warning'
                });
            }

            const updatedMetrics: MetricsState = {
                value: Math.round(newValue),
                history: newHistory,
                alerts: newAlerts.slice(-10) // Keep last 10 alerts
            };

            // Enqueue the update
            void sharedMetricsQueue.enqueue(
                () => updatedMetrics,
                {
                    type: 'SET',
                    framework: 'MetricsGenerator',
                    payload: updatedMetrics
                }
            );
        } catch (e) {
            console.error('[MetricsGenerator] Error:', e);
        }
    };

    // Start generating
    setInterval(generateMetrics, intervalMs);
}

// Note: do not auto-seed at module import time — let UI components (SystemCenter)
// call `seedDemoQueue()` when they are ready so queued events are observable.

/**
 * REUSABLE BROWSER STORAGE UTILITY
 */
export const browserStorage = {
    set: <T>(key: string, value: T): void => {
        try {
            const serializedValue = JSON.stringify(value);
            localStorage.setItem(key, serializedValue);
        } catch (error) {
            console.error(`Error saving to storage [${key}]:`, error);
        }
    },

    get: <T>(key: string, defaultValue: T): T => {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) as T : defaultValue;
        } catch (error) {
            console.error(`Error reading from storage [${key}]:`, error);
            return defaultValue;
        }
    },

    remove: (key: string): void => {
        localStorage.removeItem(key);
    },

    clear: (): void => {
        localStorage.clear();
    }
};
