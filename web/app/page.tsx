import Link from 'next/link'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import s from './page.module.css'

// app.idiomark.org — the product surface of the Signed Edition system.
// Voice/docs/spec live on idiomark.org; this page sells and opens the tools.

const TOOLS = [
  {
    idx: '01',
    href: '/extract',
    name: 'Extract',
    desc: 'Build a characterization from your own writing — voice, patterns, values, from a corpus, not a questionnaire.',
    meta: '@idiomark/core · CLI',
  },
  {
    idx: '02',
    href: '/validate',
    name: 'Validate',
    desc: 'Every file is checked against the versioned JSON Schema. If it does not validate, it is not a .idiomark file.',
    meta: 'ajv · spec v1',
  },
  {
    idx: '03',
    href: '/playground',
    name: 'Playground',
    desc: 'Load a profile, see the voice. Try a characterization against real prompts before you ship it anywhere.',
    meta: 'in-browser',
  },
  {
    idx: '04',
    href: '/extension',
    name: 'Extension',
    desc: 'Inject your persona into the AI you already use. The same engine, in the browser, wherever you chat.',
    meta: 'browser extension',
  },
]

const PLATFORM = [
  { idx: '01', href: '/identity', name: 'identity', desc: 'Your mark, derived from your file' },
  { idx: '02', href: '/cloud', name: 'cloud', desc: 'Profiles synced and served, anywhere' },
  { idx: '03', href: '/teams', name: 'teams', desc: 'Shared voice for whole orgs' },
  { idx: '04', href: '/marketplace', name: 'marketplace', desc: 'Profiles and adapters by the community' },
  { idx: '05', href: '/certification', name: 'certification', desc: 'Conformance-verified clients' },
]

const STATS = [
  { n: '15', l: 'CLI commands' },
  { n: 'V1+V2', l: 'Specifications' },
  { n: '6', l: 'npm packages' },
  { n: 'MIT', l: 'Open source' },
]

function Plate() {
  return (
    <div className={s.plate}>
      <div className={s.plateHead}>
        <span>me.idiomark.json</span>
        <span>signed 2026-12-03</span>
      </div>
      <div className={s.plateBody}>
        <pre className={s.plateCode}>
          <code>
{`{
  `}<span className={s.codeK}>{`"id"`}</span>{`: `}<span className={s.codeS}>{`"idiomark:me:v1"`}</span>{`,
  `}<span className={s.codeK}>{`"metadata"`}</span>{`: {
    `}<span className={s.codeK}>{`"name"`}</span>{`: `}<span className={s.codeS}>{`"Your Name"`}</span>{`,
    `}<span className={s.codeK}>{`"version"`}</span>{`: `}<span className={s.codeS}>{`"1.0.0"`}</span>{`,
    `}<span className={s.codeK}>{`"signed"`}</span>{`: `}<span className={s.codeS}>{`"2026-12-03"`}</span>{`
  },
  `}<span className={s.codeK}>{`"personality"`}</span>{`: {
    `}<span className={s.codeK}>{`"voice"`}</span>{`: {
      `}<span className={s.codeK}>{`"tone"`}</span>{`: `}<span className={s.codeS}>{`"warm, precise, wry"`}</span>{`,
      `}<span className={s.codeK}>{`"quirks"`}</span>{`: [`}<span className={s.codeS}>{`"asides"`}</span>{`, `}<span className={s.codeS}>{`"no hype"`}</span>{`]
    },
    `}<span className={s.codeK}>{`"values"`}</span>{`: [`}<span className={s.codeS}>{`"clarity"`}</span>{`, `}<span className={s.codeS}>{`"reasoning"`}</span>{`]
  }
}`}</code>
        </pre>
      </div>
    </div>
  )
}

export default function Home() {
  return (
    <>
      <Navigation />
      <main className="pt-16">
        {/* Hero — plate 09 */}
        <section className={s.hero}>
          <div className={s.heroField} aria-hidden />
          <div className={s.heroInner}>
            <div className={s.heroCopy}>
              <p className={`${s.kicker} ${s.kickerGold}`}>signed, not generated</p>
              <h1 className={s.heroH1}>
                Portable<br />Personality<br />for People<span className={s.heroDot}>.</span>
              </h1>
              <p className={s.heroLead}>
                Signed, not generated. One JSON file carries your voice, your
                patterns, your values — into any model, any chat, any agent.
              </p>
              <div className={s.heroCtas}>
                <Link href="/playground" className={s.cta}>Open the playground ↗</Link>
                <Link href="/extract" className={s.ctaGhost}>Extract yours</Link>
              </div>
              <p className={s.heroMeta}>v1 stable &nbsp;·&nbsp; MIT license &nbsp;·&nbsp; works with any LLM</p>
            </div>
            <Plate />
          </div>
        </section>

        {/* Stats — plate 11-01 */}
        <section className={s.stats}>
          <div className={s.statsInner}>
            {STATS.map((stat, i) => (
              <div key={stat.l} className="flex items-center gap-8">
                {i > 0 && <span className={s.statDot} aria-hidden />}
                <div>
                  <div className={s.statNumber}>{stat.n}</div>
                  <div className={s.statLabel}>{stat.l}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* What works today — plate 11-02 */}
        <section className={s.section}>
          <p className={s.sectionKicker}>What works today</p>
          <h2 className={s.sectionTitle}>Extract once. Sound like you.</h2>
          <div className={s.toolGrid}>
            {TOOLS.map((t) => (
              <Link key={t.href} href={t.href} className={s.toolItem}>
                <span className={s.toolIdx}>{t.idx}</span>
                <span className={s.toolName}>{t.name}</span>
                <p className={s.toolDesc}>{t.desc}</p>
                <p className={s.toolMeta}>{t.meta}</p>
              </Link>
            ))}
          </div>
        </section>

        {/* Platform — plate 11-03 index */}
        <section className={s.section}>
          <p className={s.sectionKicker}>Platform</p>
          <h2 className={s.sectionTitle}>One file, a whole ecosystem.</h2>
          <ul className={s.platList}>
            {PLATFORM.map((p) => (
              <li key={p.href} className={s.platRow}>
                <Link href={p.href} className={s.platLink}>
                  <span className={s.platIdx}>{p.idx}</span>
                  <span className={s.platName}>{p.name}</span>
                  <span className={s.platLeader} aria-hidden />
                  <span className={s.platDesc}>{p.desc}</span>
                  <span className={s.platArrow}>↗</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* Closing — plate 12 ink interlude */}
        <section className={s.interlude}>
          <div className={s.interludeField} aria-hidden />
          <div className={s.interludeInner}>
            <p className={s.interludeKicker}>signed, not generated</p>
            <h2 className={s.interludeH2}>
              Make AI <span>sound like you</span><span className={s.interludeDot}>.</span>
            </h2>
            <p className={s.interludeSub}>voice, patterns, values — the person comes first</p>
            <div className={s.interludeCtas}>
              <Link href="/playground" className={s.interludeCta}>Open the playground ↗</Link>
              <a href="https://idiomark.org/spec" target="_blank" rel="noopener noreferrer" className={s.interludeGhost}>
                Read the spec
              </a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
