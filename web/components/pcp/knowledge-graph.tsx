'use client'

import { useState, useRef, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { MessageSquare, GitFork, Building2, User } from 'lucide-react'

interface KnowledgeData {
  frequent_terms: string[]
  mentions: {
    people?: string[]
    projects?: string[]
    organizations?: string[]
  }
  topics: {
    primary: string[]
    secondary?: string[]
  }
}

interface KnowledgeGraphProps {
  data: KnowledgeData
  className?: string
}

interface Node {
  id: string
  label: string
  type: 'term' | 'person' | 'project' | 'organization' | 'topic-primary' | 'topic-secondary'
  x: number
  y: number
}

interface Link {
  source: string
  target: string
}

export function KnowledgeGraph({ data, className }: KnowledgeGraphProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [hoveredNode, setHoveredNode] = useState<Node | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  // Generate nodes and links
  const generateGraph = (): { nodes: Node[], links: Link[] } => {
    const nodes: Node[] = []
    const links: Link[] = []
    const centerX = 300
    const centerY = 200
    const radius = 150

    // Add frequent terms in a circle
    data.frequent_terms.forEach((term, i) => {
      const angle = (Math.PI * 2 * i) / data.frequent_terms.length
      nodes.push({
        id: `term-${i}`,
        label: term,
        type: 'term',
        x: centerX + radius * 0.5 * Math.cos(angle),
        y: centerY + radius * 0.5 * Math.sin(angle)
      })
    })

    // Add people
    data.mentions.people?.forEach((person, i) => {
      const angle = (Math.PI * 2 * i) / (data.mentions.people?.length || 1)
      nodes.push({
        id: `person-${i}`,
        label: person,
        type: 'person',
        x: centerX + radius * 0.8 * Math.cos(angle - Math.PI / 4),
        y: centerY + radius * 0.8 * Math.sin(angle - Math.PI / 4)
      })
    })

    // Add projects
    data.mentions.projects?.forEach((project, i) => {
      const angle = (Math.PI * 2 * i) / (data.mentions.projects?.length || 1)
      nodes.push({
        id: `project-${i}`,
        label: project,
        type: 'project',
        x: centerX + radius * 0.8 * Math.cos(angle + Math.PI / 4),
        y: centerY + radius * 0.8 * Math.sin(angle + Math.PI / 4)
      })
    })

    // Add organizations
    data.mentions.organizations?.forEach((org, i) => {
      const angle = (Math.PI * 2 * i) / (data.mentions.organizations?.length || 1)
      nodes.push({
        id: `org-${i}`,
        label: org,
        type: 'organization',
        x: centerX + radius * Math.cos(angle),
        y: centerY + radius * Math.sin(angle)
      })
    })

    // Add primary topics
    data.topics.primary.forEach((topic, i) => {
      nodes.push({
        id: `topic-primary-${i}`,
        label: topic,
        type: 'topic-primary',
        x: centerX + (Math.random() - 0.5) * 100,
        y: centerY + (Math.random() - 0.5) * 100
      })
    })

    // Add secondary topics
    data.topics.secondary?.forEach((topic, i) => {
      nodes.push({
        id: `topic-secondary-${i}`,
        label: topic,
        type: 'topic-secondary',
        x: centerX + (Math.random() - 0.5) * 80,
        y: centerY + (Math.random() - 0.5) * 80
      })
    })

    // Create some random connections
    for (let i = 0; i < nodes.length - 1; i++) {
      if (Math.random() > 0.7) {
        links.push({ source: nodes[i].id, target: nodes[i + 1].id })
      }
    }

    return { nodes, links }
  }

  const { nodes, links } = generateGraph()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // Draw links
    links.forEach(link => {
      const source = nodes.find(n => n.id === link.source)
      const target = nodes.find(n => n.id === link.target)
      if (source && target) {
        ctx.beginPath()
        ctx.strokeStyle = 'rgba(100, 116, 139, 0.2)'
        ctx.lineWidth = 1
        ctx.moveTo(source.x, source.y)
        ctx.lineTo(target.x, target.y)
        ctx.stroke()
      }
    })

    // Draw nodes
    nodes.forEach(node => {
      const isHovered = hoveredNode?.id === node.id
      ctx.beginPath()

      let color = 'rgba(148, 163, 184, 0.8)'
      let size = isHovered ? 8 : 5

      switch (node.type) {
        case 'term':
          color = 'rgba(34, 211, 238, 0.8)'
          break
        case 'person':
          color = 'rgba(250, 204, 21, 0.8)'
          break
        case 'project':
          color = 'rgba(168, 85, 247, 0.8)'
          break
        case 'organization':
          color = 'rgba(239, 68, 68, 0.8)'
          break
        case 'topic-primary':
          color = 'rgba(34, 197, 94, 0.9)'
          size = isHovered ? 10 : 6
          break
        case 'topic-secondary':
          color = 'rgba(34, 197, 94, 0.5)'
          size = 4
          break
      }

      ctx.arc(node.x, node.y, size, 0, Math.PI * 2)
      ctx.fillStyle = color
      ctx.fill()
    })
  }, [nodes, links, hoveredNode])

  const getNodeIcon = (type: Node['type']) => {
    switch (type) {
      case 'person':
        return User
      case 'project':
        return GitFork
      case 'organization':
        return Building2
      default:
        return MessageSquare
    }
  }

  return (
    <div ref={containerRef} className={cn('relative', className)}>
      <canvas
        ref={canvasRef}
        width={600}
        height={400}
        className="w-full h-auto rounded-lg bg-slate-900/30"
        onMouseMove={(e) => {
          const rect = canvasRef.current?.getBoundingClientRect()
          if (!rect) return
          const x = e.clientX - rect.left
          const y = e.clientY - rect.top

          const hovered = nodes.find(node => {
            const dx = node.x - x
            const dy = node.y - y
            return Math.sqrt(dx * dx + dy * dy) < 15
          })

          setHoveredNode(hovered || null)
        }}
        onMouseLeave={() => setHoveredNode(null)}
      />

      {/* Tooltip */}
      {hoveredNode && (
        <div
          className="absolute z-10 px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg shadow-lg pointer-events-none"
          style={{
            left: `${hoveredNode.x + 15}px`,
            top: `${hoveredNode.y - 10}px`
          }}
        >
          <div className="flex items-center gap-2">
            {(() => {
              const Icon = getNodeIcon(hoveredNode.type)
              return <Icon className="w-3 h-3 text-cyan-400" />
            })()}
            <span className="text-sm text-white font-medium">{hoveredNode.label}</span>
          </div>
          <span className="text-xs text-slate-500 capitalize">{hoveredNode.type.replace('-', ' ')}</span>
        </div>
      )}

      {/* Legend */}
      <div className="flex flex-wrap gap-3 mt-4 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-cyan-400" />
          <span className="text-slate-400">Terms</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-yellow-400" />
          <span className="text-slate-400">People</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-purple-500" />
          <span className="text-slate-400">Projects</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500" />
          <span className="text-slate-400">Organizations</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-green-500" />
          <span className="text-slate-400">Topics</span>
        </div>
      </div>
    </div>
  )
}
