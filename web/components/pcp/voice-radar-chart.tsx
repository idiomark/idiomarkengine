'use client'

import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'

interface VoiceMetric {
  name: string
  value: number
  label: string
}

interface VoiceRadarChartProps {
  metrics: VoiceMetric[]
  size?: number
  className?: string
}

export function VoiceRadarChart({ metrics, size = 300, className }: VoiceRadarChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const center = size / 2
  const radius = (size / 2) * 0.8

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Clear canvas
    ctx.clearRect(0, 0, size, size)

    // Draw background grid
    const levels = 5
    // Primary color: #C9A86C (approximate for HSL 38 45% 61%)
    ctx.strokeStyle = 'rgba(201, 168, 108, 0.1)' 
    ctx.lineWidth = 1

    for (let level = 1; level <= levels; level++) {
      const levelRadius = (radius / levels) * level
      ctx.beginPath()
      for (let i = 0; i < metrics.length; i++) {
        const angle = (Math.PI * 2 * i) / metrics.length - Math.PI / 2
        const x = center + levelRadius * Math.cos(angle)
        const y = center + levelRadius * Math.sin(angle)
        if (i === 0) {
          ctx.moveTo(x, y)
        } else {
          ctx.lineTo(x, y)
        }
      }
      ctx.closePath()
      ctx.stroke()
    }

    // Draw axis lines
    ctx.strokeStyle = 'rgba(201, 168, 108, 0.2)'
    for (let i = 0; i < metrics.length; i++) {
      const angle = (Math.PI * 2 * i) / metrics.length - Math.PI / 2
      const x = center + radius * Math.cos(angle)
      const y = center + radius * Math.sin(angle)
      ctx.beginPath()
      ctx.moveTo(center, center)
      ctx.lineTo(x, y)
      ctx.stroke()
    }

    // Draw data polygon
    ctx.beginPath()
    ctx.strokeStyle = 'rgba(201, 168, 108, 0.9)'
    ctx.lineWidth = 2
    ctx.fillStyle = 'rgba(201, 168, 108, 0.15)'

    for (let i = 0; i < metrics.length; i++) {
      const angle = (Math.PI * 2 * i) / metrics.length - Math.PI / 2
      const valueRadius = radius * metrics[i].value
      const x = center + valueRadius * Math.cos(angle)
      const y = center + valueRadius * Math.sin(angle)
      if (i === 0) {
        ctx.moveTo(x, y)
      } else {
        ctx.lineTo(x, y)
      }
    }
    ctx.closePath()
    ctx.fill()
    ctx.stroke()

    // Draw data points
    ctx.fillStyle = '#C9A86C'
    for (let i = 0; i < metrics.length; i++) {
      const angle = (Math.PI * 2 * i) / metrics.length - Math.PI / 2
      const valueRadius = radius * metrics[i].value
      const x = center + valueRadius * Math.cos(angle)
      const y = center + valueRadius * Math.sin(angle)
      ctx.beginPath()
      ctx.arc(x, y, 4, 0, Math.PI * 2)
      ctx.fill()
    }
  }, [metrics, size, center, radius])

  return (
    <div className={cn('relative inline-block', className)}>
      <canvas
        ref={canvasRef}
        width={size}
        height={size}
        className="max-w-full h-auto"
      />
      <div className="absolute inset-0 pointer-events-none">
        {metrics.map((metric, index) => {
          const angle = (Math.PI * 2 * index) / metrics.length - Math.PI / 2
          const labelRadius = radius + 25
          const x = center + labelRadius * Math.cos(angle)
          const y = center + labelRadius * Math.sin(angle)
          return (
            <div
              key={metric.name}
              className="absolute text-xs font-mono-display text-muted-foreground whitespace-nowrap uppercase tracking-wider"
              style={{
                left: `${x}px`,
                top: `${y}px`,
                transform: 'translate(-50%, -50%)'
              }}
            >
              {metric.label}
            </div>
          )
        })}
      </div>
    </div>
  )
}
