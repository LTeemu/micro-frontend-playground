import { useState, useEffect } from 'react'
import { sharedStateQueue } from '@mfe/shared'

export function useSharedCount() {
    const [count, setCount] = useState<number>(sharedStateQueue.getState())

    useEffect(() => {
        // Subscribe to queue/store changes
        const unsubscribe = sharedStateQueue.subscribe((newCount) => {
            setCount(newCount as unknown as number)
        })

        return unsubscribe
    }, [])

    const increment = () => { void sharedStateQueue.dispatch({ type: 'INCREMENT' }) }

    return [count, increment] as const
}
