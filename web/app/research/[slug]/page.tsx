import { Metadata } from 'next'
import { ResearchReader } from './reader'

// Paper content - in production this would come from MDX files or a CMS
const paperContent = {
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
            <li>"Bloom Filter Look-Up Tables for Private and Secure Distributed Databases in Web3" (arXiv:2602.13167)</li>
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
        id: 'competitive-analysis',
        title: 'Competitive Protocol Analysis',
        content: `
          <h4>How Similar Protocols Publish</h4>
          <table>
            <thead>
              <tr>
                <th>Protocol</th>
                <th>Academic Paper</th>
                <th>GitHub Specs</th>
                <th>Standards Body</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Nostr</strong></td>
                <td>❌ None</td>
                <td>✅ NIPs (100+ specs)</td>
                <td>❌</td>
              </tr>
              <tr>
                <td><strong>ActivityPub</strong></td>
                <td>❌ None</td>
                <td>✅ W3C Rec</td>
                <td>✅ W3C</td>
              </tr>
              <tr>
                <td><strong>Matrix</strong></td>
                <td>❌ None</td>
                <td>✅ Matrix.org specs</td>
                <td>❌</td>
              </tr>
              <tr>
                <td><strong>WireGuard</strong></td>
                <td>✅ Whitepaper</td>
                <td>✅ RFC</td>
                <td>✅ IETF</td>
              </tr>
              <tr>
                <td><strong>Signal Protocol</strong></td>
                <td>✅ Academic papers</td>
                <td>✅ Docs</td>
                <td>❌</td>
              </tr>
            </tbody>
          </table>

          <h4>Key Insight</h4>
          <p><strong>Nostr's approach is notable:</strong> They skipped academic publishing entirely, focusing on:</p>
          <ol>
            <li>GitHub-based NIPs (Nostr Implementation Possibilities)</li>
            <li>Community-driven standardization</li>
            <li>Practical implementation over theoretical rigor</li>
          </ol>
          <p>This approach prioritizes <strong>developer adoption</strong> over <strong>academic credibility</strong>.</p>
        `
      },
      {
        id: 'recommendations',
        title: 'Strategic Recommendations',
        content: `
          <h4>Phase 1: Immediate (Now)</h4>
          <ol>
            <li><strong>GitHub-First Approach</strong> (like Nostr)
              <ul>
                <li>Create <code>pcp-protocol/specs</code> repo</li>
                <li>Document PCIPs (PCP Implementation Possibilities)</li>
                <li>Version-controlled specifications</li>
              </ul>
            </li>
            <li><strong>Whitepaper v1</strong>
              <ul>
                <li>Publish on website</li>
                <li>Submit to IACR ePrint (lower barrier)</li>
                <li>Cross-post to arXiv once endorsed</li>
              </ul>
            </li>
          </ol>

          <h4>Phase 2: Academic Credibility (3-6 months)</h4>
          <ol>
            <li><strong>arXiv Submission</strong>
              <ul>
                <li>Target cs.CR and cs.DC categories</li>
                <li>Focus on cryptographic properties</li>
                <li>Include formal security analysis</li>
              </ul>
            </li>
            <li><strong>Conference Paper</strong>
              <ul>
                <li>Target: IEEE S&P, USENIX Security, ACM CCS</li>
                <li>Or: IEEE P2P, Decentralized Web Summit</li>
              </ul>
            </li>
          </ol>

          <h4>Phase 3: Standards Track (6-12 months)</h4>
          <ol>
            <li><strong>IETF RFC</strong> (like WireGuard)
              <ul>
                <li>Requires working implementation</li>
                <li>Industry buy-in</li>
                <li>Longer timeline (1-2 years)</li>
              </ul>
            </li>
            <li><strong>W3C Community Group</strong> (like ActivityPub)
              <ul>
                <li>For web-related aspects</li>
                <li>Good for interoperability</li>
              </ul>
            </li>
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
  const paper = paperContent[slug as keyof typeof paperContent]

  if (!paper) {
    return { title: 'Research Not Found' }
  }

  return {
    title: `${paper.title} | PCP Research`,
    description: paper.abstract,
  }
}

export default async function ResearchPaperPage({ params }: Props) {
  const { slug } = await params
  const paper = paperContent[slug as keyof typeof paperContent]

  if (!paper) {
    return (
      <div className="research-not-found">
        <h1>Paper Not Found</h1>
        <p>The requested research paper could not be found.</p>
      </div>
    )
  }

  return <ResearchReader paper={paper} />
}
