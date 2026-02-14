// Simple framework-agnostic reactive store
type Listener = (count: number) => void;

let count = 0;
const listeners = new Set<Listener>();

export const sharedStore = {
    getCount: () => count,

    increment: () => {
        count++;
        sharedStore.notify();
    },

    setCount: (newCount: number) => {
        count = newCount;
        sharedStore.notify();
    },

    subscribe: (listener: Listener) => {
        listeners.add(listener);
        // Return unsubscribe function
        return () => {
            listeners.delete(listener);
        };
    },

    notify: () => {
        listeners.forEach((listener) => listener(count));
    }
};
