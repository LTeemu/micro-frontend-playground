import { useState, useEffect } from 'react'
import { sharedStateQueue, eventBus } from '@mfe/shared'

export function useSharedCount() {
    const [count, setCount] = useState<number>(sharedStateQueue.getState())

    useEffect(() => {
        // Subscribe to queue/store changes
        const unsubscribe = sharedStateQueue.subscribe((newCount) => {
            setCount(newCount as unknown as number)
        })

        return unsubscribe
    }, [])

    // Emit event instead of directly calling dispatch (unified with other frameworks)
    const increment = () => {
        try {
            eventBus.emit('MFE_COUNT_REQUEST', {
                type: 'INCREMENT',
                framework: 'React',
            })
        } catch (e) {
            console.error('Failed to dispatch INCREMENT request:', e)
        }
    }

    return [count, increment] as const
}
