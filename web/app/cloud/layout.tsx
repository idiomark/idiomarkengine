import type { Metadata } from 'next'
import './cloud-theme.css'

export const metadata: Metadata = {
  title: 'PCP Cloud - Personality Cloud Service | PCP Protocol',
  description: 'Create your PCP Cloud account using any supported adapter. Your connected account is your identity - no password required.',
  icons: {
    icon: '/favicon.ico',
  },
}

export default function CloudLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="cloud-page">
      {/* Background effects */}
      <div className="cloud-bg-gradient" />
      <div className="cloud-grid" />

      {/* Navigation */}
      <nav className="cloud-nav">
        <a href="/" className="cloud-logo">
          PCP Cloud
        </a>
        <div className="cloud-nav-links">
          <a href="/cloud" className="active">Dashboard</a>
          <a href="/cloud/profile">Profile</a>
          <a href="/cloud/account">Account</a>
        </div>
      </nav>

      {/* Main content */}
      <main className="cloud-main">
        {children}
      </main>
    </div>
  )
}
