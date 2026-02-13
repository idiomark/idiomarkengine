'use client'

import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'

export function LoadingState() {
  const messages = [
    'Scanning public repositories...',
    'Analyzing commit messages...',
    'Calculating emoji usage...',
    'Determining spiciness level...'
  ]

  const [messageIndex, setMessageIndex] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex(i => (i + 1) % messages.length)
    }, 2000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="flex flex-col items-center justify-center py-20">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
        className="w-16 h-16 border-4 border-primary rounded-full"
      />
      <p className="mt-4 text-muted-foreground">{messages[messageIndex]}</p>
    </div>
  )
}
