import { useEffect, useRef } from 'react'
import { sharedMetricsQueue, type MetricsState } from '@mfe/shared'

export function MetricsGauge() {
    const canvasRef = useRef<HTMLCanvasElement | null>(null)
    const bufferRef = useRef<number[]>([])
    const rafRef = useRef<number | null>(null)

    // initialize buffer with current state or zeros
    useEffect(() => {
        const state = sharedMetricsQueue.getState() as MetricsState
        const initial = (state?.history || []).slice(-10).map(h => h.value)
        const padded = Array.from({ length: Math.max(0, 10 - initial.length) }, () => initial.length ? initial[0] : 50)
        bufferRef.current = [...padded, ...initial].slice(-10)

        const unsub = sharedMetricsQueue.subscribe((s: MetricsState) => {
            const v = typeof s.value === 'number' ? s.value : 50
            const buf = bufferRef.current
            buf.push(v)
            if (buf.length > 10) buf.shift()
        })

        return () => unsub()
    }, [])

    // drawing loop
    useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas) return
        const ctx = canvas.getContext('2d')!

        const draw = () => {
            const w = canvas.width
            const h = canvas.height
            ctx.clearRect(0, 0, w, h)
            // background
            ctx.fillStyle = 'rgba(255,255,255,0.03)'
            ctx.fillRect(0, 0, w, h)

            const buf = bufferRef.current
            // draw grid
            ctx.strokeStyle = 'rgba(255,255,255,0.06)'
            ctx.lineWidth = 1
            for (let i = 0; i <= 4; i++) {
                const y = (i / 4) * h
                ctx.beginPath()
                ctx.moveTo(0, y)
                ctx.lineTo(w, y)
                ctx.stroke()
            }

            if (buf.length === 0) return

            // compute points — left to right, older left, newest right
            const points = buf.map((v, i) => {
                const x = (i / (10 - 1)) * w
                const y = h - (v / 100) * h
                return { x, y, v }
            })

            // fill area
            ctx.beginPath()
            ctx.moveTo(points[0].x, h)
            points.forEach(p => ctx.lineTo(p.x, p.y))
            ctx.lineTo(points[points.length - 1].x, h)
            ctx.closePath()
            ctx.fillStyle = 'rgba(81,207,102,0.12)'
            ctx.fill()

            // stroke line
            ctx.beginPath()
            ctx.moveTo(points[0].x, points[0].y)
            ctx.strokeStyle = '#51cf66'
            ctx.lineWidth = 2
            points.forEach(p => ctx.lineTo(p.x, p.y))
            ctx.stroke()

            // draw latest value
            const latest = points[points.length - 1]
            ctx.fillStyle = '#ffffff'
            ctx.font = '14px sans-serif'
            ctx.fillText(String(Math.round(latest.v)), Math.max(6, latest.x - 12), Math.max(14, latest.y - 8))

            rafRef.current = requestAnimationFrame(draw)
        }

        rafRef.current = requestAnimationFrame(draw)
        return () => {
            if (rafRef.current != null) cancelAnimationFrame(rafRef.current)
        }
    }, [])

    return (
        <div style={{ padding: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <div style={{ fontWeight: 600 }}>Metrics (last 10)</div>
                <div style={{ fontSize: 12, opacity: 0.7 }}>Live</div>
            </div>
            <canvas ref={canvasRef} width={300} height={120} style={{ width: '100%', height: 120, borderRadius: 6, background: 'transparent' }} />
        </div>
    )
}
