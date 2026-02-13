'use client'

import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

export function MintForm() {
  const [source, setSource] = useState<'github' | 'twitter'>('github')
  const [query, setQuery] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const response = await fetch('/api/mint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source, query })
      })

      const data = await response.json()

      if (data.success) {
        localStorage.setItem('pcp-fun-result', JSON.stringify(data.data))
        window.location.href = `/result/${btoa(query)}`
      } else {
        alert(data.error?.message || 'Failed to generate profile')
      }
    } catch (error) {
      alert('Error: ' + error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-md mx-auto">
      <div className="flex gap-4">
        <Button
          type="button"
          variant={source === 'github' ? 'default' : 'outline'}
          onClick={() => setSource('github')}
        >
          GitHub
        </Button>
        <Button
          type="button"
          variant={source === 'twitter' ? 'default' : 'outline'}
          onClick={() => setSource('twitter')}
        >
          Twitter
        </Button>
      </div>

      <Input
        type="text"
        placeholder={source === 'github' ? 'github.com/username' : '@username'}
        value={query}
        onChange={e => setQuery(e.target.value)}
        disabled={isLoading}
      />

      <Button type="submit" disabled={isLoading || !query}>
        {isLoading ? 'Analyzing...' : 'Generate Personality'}
      </Button>
    </form>
  )
}
