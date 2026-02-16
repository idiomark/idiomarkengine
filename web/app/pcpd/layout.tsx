import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'PCPD - Developer API | PCP Protocol',
  description: 'The PCP Protocol Developer API. Access personality profiles, verification data, and more.',
  icons: {
    icon: '/brand/d-favicon.svg',
  },
}

export default function PCPDLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
