import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "./providers/auth-provider";
import { EB_Garamond, IBM_Plex_Mono } from "next/font/google";

// Canonical idiomark.org pairing: EB Garamond (display) + IBM Plex Mono (code)
const ebGaramond = EB_Garamond({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  preload: true,
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  preload: true,
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Idiomark - Personality Characterization Protocol",
  description: "The .idiomark format: a schema-validated JSON characterization of how you think and write. Validate with @idiomark/core, extract from GitHub and Reddit, inject into any LLM.",
  keywords: ["Idiomark", "Personality Characterization Protocol", ".idiomark format", "persona portability", "JSON schema", "AI personality"],
  icons: {
    icon: [
      { url: '/favicon.ico?v=2026-11-27-rust' },
      { url: '/favicon-192.png?v=2026-11-27-rust', sizes: '192x192', type: 'image/png' },
      { url: '/favicon-512.png?v=2026-11-27-rust', sizes: '512x512', type: 'image/png' },
    ],
    shortcut: '/favicon.ico?v=2026-11-27-rust',
    apple: '/apple-touch-icon.png?v=2026-11-27-rust',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`dark ${ebGaramond.variable} ${ibmPlexMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var theme = localStorage.getItem('theme');
                  if (theme === 'light') {
                    document.documentElement.classList.remove('dark');
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="font-display antialiased" suppressHydrationWarning>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
