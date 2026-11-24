import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'IdiomarkD - Developer API | Idiomark',
  description: 'The Idiomark Developer API. Access personality profiles, verification data, and more.',
  icons: {
    icon: '/brand/d-favicon.svg',
  },
}

export default function IdiomarkDLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
