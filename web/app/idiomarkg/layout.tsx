import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'IdiomarkG - Gaming DNA | Idiomark',
  description: 'Extract your gaming personality. Cross-platform gaming profiles for AI companions, matchmaking, and more.',
  icons: {
    icon: '/brand/gg-favicon.svg',
  },
}

export default function IdiomarkGLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
