import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "./providers/auth-provider";
import { Fraunces, JetBrains_Mono } from "next/font/google";

// Signature System pairing: Fraunces (display) + JetBrains Mono (code/kickers)
const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  preload: true,
  axes: ["opsz", "SOFT", "WONK"],
  style: ["normal", "italic"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  preload: true,
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://app.idiomark.org"),
  title: "Idiomark — signed, not generated",
  description: "The personality format for AI. Your voice, portable. Extract, validate, and sign a .idiomark file with @idiomark/core.",
  keywords: ["Idiomark", ".idiomark format", "personality format", "AI personality", "persona portability", "JSON schema"],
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
      className={`dark ${fraunces.variable} ${jetbrainsMono.variable}`}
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
      <body className="font-sans antialiased" suppressHydrationWarning>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
