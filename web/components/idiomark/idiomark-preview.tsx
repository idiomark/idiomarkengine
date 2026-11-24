'use client'

import { useState } from 'react'
import { ChevronDown, ChevronRight, FileJson } from 'lucide-react'
import { cn } from '@/lib/utils'

interface IdiomarkPreviewProps {
  data: any
  className?: string
}

interface TreeNode {
  key: string
  value: any
  type: 'object' | 'array' | 'string' | 'number' | 'boolean' | 'null'
  children?: TreeNode[]
}

function getType(value: any): TreeNode['type'] {
  if (value === null) return 'null'
  if (Array.isArray(value)) return 'array'
  const type = typeof value
  if (type === 'object' || type === 'string' || type === 'number' || type === 'boolean') {
    return type as TreeNode['type']
  }
  return 'string' // fallback for other types (bigint, symbol, function, undefined)
}

function buildTree(data: any, parentKey = ''): TreeNode[] {
  if (data === null || data === undefined) return []

  if (Array.isArray(data)) {
    return data.map((item, index) => ({
      key: `[${index}]`,
      value: item,
      type: getType(item),
      children: Array.isArray(item) || (typeof item === 'object' && item !== null)
        ? buildTree(item, `${parentKey}[${index}]`)
        : undefined
    }))
  }

  if (typeof data === 'object') {
    return Object.entries(data).map(([key, value]) => ({
      key,
      value,
      type: getType(value),
      children: Array.isArray(value) || (typeof value === 'object' && value !== null)
        ? buildTree(value, `${parentKey}.${key}`)
        : undefined
    }))
  }

  return [{
    key: parentKey,
    value: data,
    type: getType(data)
  }]
}

function TreeNodeComponent({ node, level = 0 }: { node: TreeNode, level?: number }) {
  const [isExpanded, setIsExpanded] = useState(level < 2)
  const hasChildren = node.children && node.children.length > 0
  const isComplex = node.type === 'object' || node.type === 'array'

  const getValueDisplay = () => {
    if (node.type === 'string') return `"${node.value}"`
    if (node.type === 'number') return node.value
    if (node.type === 'boolean') return node.value ? 'true' : 'false'
    if (node.type === 'null') return 'null'
    if (node.type === 'array') return `[${node.children?.length || 0} items]`
    if (node.type === 'object') return `{${node.children?.length || 0} keys}`
    return String(node.value)
  }

  const getTypeColor = () => {
    switch (node.type) {
      case 'string': return 'text-green-400'
      case 'number': return 'text-cyan-400'
      case 'boolean': return 'text-yellow-400'
      case 'null': return 'text-red-400'
      default: return 'text-slate-400'
    }
  }

  return (
    <div>
      <div
        className={cn(
          'flex items-center gap-1 py-0.5 hover:bg-slate-800/50 rounded px-1 cursor-pointer',
          level > 0 && 'ml-4'
        )}
        onClick={() => isComplex && setIsExpanded(!isExpanded)}
      >
        {isComplex && (
          <span className="text-slate-500">
            {isExpanded ? (
              <ChevronDown className="w-3 h-3" />
            ) : (
              <ChevronRight className="w-3 h-3" />
            )}
          </span>
        )}
        <span className="text-purple-400 text-sm">{node.key}:</span>
        <span className={cn('text-sm', getTypeColor())}>
          {isComplex && isExpanded ? '' : getValueDisplay()}
        </span>
      </div>
      {isComplex && isExpanded && node.children && (
        <div>
          {node.children.map((child, index) => (
            <TreeNodeComponent key={`${child.key}-${index}`} node={child} level={level + 1} />
          ))}
        </div>
      )}
    </div>
  )
}

export function IdiomarkPreview({ data, className }: IdiomarkPreviewProps) {
  const tree = buildTree(data)

  return (
    <div className={cn('bg-slate-950 rounded-lg p-4 font-mono text-sm overflow-x-auto border border-slate-800', className)}>
      <div className="flex items-center gap-2 mb-3 pb-2 border-b border-slate-800">
        <FileJson className="w-4 h-4 text-cyan-400" />
        <span className="text-slate-400 text-xs">Idiomark File Structure</span>
      </div>
      <div className="max-h-96 overflow-y-auto">
        {tree.map((node, index) => (
          <TreeNodeComponent key={`${node.key}-${index}`} node={node} />
        ))}
      </div>
    </div>
  )
}
