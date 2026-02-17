import type { Metadata } from 'next'
import Image from 'next/image'
import './cloud-theme.css'

export const metadata: Metadata = {
  title: 'PCP Cloud - Identity Infrastructure',
  description: 'One account. Any adapter. Your personality synced across every AI.',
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
    <>
      {/* Navigation */}
      <nav className="cloud-nav">
        <a href="/" className="cloud-logo">
          <Image
            src="/pcp-cloud-logo.png"
            alt="PCP Cloud"
            width={32}
            height={32}
            className="cloud-logo-icon"
          />
          <span className="cloud-logo-text">Cloud</span>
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
    </>
  )
}
