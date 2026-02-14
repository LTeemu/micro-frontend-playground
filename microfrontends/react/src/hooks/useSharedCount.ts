import { useState, useEffect } from 'react'
import { sharedStore } from '@mfe/shared'

export function useSharedCount() {
    const [count, setCount] = useState(sharedStore.getCount())

    useEffect(() => {
        // Subscribe to store changes
        const unsubscribe = sharedStore.subscribe((newCount) => {
            setCount(newCount)
        })

        return unsubscribe
    }, [])

    return [count, sharedStore.increment] as const
}
