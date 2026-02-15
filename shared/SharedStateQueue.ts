import type { EventBus } from './bus';

type Subscriber<T> = (state: T) => void;

export type QueueRequest = {
    id?: string;
    type: 'INCREMENT' | 'DECREMENT' | 'SET';
    payload?: any;
    framework?: string;
};

interface QueueItem<T> {
    request: QueueRequest;
    run: (state: T) => T | Promise<T>;
    resolve: (s: T) => void;
    reject: (e: any) => void;
    enqueuedAt: number;
    startedAt?: number;
    completedAt?: number;
    status: 'enqueued' | 'processing' | 'completed' | 'failed';
    error?: Error;
    duration?: number;
}

export interface QueueState {
    pending: QueueRequest[];
    processing: QueueRequest | null;
    completed: Array<QueueRequest & { duration: number }>;
    failed: Array<QueueRequest & { duration: number; error: string }>;
    depth: number;
    status: 'idle' | 'processing';
}

/**
 * Robust generic state queue with proper async locking, bounded history,
 * and granular event lifecycle tracking (enqueued→processing→completed/failed)
 */
export class SharedStateQueue<T> {
    private state: T; 
    private queueName?: string;
    private subscribers: Set<Subscriber<T>> = new Set();
    private queue: QueueItem<T>[] = [];
    private processing = false;
    private currentItem: QueueItem<T> | null = null;
    private history: QueueItem<T>[] = []; // circular buffer, max 100 items
    private readonly maxHistory = 100;
    private eventEmitter: EventBus | null = null; // optional dependency
    private readonly timeout = 30000; // 30 second timeout per action
    private processingLock = false; // prevents concurrent processQueue calls

    constructor(initialState: T, eventEmitter?: EventBus) {
        this.state = initialState;
        this.eventEmitter = eventEmitter ?? null;
    }

    /** Optional: assign a name to this queue to distinguish emitted events */
    setQueueName(name: string) {
        this.queueName = name;
    }

    getQueueName() {
        return this.queueName ?? 'default';
    }

    /**
     * Set the event emitter after construction (for circular dependency issues)
     */
    setEventEmitter(emitter: EventBus): void {
        this.eventEmitter = emitter;
    }

    getState(): T {
        return this.state;
    }

    setState(newState: T): void {
        this.state = newState;
        this.notify();
    }

    subscribe(fn: Subscriber<T>): () => void {
        this.subscribers.add(fn);
        // Immediately call subscriber with current state for convenience
        try {
            fn(this.state);
        } catch (e) {
            // swallow subscriber errors to prevent cascade failures
            if (this.eventEmitter) {
                try {
                    this.eventEmitter.emit('SYSTEM_ERROR', { message: `Subscriber error: ${String(e)}` });
                } catch {
                    // ignore
                }
            }
        }
        return () => this.subscribers.delete(fn);
    }

    private notify(): void {
        this.subscribers.forEach((s) => {
            try {
                s(this.state);
            } catch (e) {
                // swallow errors to prevent domino failures
                if (this.eventEmitter) {
                    try {
                        this.eventEmitter.emit('SYSTEM_ERROR', { message: `Notify error: ${String(e)}` });
                    } catch {
                        // ignore
                    }
                }
            }
        });
    }

