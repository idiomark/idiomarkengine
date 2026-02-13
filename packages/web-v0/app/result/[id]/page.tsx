'use client'

import { useEffect, useState } from 'react'
import { LoadingState } from '@/components/loading-state'
import { ResultDisplay } from '@/components/result-display'

export default function ResultPage({ params }: { params: { id: string } }) {
  const [data, setData] = useState<any | null>(null)

  useEffect(() => {
    const result = localStorage.getItem('pcp-fun-result')
    if (result) {
      setData(JSON.parse(result))
      localStorage.removeItem('pcp-fun-result')
    }
  }, [params.id])

  if (!data) return <LoadingState />

  return <ResultDisplay data={data} />
}
