import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "./providers/auth-provider";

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
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="font-sans antialiased">
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