    /**
     * Enqueue a generic action with optional metadata
     */
    enqueue(action: (state: T) => T | Promise<T>, meta?: QueueRequest): Promise<T> {
        return new Promise((resolve, reject) => {
            // Generate request ID if not provided
            const request: QueueRequest = {
                id: meta?.id ?? this._generateId(),
                type: meta?.type ?? 'SET',
                framework: meta?.framework ?? 'system',
                payload: meta?.payload,
            };

            // Check for duplicate IDs (indicates potential race condition)
            if (this.queue.some(item => item.request.id === request.id) ||
                this.currentItem?.request.id === request.id ||
                this.history.some(item => item.request.id === request.id)) {
                const msg = `Duplicate request ID detected: ${request.id}`;
                if (this.eventEmitter) {
                    try {
                        this.eventEmitter.emit('SYSTEM_LOG', { 
                            framework: 'queue', 
                            message: `WARNING: ${msg}` 
                        });
                    } catch {
                        // ignore
                    }
                }
            }

            // Create queue item with lifecycle tracking
            const item: QueueItem<T> = {
                request,
                run: action,
                resolve,
                reject,
                enqueuedAt: Date.now(),
                status: 'enqueued',
            };

            this.queue.push(item);

            // Emit QUEUED event
            if (this.eventEmitter) {
                try {
                    this.eventEmitter.emit('MFE_QUEUED', { 
                        queueName: this.getQueueName(),
                        request,
                        timestamp: item.enqueuedAt,
                        position: this.queue.length - 1,
                    });
                    this.eventEmitter.emit('SYSTEM_LOG', {
                        queueName: this.getQueueName(),
                        framework: request.framework,
                        message: `QUEUED: ${request.type}${request.id ? ` [${request.id}]` : ''}`,
                    });
                } catch {
                    // ignore
                }
            }

            // Schedule processing (prevent concurrent processQueue calls)
            if (!this.processingLock) {
                setTimeout(() => {
                    void this._processQueue().catch(e => {
                        if (this.eventEmitter) {
                            try {
                                this.eventEmitter.emit('SYSTEM_ERROR', {
                                    message: `Queue processing error: ${String(e)}`,
                                });
                            } catch {
                                // ignore
                            }
                        }
                    });
                }, 0);
            }
        });
    }

    /**
     * High-level dispatch for domain requests (INCREMENT/DECREMENT/SET)
     */
    async dispatch(request: QueueRequest): Promise<T> {
        const req: QueueRequest = {
            type: request.type,
            id: request.id ?? this._generateId(),
            framework: request.framework ?? 'system',
            payload: request.payload,
        };

        return this.enqueue(async (s) => {
            const current = s as unknown as number;
            switch (req.type) {
                case 'INCREMENT':
                    return (current + 1) as unknown as T;
                case 'DECREMENT':
                    return (current - 1) as unknown as T;
                case 'SET':
                    return (req.payload as unknown as T) ?? s;
                default:
                    return s;
            }
        }, req);
    }

    /**
     * Async lock pattern: prevents concurrent queue processing
     */
    private async _processQueue(): Promise<void> {
        if (this.processing || this.processingLock) return;

        this.processingLock = true;

        try {
            while (this.queue.length > 0) {
                this.processing = true;

                // Announce processing status
                if (this.eventEmitter) {
                    try {
                        this.eventEmitter.emit('MFE_QUEUE_STATUS', { queueName: this.getQueueName(), status: 'processing' });
                    } catch {
                        // ignore
                    }
                }

                const item = this.queue.shift()!;

                // Update item status and announce processing start
                item.status = 'processing';
                item.startedAt = Date.now();
                this.currentItem = item;

                if (this.eventEmitter) {
                    try {
                        this.eventEmitter.emit('MFE_PROCESSING', {
                            queueName: this.getQueueName(),
                            request: item.request,
                            startedAt: item.startedAt,
                        });
                        this.eventEmitter.emit('SYSTEM_LOG', {
                            queueName: this.getQueueName(),
                            framework: item.request.framework,
                            message: `PROCESSING: ${item.request.type}${item.request.id ? ` [${item.request.id}]` : ''}`,
                        });
                    } catch {
                        // ignore
                    }
                }

                try {
                    // Execute action with timeout
                    const newState = await this._executeWithTimeout(
                        item.run(this.state),
                        this.timeout
                    );

                    // Update state and notify subscribers
                    this.state = newState;
                    this.notify();

                    // Mark as completed
                    item.status = 'completed';
                    item.completedAt = Date.now();
                    item.duration = item.completedAt - item.enqueuedAt;

                    // Resolve promise
                    item.resolve(this.state);

                    // Add to bounded history
                    this._addToHistory(item);

                    // Emit COMPLETED event
                    if (this.eventEmitter) {
                        try {
                            this.eventEmitter.emit('MFE_COMPLETED', {
                                queueName: this.getQueueName(),
                                request: item.request,
                                result: this.state,
                                duration: item.duration,
                                completedAt: item.completedAt,
                            });
                            this.eventEmitter.emit('SYSTEM_LOG', {
                                queueName: this.getQueueName(),
                                framework: item.request.framework,
                                message: `COMPLETED: ${item.request.type} -> ${String(this.state)} (+${item.duration}ms)`,
                            });
                        } catch {
                            // ignore
                        }
                    }
                } catch (err) {
                    // Mark as failed
                    item.status = 'failed';
                    item.completedAt = Date.now();
                    item.duration = item.completedAt - item.enqueuedAt;
                    item.error = err instanceof Error ? err : new Error(String(err));

                    // Reject promise
                    item.reject(item.error);

                    // Add to bounded history
                    this._addToHistory(item);

                    // Emit FAILED event
                    if (this.eventEmitter) {
                        try {
                            this.eventEmitter.emit('MFE_FAILED', {
                                queueName: this.getQueueName(),
                                request: item.request,
                                error: item.error.message,
                                duration: item.duration,
                                completedAt: item.completedAt,
                            });
                            this.eventEmitter.emit('SYSTEM_LOG', {
                                queueName: this.getQueueName(),
                                framework: item.request.framework,
                                message: `FAILED: ${item.request.type} - ${item.error.message} (+${item.duration}ms)`,
                            });
                        } catch {
                            // ignore
                        }
                    }
                }

                this.currentItem = null;
            }

            this.processing = false;

            // Announce idle state
            if (this.eventEmitter) {
                try {
                    this.eventEmitter.emit('MFE_QUEUE_STATUS', { status: 'idle' });
                } catch {
                    // ignore
                }
            }
        } finally {
            this.processingLock = false;
        }
    }

