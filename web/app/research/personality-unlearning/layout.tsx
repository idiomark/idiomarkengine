import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Personality Unlearning: The Last Missing Piece of AI Privacy | PCP Research',
  description: 'Your personality is now a digital asset. Can you ever get it back? A foundational paper on personality unlearning, GDPR compliance, and the trustless identity layer for AI systems.',
  openGraph: {
    title: 'Personality Unlearning: The Last Missing Piece of AI Privacy',
    description: 'Your personality is now a digital asset. Can you ever get it back? A 16,000-word research paper on AI privacy, personality unlearning, and the PCP Protocol.',
    url: 'https://pcp.protocol/research/personality-unlearning',
    siteName: 'PCP Protocol',
    type: 'article',
    publishedTime: '2025-02-21',
    authors: ['PCP Protocol Founder'],
    images: [
      {
        url: '/research/personality-unlearning/opengraph-image',
        width: 1200,
        height: 630,
        alt: 'Personality Unlearning Research Paper'
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Personality Unlearning: The Last Missing Piece of AI Privacy',
    description: 'Your personality is now a digital asset. Can you ever get it back? A 16,000-word research paper on AI privacy and the PCP Protocol.',
    images: ['/research/personality-unlearning/twitter-image'],
    creator: '@pcp_protocol'
  },
  alternates: {
    canonical: 'https://pcp.protocol/research/personality-unlearning'
  },
  keywords: [
    'personality unlearning',
    'AI privacy',
    'GDPR Article 17',
    'right to erasure',
    'machine unlearning',
    'PCP protocol',
    'biometric data',
    'AI personality',
    'privacy by design',
    'trustless identity'
  ],
  authors: [{ name: 'PCP Protocol Founder', url: 'https://pcp.protocol' }]
}

export default function ResearchLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
