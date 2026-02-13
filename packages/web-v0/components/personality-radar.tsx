'use client'

import { useEffect, useRef } from 'react'

export function PersonalityRadar({ personality }: { personality: any }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Clear canvas
    ctx.clearRect(0, 0, 300, 300)

    // Draw radar chart
    const centerX = 150
    const centerY = 150
    const radius = 100

    const traits = [
      { label: 'Formality', value: (personality.voice?.formality || 0.5) * 100 },
      { label: 'Humor', value: (personality.voice?.humor || 0.5) * 100 },
      { label: 'Sarcasm', value: (personality.voice?.sarcasm || 0.5) * 100 },
      { label: 'Enthusiasm', value: (personality.voice?.enthusiasm || 0.5) * 100 },
      { label: 'Directness', value: (personality.voice?.directness || 0.5) * 100 },
    ]

    const angleStep = (Math.PI * 2) / traits.length

    // Draw background web
    ctx.strokeStyle = 'hsl(var(--border) / 1)'
    ctx.lineWidth = 1
    for (let i = 0; i <= 4; i++) {
      ctx.beginPath()
      ctx.moveTo(centerX, centerY)
      ctx.lineTo(
        centerX + radius * Math.cos(i * angleStep - Math.PI / 2),
        centerY + radius * Math.sin(i * angleStep - Math.PI / 2)
      )
      ctx.stroke()
    }

    // Draw data polygon
    ctx.fillStyle = 'hsl(var(--primary) / 0.2)'
    ctx.beginPath()
    traits.forEach((trait, i) => {
      const angle = i * angleStep - Math.PI / 2
      const value = (trait.value / 100) * radius
      const x = centerX + value * Math.cos(angle)
      const y = centerY + value * Math.sin(angle)
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    })
    ctx.closePath()
    ctx.fill()
    ctx.strokeStyle = 'hsl(var(--primary))'
    ctx.stroke()

    // Draw labels
    ctx.fillStyle = 'hsl(var(--foreground))'
    ctx.font = '12px sans-serif'
    ctx.textAlign = 'center'
    traits.forEach((trait, i) => {
      const angle = i * angleStep - Math.PI / 2
      const labelRadius = radius + 20
      const x = centerX + labelRadius * Math.cos(angle)
      const y = centerY + labelRadius * Math.sin(angle)
      ctx.fillText(trait.label, x, y)
    })

  }, [personality])

  return <canvas ref={canvasRef} width={300} height={300} className="mx-auto" />
}