    /**
     * Execute action with timeout
     */
    private async _executeWithTimeout<R>(
        promise: R | Promise<R>,
        timeoutMs: number
    ): Promise<R> {
        return Promise.race([
            Promise.resolve(promise),
            new Promise<R>((_, reject) =>
                setTimeout(() => reject(new Error(`Action timeout after ${timeoutMs}ms`)), timeoutMs)
            ),
        ]);
    }

    /**
     * Add to bounded circular history (max 100 items)
     */
    private _addToHistory(item: QueueItem<T>): void {
        this.history.unshift(item);
        if (this.history.length > this.maxHistory) {
            this.history.pop();
        }
    }

    /**
     * Generate a unique request ID
     */
    private _generateId(): string {
        return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    }

    /**
     * Get current queue state for UI display
     */
    getQueueState(): QueueState {
        const completed = this.history
            .filter(item => item.status === 'completed')
            .map(item => ({
                ...item.request,
                duration: item.duration ?? 0,
            }));

        const failed = this.history
            .filter(item => item.status === 'failed')
            .map(item => ({
                ...item.request,
                duration: item.duration ?? 0,
                error: item.error?.message ?? 'Unknown error',
            }));

        return {
            pending: this.queue.map(item => item.request),
            processing: this.currentItem?.request ?? null,
            completed,
            failed,
            depth: this.queue.length,
            status: this.processing ? 'processing' : 'idle',
        };
    }

    /**
     * Expose status for UI (backward compatibility)
     */
    getStatus(): 'idle' | 'processing' {
        return this.processing ? 'processing' : 'idle';
    }

    /**
     * Get pending items (backward compatibility)
     */
    getPending(): QueueRequest[] {
        return this.queue.map(item => item.request);
    }

    /**
     * Get history items (backward compatibility)
     */
    getHistory(limit = 20) {
        return this.history
            .slice(0, limit)
            .map(item => ({
                request: item.request,
                result: this.state,
                timestamp: item.completedAt ?? item.enqueuedAt,
            }));
    }

    /**
     * Convenience for numeric counters
     */
    async increment(by = 1 as unknown as T): Promise<T> {
        return this.enqueue((s) => {
            // eslint-disable-next-line @typescript-eslint/ban-ts-comment
            // @ts-ignore
            return ((s as unknown as number) + (by as unknown as number)) as unknown as T;
        }, { type: 'INCREMENT' });
    }
}

// Create singleton instance
export const sharedStateQueue = new SharedStateQueue<number>(0);
