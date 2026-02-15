import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "./providers/auth-provider";
import { Instrument_Sans, Crimson_Pro, IBM_Plex_Mono } from "next/font/google";

// Optimized Google Fonts with font-display: swap for better FID
const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
  preload: true,
});

const crimsonPro = Crimson_Pro({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
  preload: true,
  weight: ["200", "300", "400", "600", "700"],
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  preload: true,
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "PCP - Personality Characterization Protocol",
  description: "Extract your personality from social platforms and generate a portable .pcp file that any AI can use to sound exactly like you.",
  keywords: ["PCP", "personality", "AI", "protocol", "digital twin", "voice cloning"],
  icons: {
    icon: '/logo.svg',
    shortcut: '/logo.svg',
    apple: '/logo.svg',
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
      className={`${instrumentSans.variable} ${crimsonPro.variable} ${ibmPlexMono.variable} dark`}
      suppressHydrationWarning
    >
      <body className={`${instrumentSans.className} antialiased`} suppressHydrationWarning>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
