type EventCallback = (data?: any) => void;

export class EventBus {
    private listeners: Map<string, Set<EventCallback>>;

    constructor() {
        this.listeners = new Map();
    }

    on(event: string, callback: EventCallback) {
        if (!this.listeners.has(event)) {
            this.listeners.set(event, new Set());
        }
        this.listeners.get(event)?.add(callback);

        // Return unsubscribe function
        return () => {
            this.listeners.get(event)?.delete(callback);
        };
    }

    emit(event: string, data?: any) {
        if (this.listeners.has(event)) {
            this.listeners.get(event)?.forEach(callback => callback(data));
        }
    }
}

export const eventBus = new EventBus();
