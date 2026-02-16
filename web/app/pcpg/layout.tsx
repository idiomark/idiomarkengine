import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'PCPG - Gaming DNA | PCP Protocol',
  description: 'Extract your gaming personality. Cross-platform gaming profiles for AI companions, matchmaking, and more.',
  icons: {
    icon: '/brand/gg-favicon.svg',
  },
}

export default function PCPGLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
