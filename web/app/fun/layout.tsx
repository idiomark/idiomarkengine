import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Fun - PCP Protocol',
  description: 'Vibe code personalities from public data. Build. Play. Export anywhere.',
  icons: {
    icon: '/brand/fu-logo.svg',
  },
}

export default function FunLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}
