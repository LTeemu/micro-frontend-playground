import { useState, useEffect } from 'react'
import { sharedMetricsQueue, type MetricsState } from '@mfe/shared'

export function useSharedMetrics() {
    const [metrics, setMetrics] = useState<MetricsState>(sharedMetricsQueue.getState())

    useEffect(() => {
        // Subscribe to metrics changes
        const unsubscribe = sharedMetricsQueue.subscribe((newMetrics) => {
            setMetrics(newMetrics)
        })

        return unsubscribe
    }, [])

    return metrics
}
