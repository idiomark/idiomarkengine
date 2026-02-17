import type { Metadata } from 'next'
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
          <svg
            className="cloud-logo-icon"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M19.5 9.5C19.5 14.1944 15.6944 18 12 18C7.30558 18 3.5 14.1944 3.5 9.5C3.5 4.80558 7.30558 1 12 1C16.6944 1 19.5 4.80558 19.5 9.5Z"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path
              d="M12 18V22M8 22H16"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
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
    </>
  )
}
