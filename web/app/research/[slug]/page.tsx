import { Metadata } from 'next'
import { ResearchReader } from './reader'
import { researchPapers } from '@/lib/research-data'

// Full paper content - papers with actual readable content
const paperContent: Record<string, {
  title: string
  subtitle: string
  date: string
  authors: string[]
  abstract: string
  sections: Array<{
    id: string
    title: string
    content: string
  }>
}> = {
  'competitive-platform-research': {
    title: 'Competitive Platform Research',
    subtitle: 'Academic & Research Publishing Platforms Analysis',
    date: '2026-02-17',
    authors: ['PCP Strategy Team'],
    abstract: 'Identify where to publish PCP Protocol research and analyze competitor positioning strategies across academic and research publishing platforms.',
    sections: [
      {
        id: 'executive-summary',
        title: 'Executive Summary',
        content: `
          <p>For PCP Protocol, we recommend a <strong>multi-platform strategy</strong>:</p>
          <ol>
            <li><strong>Primary:</strong> arXiv (cs.CR/cs.DC) for broad academic visibility</li>
            <li><strong>Secondary:</strong> IACR ePrint for crypto-community credibility</li>
            <li><strong>Tertiary:</strong> GitHub Specs (like Nostr) for implementers</li>
            <li><strong>Emerging:</strong> Hugging Face Papers if AI/ML components are involved</li>
          </ol>
        `
      },
      {
        id: 'platform-comparison',
        title: 'Platform Comparison',
        content: `
          <table>
            <thead>
              <tr>
                <th>Platform</th>
                <th>Best For</th>
                <th>Audience</th>
                <th>Citation Value</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>arXiv</strong></td>
                <td>Broad CS/crypto research</td>
                <td>Academics + Industry</td>
                <td>High (Google Scholar indexed)</td>
              </tr>
              <tr>
                <td><strong>IACR ePrint</strong></td>
                <td>Pure cryptography</td>
                <td>Crypto researchers</td>
                <td>High in crypto community</td>
              </tr>
              <tr>
                <td><strong>GitHub Specs</strong></td>
                <td>Implementers</td>
                <td>Developers</td>
                <td>High for adoption</td>
              </tr>
              <tr>
                <td><strong>Papers With Code</strong></td>
                <td>ML + code together</td>
                <td>ML practitioners</td>
                <td>Medium</td>
              </tr>
              <tr>
                <td><strong>Hugging Face</strong></td>
                <td>AI/ML models + demos</td>
                <td>AI community</td>
                <td>Growing rapidly</td>
              </tr>
            </tbody>
          </table>
        `
      },
      {
        id: 'arxiv-recommendation',
        title: 'Primary Recommendation: arXiv',
        content: `
          <h4>Why arXiv for PCP Protocol</h4>
          <ul>
            <li><strong>cs.CR</strong> (Cryptography and Security) — Primary fit</li>
            <li><strong>cs.DC</strong> (Distributed Computing) — Secondary fit</li>
            <li><strong>cs.NI</strong> (Networking) — For peer-to-peer aspects</li>
          </ul>

          <h4>Current Landscape (Feb 2026)</h4>
          <p>Recent relevant papers in cs.CR:</p>
          <ul>
            <li>"Legitimate Overrides in Decentralized Protocols" (arXiv:2602.12260)</li>
            <li>"Security Threat Modeling for Emerging AI-Agent Protocols: MCP, A2A, Agora, ANP" (arXiv:2602.11327)</li>
          </ul>

          <h4>Endorsement Requirements</h4>
          <ol>
            <li>Create account at arxiv.org</li>
            <li>Need endorsement from existing submitter OR</li>
            <li>Verified institutional affiliation OR</li>
            <li>Wait for auto-endorsement (some categories)</li>
          </ol>
        `
      },
      {
        id: 'conclusion',
        title: 'Conclusion',
        content: `
          <p>For maximum impact, PCP Protocol should adopt a <strong>dual strategy</strong>:</p>

          <div class="conclusion-grid">
            <div class="conclusion-item">
              <h5>Developer-Focused</h5>
              <p><em>(Nostr-style)</em></p>
              <ul>
                <li>GitHub specs for implementers</li>
                <li>Clear documentation</li>
                <li>Community-driven evolution</li>
              </ul>
            </div>
            <div class="conclusion-item">
              <h5>Academic-Focused</h5>
              <p><em>(Signal/WireGuard-style)</em></p>
              <ul>
                <li>arXiv/IACR papers for credibility</li>
                <li>Formal security analysis</li>
                <li>Conference publications</li>
              </ul>
            </div>
          </div>

          <p>This approach balances <strong>practical adoption</strong> with <strong>academic legitimacy</strong>.</p>
        `
      }
    ]
  }
}

type Props = {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const paper = paperContent[slug]

  if (!paper) {
    // Try to find in research papers data
    const researchPaper = researchPapers.find(p => p.url === `/research/${slug}`)
    if (researchPaper) {
      return {
        title: `${researchPaper.title} | PCP Research`,
        description: researchPaper.abstract,
      }
    }
    return { title: 'Research Not Found' }
  }

  return {
    title: `${paper.title} | PCP Research`,
    description: paper.abstract,
  }
}

export async function generateStaticParams() {
  return Object.keys(paperContent).map((slug) => ({
    slug,
  }))
}

export default async function ResearchPaperPage({ params }: Props) {
  const { slug } = await params
  const paper = paperContent[slug]

  if (!paper) {
    // Try to find in research papers data for placeholder
    const researchPaper = researchPapers.find(p => p.url === `/research/${slug}`)

    if (researchPaper) {
      // Show placeholder with available metadata
      return (
        <ResearchReader
          paper={{
            title: researchPaper.title,
            subtitle: researchPaper.category.charAt(0).toUpperCase() + researchPaper.category.slice(1),
            date: researchPaper.published,
            authors: researchPaper.authors,
            abstract: researchPaper.abstract,
            sections: [
              {
                id: 'coming-soon',
                title: 'Full Content Coming Soon',
                content: `
                  <p>This paper is currently being prepared for web publication.</p>
                  <p>In the meantime, you can:</p>
                  <ul>
                    <li>Check back soon for the full content</li>
                    <li>Review the abstract above for a summary</li>
                    <li>Contact the research team for early access</li>
                  </ul>
                  <p><em>Paper ID: ${researchPaper.id}</em></p>
                  <p><em>Status: ${researchPaper.status || 'In Progress'}</em></p>
                `
              }
            ]
          }}
        />
      )
    }

    return (
      <div className="research-not-found min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="font-serif text-4xl mb-4">Paper Not Found</h1>
          <p className="text-gray-600 mb-8">The requested research paper could not be found.</p>
          <a href="/research" className="text-[#8B7355] hover:underline">
            ← Back to Research
          </a>
        </div>
      </div>
    )
  }

  return <ResearchReader paper={paper} />
}
