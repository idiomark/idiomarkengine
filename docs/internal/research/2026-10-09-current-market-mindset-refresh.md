# PCP Current Market Mindset Refresh (October 2026)

**Date:** 2026-10-09
**Baseline:** the 2026-02-12/22 research sprint (`2026-02-12-*` through `2026-02-21-*` in this directory, `docs/internal/competitive-positioning-deck.md`, and `docs-site/docs/research/*`). All of that research is now 7–8 months old.
**Method:** (1) ResearchRabbit-style citation-network growth from the two verifiable seed collections in this repo — `ai-interaction-research.bib` (18 papers: distillation/self-training) and `pcp-over-tor.bib` (39 papers: anonymous credentials, PIR, ORAM, Tor) — plus forward citation sweeps around Persona-Chat, LLM unlearning, agent-protocol security, and agent memory; (2) three parallel market sweeps (agent protocols/agentic commerce, identity systems/regulation, AI personality/companions/memory portability) restricted to March–October 2026 deltas.
**Sourcing rule:** every load-bearing claim below carries a source. Items we could not confirm from a primary source are marked **UNVERIFIED** — verify before putting them in any public artifact.

---

## TL;DR — How the market's mind changed since February 2026

1. **The protocol wars ended by donation.** Every major agent protocol moved into a neutral foundation: MCP → Agentic AI Foundation (Linux Foundation, Dec 9 2025, co-founded by Anthropic + OpenAI + Block); A2A → Linux Foundation (v1.0.0 shipped 2026-03-12, 150+ orgs); AP2 → FIDO Alliance (Apr 28 2026, Google + Mastercard); x402 → Linux Foundation (operational Jul 14 2026); AGNTCY → LF (Jul 2025). The mindset is "layer cake, not battle": MCP = agent↔tool, A2A = agent↔agent, AP2/ACP/UCP/x402 = commerce. PCP's "third protocol alongside MCP" framing still works, but must acknowledge the foundations that host the other protocols.
2. **Portability flipped from "impossible" to "a weapon."** In March–April 2026, Anthropic shipped Claude memory **import** (all tiers, explicitly marketed as migrating ChatGPT memories) and docs describe bidirectional import/export; Google shipped Gemini "Import memory" (Apr 29 2026, UK/EU first). Inbound migration is now table stakes; **nobody exports a structured, re-importable persona**. The February kill-sheet thesis "portability and lock-in are mutually exclusive; portability = 70–80% revenue reduction" is empirically challenged — the observed 2026 pattern is **import = growth lever (shipped), export = moat defense (resisted)**. (The 70–80% churn figure was never sourced in the baseline; it remains unsourced and should be retired.)
3. **Standards bodies moved onto PCP's exact turf.** A **W3C "AI Agent Memory Interoperability" Community Group** was created Jun 3 2026 (charter Jul 16 2026): "make AI agent memory portable and verifiable across vendors, models." A **W3C Agent Identity Registry Protocol CG** (Apr 2026) and an **IETF `webbotauth` working group** followed. This is both validation (the category is real) and a clock (the institutional lane is being claimed). PCP must engage or be differentiated away.
4. **Identity-for-AI-agents became the hot frame, displacing decentralized identity.** World ID shipped **AgentKit** (Apr 17 2026): verified humans delegating Proof-of-Human to agents via ZK. Okta shipped "Human Principal" binding World ID to agents (Jul 23 2026). Microsoft auto-provisions **Entra Agent ID** for every new Copilot Studio agent (Jul 2026). Linux Foundation announced an **Agent Name Service** anchored in DNS (Jun 23 2026). Cloudflare's Web Bot Auth reached GA + an IETF WG. Gartner's 2026 identity Hype Cycle centers **non-human/agent identities**. The "SSI is dead" narrative quieted — not because SSI won, but because agentic identity ate the attention.
5. **Companions went into a defensive crouch; personalization infra boomed.** Character.AI settled the teen-suicide suits (Jan 2026), removed open-ended chat for minors, shipped memory features but zero export; xAI **retired Companion Mode entirely** (Jul 24 2026); Meta killed celebrity chatbots (Sep 18 2026); FTC's 6(b) companion study is still open; CA SB 243 (eff. Jan 1 2026) + NY/OR/WA disclosure laws are in force; EU AI Act Art. 50 transparency obligations became enforceable Aug 2 2026. Meanwhile memory middleware (mem0, Letta, Zep, Supermemory) and personal-agent startups drew growing VC money, and Activant Capital (Aug 12 2026) published "The Last AI Switching Cost?" — conceding "the labs internalize memory" and reframing memory as infrastructure, **not moat**.
6. **Europe slipped.** ~24 of 27 member states are expected to miss the eIDAS 2.0 **24 Dec 2026** wallet deadline (Italy's IT Wallet is the only at-scale live deployment, ~8M monthly users; Germany launches Jan 2 2027); EWC research finds only **29% of EU citizens** say they'd adopt; NGOs say implementing acts quietly weakened privacy guarantees. The Feb deck's "EU wallet integration mandated by May 2026" prediction did not hold.
7. **World's numbers doubled since the baseline** — 5M+ verified (2024) → **18M+ verified humans, 450M+ World ID uses, ~160 countries** (world.org, Jun 9 2026), plus a $52.5M token sale (Jul 24 2026) and a reframe from "crypto project" to "AI-infrastructure company." Press turned friendly in the US even as other countries restricted it.
8. **Academia converged on PCP's core technology from three directions:** persona-level unlearning benchmarks, persona-subspace representation/control, and compact per-user personalization state — including **one direct overlap** with our unlearning paper draft (see §4.2).

---

## 1. Protocol layer — status table (Oct 2026)

| Protocol | Latest version / date | Governance | Adoption evidence | Key source |
|---|---|---|---|---|
| **MCP** | Spec **2026-07-28** — largest revision ever: stateless core, extensions framework (MCP Apps), **deprecates Roots/Sampling/Logging** | **Agentic AI Foundation** (LF directed fund) since 2025-12-09; founders Anthropic, OpenAI, Block | 97M+ monthly SDK downloads, ~10k active servers (official, Dec 2025); ~9,652 registry records (third-party pull, Apr–May 2026) | [MCP blog](https://blog.modelcontextprotocol.io/posts/2025-12-09-mcp-joins-agentic-ai-foundation/) |
| **A2A** | **v1.0.0** (2026-03-12); v1.0.1 (2026-05-26); Signed Agent Cards, multi-tenancy | Linux Foundation (donated Jun 2025) | 150+ orgs, 22k+ GitHub stars, 5 SDK languages; AWS, Cisco, Google, IBM, Microsoft, Salesforce, SAP, ServiceNow named | [LF first-year report, Apr 9 2026](https://www.linuxfoundation.org/press/a2a-protocol-surpasses-150-organizations-lands-in-major-cloud-platforms-and-sees-enterprise-production-use-in-first-year) |
| **AP2** | v0.2 (2026-04-28, autonomous payments) | **FIDO Alliance** (donated by Google + Mastercard) | ~60 supporting orgs; Visa/Mastercard building | [Google blog](https://blog.google); [FIDO](https://fidoalliance.org) |
| **ACP** (OpenAI/Stripe) | Open-sourced Sep 2025; scope narrowed ~Mar 2026 when OpenAI **retreated from in-chat Instant Checkout** to "discover in AI, buy on merchant site" | OpenAI + Stripe | PayPal joined Oct 2025 | [OpenAI](https://openai.com/index/buy-it-in-chatgpt); [Modern Retail, Mar 27 2026](https://www.modernretail.co) |
| **UCP** (Google) | Announced at NRF 2026-01-11/12; "Universal Cart" at I/O May 2026 | Google-led open standard | Shopify, Etsy, Wayfair | [UCP docs](https://developers.google.com/merchant/ucp) |
| **x402** | Foundation operational 2026-07-14 | Linux Foundation (Coinbase + Cloudflare origin) | Reported ~165M txns by Apr 2026 but ~50% "gamified"; daily settlement reportedly −93% YTD (UNVERIFIED secondary) | [LF](https://www.linuxfoundation.org); [PR Newswire, Jul 14 2026](https://www.prnewswire.com) |
| **Web Bot Auth** | IETF **`webbotauth` WG** formed; Cloudflare GA 2026; GoDaddy partnership | IETF | Cryptographic agent verification of web agents (RFC 9421 signatures) | [Cloudflare](https://blog.cloudflare.com/web-bot-auth); [datatracker](https://datatracker.ietf.org/doc/html/draft-meunier-web-bot-auth-architecture) |
| **ANP / AGNTCY** | ANP: W3C CG whitepaper (Sep 2026), no production adoption found | W3C CG / LF | Mentioned as "4th major protocol" in surveys | [W3C CG](https://w3c-cg.github.io) |

**PCP-specific protocol notes:**
- **MCP spec 2026-07-28 deprecates Roots, Sampling, and Logging.** Any PCP doc that leans on MCP Sampling as an injection primitive now references a deprecated surface. The new **extensions framework** is the correct hook for persona/consent extensions going forward.
- **IETF OAuth-for-agents: four drafts, zero adopted WG items, two expired** (Sep 2026 tracking). An individual draft named **"PACT: Private Agent Consent and Trust Profile for OAuth"** surfaced on the datatracker (details UNVERIFIED — fetch 404'd). Its name and scope overlap PCP's consent story; **verify and monitor**.
- **Protocol fatigue is a named phenomenon:** enterprise devs "defaulted to MCP because it had momentum, documentation" (ReadSignal, UNVERIFIED article). Practical consequence: **any new PCP protocol surface must ship with instant MCP/A2A interop or it gets filtered out as "yet another protocol."**

**Market mindset (attributed):**
- a16z Big Ideas 2026 (Dec 9 2025): "Building for agents in 2026 means re-architecting the **control plane**… the rise of 'agent-native' infrastructure." a16z crypto frames 2026 as the shift from KYC to **"know your agent" (KYA)**.
- Gartner still runs "Over 40% of agentic AI projects will be canceled by end of 2027" (Jun 2025 — the correct stat; the circulating "60% fail" is a misquote, do not use). Gartner's 2026 category: **AI Agent Management Platforms** — "shift from building agents to governing them."
- Consumer reality check: OpenAI's Instant Checkout retreat "underscores that shoppers aren't ready to hand off the checkout experience to an AI agent" (Modern Retail, Mar 27 2026). Consent/preference value props should target **discovery and delegation**, not just transactions.

---

## 2. Identity layer — deltas that matter

| System | Feb 2026 baseline | Oct 2026 current | Source |
|---|---|---|---|
| World / World ID | 5M+ verified "as of 2024"; framed as crypto | **18M+ verified humans, 450M+ World ID uses, ~160 countries** (Jun 9 2026); World ID 4.0 "full-stack Proof of Human" + **AgentKit** (Apr 17 2026); $52.5M WLD token sale (Jul 24 2026); "World Money" launch (Sep 17 2026); WLD ~$0.50 | [world.org/blog](https://world.org/blog); [Crypto Briefing](https://cryptobriefing.com) |
| EUDI wallet | "450M target; rollout 2025–2027; mandated by May 2026" | **~24/27 states expected to miss the 24 Dec 2026 deadline**; Italy IT Wallet only at-scale live (~8M monthly users); Finland law effective Oct 1 2026 but app ships 2027; Germany "d-you" Jan 2 2027; pilots issued 1,500+ credentials, 8,000+ cross-border txns (~€46M spent); **only 29% of EU citizens say they'd adopt** (Signicat/EWC); EDRi: implementing acts weakened linkability-prevention wording; mandatory facial portrait made optional (Jun 2026) | [TechTimes/Euronews, Oct 1 2026](https://www.techtimes.com/articles/328418/20261001/eu-digital-id-wallet-reaches-finland-today-tracking-protections-quietly-weakened.htm); [EC LSP](https://ec.europa.eu) |
| Aadhaar | 1.3B | **1.34B** live holders, 170B+ authentications (PIB, Mar 18 2026) | [pib.gov.in](https://www.pib.gov.in) |
| Gitcoin Passport | Gitcoin Passport 500K+ | Now **Human Passport** under human.tech (Holonym acquisition, Feb 2025); 2M+ users / 35M+ credentials at acquisition; BrightID stamp retired from scoring Jan 2026 | [passport.human.tech](https://passport.human.tech) |
| Sovrin | "Sovrin" as living competitor | **Foundation dissolved 2025-05-21; MainNet ceased ~Mar 31 2025** — the Feb deep dives are covering a ghost | [autheo.com retrospective](https://www.autheo.com) |
| BrightID | 200K+ | Still operating; stamp retired from Passport (Jan 2026); current user count UNVERIFIED | [support.passport.human.tech](https://support.passport.human.tech) |
| Age assurance | UK OSA cited as driver | UK fines landed (£1M Dec 2025, £630K Jul 2026); Australia's under-16 ban live Dec 10 2025 (~85% of teens bypassed per Reuters-cited study); Texas SB 2420 allowed to enforce by SCOTUS (Jul 2026); COPPA 2.0 **passed the US House** (Jun 2026); EU DSA age-verification app feature-ready Apr 15 2026, EU-wide target end-2026; EU proposed minimum-age rules Sep 17 2026 | [Ofcom](https://www.ofcom.org.uk); [Reuters, Sep 17 2026](https://www.reuters.com); [digital-strategy.ec.europa.eu](https://digital-strategy.ec.europa.eu) |
| Market sizing | Digital identity $29.5–42B (2024) → $133–146B (2030) | Grand View: **$56.7B (2026) → $135.1B (2033)**; IDV narrow: $15.8–16.5B (2026) (Mordor/M&M); decentralized identity niche: $3.7B (2025) → $258B (2033) (aggressive outlier — don't cite) | [grandviewresearch.com](https://www.grandviewresearch.com) |

**The identity-for-agents stack, as the market now frames it (this is the section to internalize):**

| Layer | Who shipped it (2026) | What it gives |
|---|---|---|
| Biometric humanness → agents | **World ID AgentKit** (Apr 17) + **Okta "Human Principal"** (Jul 23) | A ZK proof that a real, unique human stands behind an agent's actions; partners: Okta, Vercel, Browserbase, Exa; Tinder Verification (Jul 23) |
| Directory agent identity | **Microsoft Entra Agent ID** (auto-provisioned for every Copilot Studio agent since Jul 2026) + Agent 365 | Agents as first-class enterprise directory objects |
| Transport-layer agent signatures | **Cloudflare Web Bot Auth** GA + IETF `webbotauth` WG + GoDaddy partnership | Signed HTTP requests proving which agent is acting |
| DNS-anchored agent naming | **Linux Foundation Agent Name Service** (announced Jun 23 2026) | Agent identities in DNS records orgs already own |
| Registry/attestation | **W3C Agent Identity Registry Protocol CG** (CG report Sep 24 2026) | Verifying agent identity, reputation, capabilities |

**Mindset quotes:** bots were **>53% of all web traffic in 2025** (Imperva Bad Bot Report 2026, "Bots in the Agentic Age") — the demand driver everyone cites. World's framing (Oct 2 2026): humans are finite (~8B) while "the number of AI agents is unlimited," so counting humans-behind-agents becomes the basis for rate limits, allocations, and commerce; trigger events cited are Meta's "Muse" agent **blocked by Amazon** for undisclosed-agent browsing and OpenAI's always-on "dots" agents. "81% of teams have deployed AI agents, but only 14% have agentic identity controls" circulates from vendor research (**UNVERIFIED primary** — do not cite without checking).

**What nobody shipped:** portable, user-held **personality** spanning these layers. Everything above is authentication/attestation of agents — not persona, not memory, not user-consent portability. PCP's wedge is still open, but the window is visibly narrowing.

---

## 3. Personality & memory layer (PCP's core lane)

### 3.1 Platform personalization & portability matrix (Oct 2026)

| Platform | Memory/persona features | Export? | Import? |
|---|---|---|---|
| **ChatGPT** | "Dreaming" memory (Jun 4 2026): background synthesis of a self-revising "living profile"; Plus/Pro US first | Data export = flat text, no re-importable format | None |
| **Claude** | Memory extended to **all tiers incl. free** (Mar 2 2026); shared memory across chat + Cowork (Aug 25 2026) | **Yes** — support docs describe memory export to other platforms (first big-lab export) | **Yes** — "migrate ChatGPT memories to Claude in ~60 seconds" |
| **Gemini** | "Personal Context" = past-chat memories + connected apps + custom instructions | No | **Yes** — "Import memory to Gemini" (Apr 29 2026): paste preferences or upload chat history/custom instructions (≤5GB/file), UK/EU first |
| **Meta AI / AI Studio** | AI Studio remains the persona platform; **celebrity chatbots fully discontinued Sep 18 2026** | No | No |
| **Grok (xAI)** | Persistent memory; "Grok Bot" persistent assistants (Aug 2026, REPORTED); **Companion Mode retired Jul 24 2026** | No | No |
| **Character.AI** | "Smarter Memory" (May 21 2026): Story Memory, Facts, Memory Usage — lock-*in* only; teen open-ended chat removed (Oct 2025); lawsuits settled Jan 2026 | No | No |
| **Replika** | Companion memory baked into the account-bound companion object | No | No |

Sources: [openai.com/index/chatgpt-memory-dreaming](https://openai.com/index/chatgpt-memory-dreaming) (Jun 4 2026); [support.claude.com](https://support.claude.com) + MacRumors/Verge (Mar 2 2026); [gemini.google/import-memory](https://gemini.google/import-memory) + blog.google (Apr 29 2026); [blog.character.ai](https://blog.character.ai) (May 21 2026); [thekeyword.co](https://www.thekeyword.co) (Sep 18 2026); [x.ai](https://x.ai); [replika.com](https://replika.com).

**The read:** 2026's observed pattern is **import = growth lever (shipped by Claude and Gemini as poaching tools), export = moat defense (resisted everywhere except Claude's support-documented flow; no one exports a structured, re-importable persona)**. That asymmetry is the strongest empirical argument PCP now has — it's the market proving portability is both valuable and deliberately withheld.

### 3.2 Memory middleware & persona-portability players

| Player | What | Funding/users | Portability stance |
|---|---|---|---|
| **W3C AI Agent Memory Interoperability CG** | Created Jun 3 2026, charter Jul 16 2026, ~30 participants: "portable and verifiable agent memory across vendors, models" | Standards | **The closest thing to PCP in institutional form — engage here** ([w3.org/ai-agent-memory-interop](https://www.w3.org/ai-agent-memory-interop)) |
| **mem0** | Hosted memory layer; **OpenMemory MCP** = local open memory server shared across Cursor/VS Code/Claude; published "State of AI Agent Memory 2026" benchmarks (Sep 28 2026) | $24M Seed+A (Oct 28 2025, Basis Set) | Developer-owned cross-tool memory via MCP — B2B, not end-user persona ownership ([mem0.ai](https://mem0.ai)) |
| **Letta (fka MemGPT)** | Stateful agents with self-editing memory; cloud syncs "memory, identity, conversations"; reported 2026 pivot toward client-side "Letta Code" (REPORTED, single source) | $10M seed (Felicis, Sep 2024) | Agent-centric (agent carries its memory), not user-owned persona ([letta.com](https://www.letta.com)) |
| **Zep/Graphiti, Supermemory, LangMem** | App-side memory infra; LangChain momentum visibly shifted to 3rd-party memory vendors in 2026 comparisons | $5M (Zep), $4.85M (Supermemory) | No user-portability framing |
| **MemPalace** | Fully local, MCP-based user-owned memory layer; essay "AI Memory Arrived. User Ownership Did Not" | OSS | **Closest ideological ally/competitor** ([fossunited.org](https://www.fossunited.org)) |
| **Delphi** | "Interactive digital minds" for creators/experts | $16M Series A led by Sequoia (Jun 2025) | Creator-side persona cloning ([delphi.ai](https://www.delphi.ai)) |
| **twintone.ai / Twinnin / PersonaShield** | Creator likeness-licensing as AI hosts; consent-verified likeness layer (Jul–Sep 2026) | early | Consent + likeness licensing — adjacent to PCP consent engine (PersonaShield UNVERIFIED) |
| Baseline entry "Heaven" | **Not found in any 2026 search** — mark defunct/unverifiable in the kill sheet | — | — |

**Gap confirmed by negative search:** no funded startup is branding on consumer-facing "portable persona / personal API." Portability energy lives in (a) big-lab import tools, (b) developer MCP memory, (c) standards bodies. PCP's whitespace survived the year; the W3C CG is the clock on it.

### 3.3 Regulatory developments shaping persona ownership

- **EU AI Act Art. 50 enforceable Aug 2 2026**: mandatory "you are talking to an AI" disclosure, synthetic-content marking ([artificialintelligenceact.eu](https://artificialintelligenceact.eu/article/50)). No portability mandate — disclosure/safety is the tailwind, not portability.
- **FTC 6(b) companion study** (launched Sep 11 2025; Meta, Character, OpenAI, Alphabet, Snap, xAI, Instagram): **still open, no report** as of Sep 2026.
- **State companion-disclosure bloc in force**: CA SB 243 (Jan 1 2026), NY, OR, WA HB 2225 (Apr 2026 — recurring disclosures; hourly for minors).
- **GDPR Art. 20 applied to AI memory: no enforcement or test case yet.** Advocacy exists ("You Have a Legal Right to Your AI Conversation Data," Apr 2026 — advocacy, not authority). A controller-to-controller Art. 20 demand against a big lab is the obvious PCP catalysis event; nobody has run it.
- Companion-liability wave: Character.AI/Google settlements (Jan 2026), Kentucky AG first state suit vs a chatbot company (Jan 2026, REPORTED), CRS report updated Aug 14 2026.

### 3.4 Market sizing refresh (replace the 2024-25 vintage numbers)

- AI companion market: Grand View **$48.0B (2026) → $318.0B (2033)**; Fortune BI $49.52B (2026) → $435.9B (2034); Precedence $48.63B (2026) → $552.49B (2035). The kill-sheet's "$554.5B by 2035" (Spherical) still circulates, now corroborated within ~0.4% by Precedence. **Consensus 2026 figure: ~$48–50B.**
- Personal-agent startup funding: $87M (2023) → $620M (2025) → **$1.8B YTD 2026** (Dealroom, secondary — UNVERIFIED exact figures).
- Character.AI still ~20M MAU with ~20-minute sessions; $27.6M raised across 3 companion startups in Aug 16–Sep 16 2026 alone.

**Market mindset (attributed):** Activant Capital, "The Last AI Switching Cost?" (Scott Watson, Aug 12 2026): *"Accumulated context was supposed to be the moat"* … *"The labs internalize memory: CONCEDED."* Memory reframed from moat to infrastructure. Rifton: memory is "often cited as the most significant switching cost for tools like ChatGPT, beyond price or model quality." FOSS United (2026): "AI Memory Arrived. **User Ownership** Did Not." Counterpoint (May 2025, still the standard caveat): memory alone isn't the moat; it must compound into personalization and agentic utility.

---

## 4. Fresh paper collections (ResearchRabbit output)

Grown from the repo's seed bibliographies via forward citations and 2025–2026 sweeps. Seeds marked [SEED]; additions marked [NEW].

### 4.1 Collection: Persona & Personalization (extends `ai-interaction-research.bib`)

- [SEED] Persona-Chat (Zhang et al., 2018) — the shared-persona seed.
- [NEW] **Behavioral History Outperforms Descriptions of the Person for LLM Synthetic Personas** (Pourtaheri & Zareei, arXiv:2610.03998, Oct 2 2026) — behavioral history restores ~human-level individual prediction where persona *descriptions* recover only 53–67% of between-person variation. **Direct evidence for PCP's behavior-derived persona over static persona files.**
- [NEW] **Does Every User Need a Private LoRA? Decoupling Personalization from Per-User Adaptation** (Sui et al., arXiv:2610.02353, Oct 1 2026, LINEUP) — shared bank of reusable personalization factors + **8 scalars per user** outperforms 4.19M-parameter private LoRAs. **Blueprint for a compact, portable persona representation.**
- [NEW] **Extracting Persona Subspaces Through Iterative Nullspace Projection** (Malik & ElSherief, arXiv:2610.04676, Oct 3 2026, PaSS) — personas as multi-dimensional latent subspaces, controllable without retraining. Supports "persona as separable representation" claims.
- [NEW] **Cognitive Enhancement: Rethinking the Necessity of Role-Playing for LLMs** (Zhuang et al., arXiv:2609.39853, Sep 30 2026) — role-play only works under persona-knowledge alignment; cautions for persona-injection claims.
- [NEW] **Disentangling Models from Personas in Heterogeneous LLM Simulations** (Roytburg & Ippolito, arXiv:2610.07535, Oct 6 2026) — base-model effects can dominate persona effects at scale; risk factor for persona-fidelity benchmarks.
- [NEW] **LLM Persona Unlearning** (Li et al., arXiv:2609.39882, Sep 30 2026) — see §4.2.
- [SEED→NEW bridge] **On-Policy Distillation** (Thinking Machines, Oct 27 2025) + **A Survey of On-Policy Distillation for LLMs** (Song et al., arXiv:2604.00626, 2026) + GKD (Agarwal et al., arXiv:2306.13649, ~1,171 citations) — the distillation seeds (Hinton 2015 → Self-Instruct → LIMA) culminated in on-policy distillation as the 2025–26 standard; PCP's personality-distillation pipeline should cite and adopt this lineage.
- [NEW] Memory-track anchors: **A-MEM: Agentic Memory** (Xu et al., NeurIPS 2025, 1,300+ citations); **A Survey on the Memory Mechanism of LLM-based Agents** (arXiv:2404.13501); **From Storage to Experience** survey (2026); **CogMem** (arXiv:2610.11314, EMNLP 2026 — provenance-aware claim/fact separation, directly relevant to consent-scoped memory); **StateTree** (arXiv:2609.38809, NeurIPS 2026 — cross-session memory via RL); **STAM** (arXiv:2609.38490 — state-transition-aware memory).

### 4.2 Collection: Unlearning (extends `personality-unlearning-full-paper.md`)

- [NEW] **LLM Persona Unlearning** (arXiv:2609.39882, v2 updated Oct 8 2026) — PersonaUnlearnBench across 6 LLMs / 5 personas; PaCE method; establishes persona unlearning as "a distinct behavior-level editing problem." ⚠️ **This is direct prior/competing art for our personality-unlearning paper — diff scope immediately (ours: user-owned persona removal/portability framing; theirs: model-owner suppressing persona elicitation) and cite.**
- [NEW] **Machine Unlearning for LLMs: Foundations, Advances, and Agentic Extensions** (arXiv:2609.30909, Sep 25 2026) — the agentic-unlearning survey; five-layer framework covering retrieval/memory/tool removal. Anchor citation for unlearning *outside weights* — exactly PCP's "persona as external state" advantage.
- [NEW] **Whiteout** (Ha, Bhaskar, Zheng, Zhao — arXiv:2610.02418, Oct 1 2026) — obfuscation-overwriting to stop PII regurgitation with negligible utility loss (UChicago).
- [NEW] **Test-Time Unlearning via Sparse Autoencoder** (arXiv:2609.16229, ARIA) — weights intact, knowledge gated at inference. Architectural cousin of "persona held externally."
- [NEW] **TRIAGE** (arXiv:2609.32103) and **On the Recoverability of Private Information Unlearning** (arXiv:2608.29943) — inverse-greedy decoding recovers "forgotten" PII: weight-level forgetting is unverifiable. **Feeds PCP's "attestation vs detection" thesis — external, auditable persona state beats in-weights guarantees.**
- [NEW] Cross-lingual training-data extraction of PII (arXiv:2610.06093, Oct 5 2026) — multilingual models leak PII across languages; strengthens "detection is impossible, attestation is the answer."

### 4.3 Collection: Agent-protocol security (extends the Feb 2026 arXiv threat-modeling refs)

- [NEW] **MCP: Landscape, Security Threats, and Future Research Directions** (Hou et al., arXiv:2503.23278, Mar 2025; ACM 2026; ~900 citations) — the canonical MCP security survey; replace the internal Feb 2026 references with this as the standard cite.
- [NEW] **Unveiling Attack Vectors in the MCP** (Song et al., 2025, ~66 citations); **Defending LLMs Against Tool Poisoning** (Dec 2025); **Beyond Tool Poisoning** (Park, MDPI 2026); Invariant Labs tool-poisoning disclosure (Apr 2025); Microsoft indirect-prompt-injection guidance (Apr 2025); NSA MCP security report.
- [NEW] **Agent Interoperability Protocols survey** (arXiv:2505.02279, May 2025, updated 2026) — the survey that names MCP/A2A/ANP/Agora together; use for landscape slides.
- Note: the two internal Feb 2026 refs (arXiv:2602.12260, 2602.11327) were never independently verified — prefer the above before citing externally.

### 4.4 Collection: Credentials & private lookup (extends `pcp-over-tor.bib`)

- [NEW] **Privacy Pass RFCs published: RFC 9576 (architecture), RFC 9577 (token challenges), RFC 9578 (token issuance)** (IETF, Dec 2024) — the seed stack (Privacy Pass 2018 + RFC 9474 + RFC 9497) is now a ratified standard family; public-metadata issuance draft (BBS ciphersuite) still active. Update every PCP-over-Tor doc that says "Privacy Pass draft."
- [NEW] **BBS signatures: still CFRG/IETF draft, no RFC as of Oct 2026** — don't cite BBS as finalized.
- [NEW] **Web Bot Auth** (draft-ietf-webbotauth-httpsig-protocol; RFC 9421 message signatures as substrate) — the transport-layer analog of PCP's agent verification; cite as complementary, not competitive.
- [NEW] **AsCred** (batch partial blind signatures, 2025) and **Threshold Issuance Anonymous Credentials with Silent Setup** (IACR eprint 2025/2042) — already in the seed bib; confirm eprint 2025/2042 resolves before citing (flagged during harvest).
- Still-open gaps from the seed collection: key-consistency drafts unresolved; PIR-for-Tor-descriptor lookups remains a single-source research line.

---

## 5. Revised competitive map for PCP (what "no direct competitors" means now)

The Feb 2026 claim "PCP focuses on PERSONALITY — the unoccupied space; no direct competitors" is **still ~80% true but needs sharpening**:

1. **Nearest institutional neighbor:** W3C AI Agent Memory Interoperability CG (portable + verifiable memory). PCP differentiators to lead with: consent-scoped (not just portable), user-held (cryptographic ownership), personality-level (not raw memory), anonymous-credential-compatible (pcp-over-Tor stack). **Action: join the CG; map PCP persona format → their memory schema.**
2. **Nearest product neighbors:** Claude/Gemini import tools (prove demand, withhold export); mem0 OpenMemory MCP (developer-side, B2B); World ID AgentKit + Okta Human Principal (humanness/attestation — complementary layer, potential partner); Microsoft Entra Agent ID / LF Agent Name Service / Cloudflare WBA (directory/signature identity — complementary, enterprise-flavored).
3. **Kill-sheet updates required:** Sovrin (dissolved), "Heaven" (unverifiable), Custom GPTs "100M users" (stale), all 2024 user counts (superseded above), "portability = 70–80% revenue loss" (unsourced — replace with the import/export asymmetry evidence).
4. **The narrowest window:** Okta × World "Human Principal" and the W3C identity CGs show attestation identity consolidating fast. If a 2027 W3C memory spec lands *without* user-ownership/consent semantics, the persona-portability narrative gets absorbed into vendor-controlled memory schemas. PCP's pitch must get to "the consent + ownership layer of the memory spec" before that spec stabilizes.

## 6. Data corrections for public artifacts (`web/app/competitive-positioning/page.tsx`, deck, docs-site)

| Slide/claim | Current text | Correction |
|---|---|---|
| Worldcoin deep dive | "5M+ verified as of 2024" | World: **18M+ verified humans, 450M+ World ID uses** (Jun 2026); add AgentKit |
| MCP ecosystem | "~8,230 servers (Jan 2026)" | ~10k active servers, 97M+ monthly SDK downloads, MCP governed by Agentic AI Foundation (LF) since Dec 2025; spec 2026-07-28 |
| A2A | "announced April 2025" | v1.0.0 (Mar 2026), 150+ orgs, LF-hosted |
| EU wallet | "integration mandated by May 2026" | ~24/27 states expected to miss the Dec 24 2026 deadline; only 29% citizen adoption intent |
| Market slides | "$200B+ AI market growing 40% YoY" (2024 vintage); AI companion $28.33B (2024) | Companion market **$48–50B (2026)** consensus; refresh identity TAM to Grand View $56.7B (2026) → $135.1B (2033) |
| Kill sheet | "Portability = 70–80% revenue reduction (estimated)" | Retire; replace with Claude/Gemini import-tool evidence + Activant "Last AI Switching Cost?" |
| Sovrin deep dive | treated as active | Foundation dissolved May 21 2025; MainNet ceased Mar 2025 — keep as cautionary-tale content, not a live competitor |

## 7. UNVERIFIED items (verify before any external use)

ChatGPT 1.2B weekly users (late Sep 2026); Gemini ~1B MAU; Meta AI 1.2B MAU Q1 2026; xAI Companion-retirement details (single outlet); Letta "Code" pivot (single source); ReadSignal "protocol fatigue" article; IETF "PACT" draft number/status; OpenAI ~4% Instant Checkout fee; x402 exact transaction metrics and −93% settlement decline; NLWeb current status; "81% deploy agents / 14% have agentic identity controls"; Dealroom $1.8B personal-agent funding; PersonaShield; World App current user count; BrightID current user count; Sesame Credit current user count; IACR eprint 2025/2042 resolution; arXiv:2602.12260 / 2602.11327 (internal Feb 2026 refs, never verified).

## 8. Top sources (primary)

- MCP → AAIF: https://blog.modelcontextprotocol.io/posts/2025-12-09-mcp-joins-agentic-ai-foundation/
- A2A first-year: https://www.linuxfoundation.org/press/a2a-protocol-surpasses-150-organizations-lands-in-major-cloud-platforms-and-sees-enterprise-production-use-in-first-year
- A2A releases: https://github.com/a2aproject/A2A/releases
- AP2 → FIDO: https://fidoalliance.org ; https://blog.google
- UCP: https://developers.google.com/merchant/ucp
- Instant Checkout retreat: https://www.modernretail.co (Mar 27 2026)
- AgentKit wind-down: https://openai.com/index/introducing-agentkit/
- Claude memory import/export: https://support.claude.com (Mar 2 2026)
- Gemini memory import: https://gemini.google/import-memory ; https://support.google.com/gemini/answer/16598469
- ChatGPT Dreaming: https://openai.com/index/chatgpt-memory-dreaming
- Character.AI Smarter Memory: https://blog.character.ai (May 21 2026)
- W3C AI Agent Memory Interop CG: https://www.w3.org/ai-agent-memory-interop
- W3C Agent Identity Registry CG: https://www.w3.org (CG report Sep 24 2026)
- World: https://world.org/blog (Apr 17 / Jun 9 / Oct 2 2026)
- Okta Human Principal: https://www.okta.com ; https://world.org (Jul 23 2026)
- Entra Agent ID: https://learn.microsoft.com (Jun 15 2026)
- LF Agent Name Service: https://www.linuxfoundation.org (Jun 23 2026)
- Web Bot Auth: https://datatracker.ietf.org/doc/html/draft-meunier-web-bot-auth-architecture ; https://blog.cloudflare.com/web-bot-auth
- EUDI status: https://www.techtimes.com/articles/328418/20261001/eu-digital-id-wallet-reaches-finland-today-tracking-protections-quietly-weakened.htm ; https://ec.europa.eu
- Ofcom age assurance: https://www.ofcom.org.uk (Jul 15 2026); Reuters Sep 17 2026
- EU AI Act Art. 50: https://artificialintelligenceact.eu/article/50
- FTC 6(b): https://www.ftc.gov/news/press-releases/2025/09
- Activant "The Last AI Switching Cost?": https://www.activantcapital.com (Aug 12 2026)
- Imperva Bad Bot Report 2026: https://www.imperva.com/blog/bad-bot-report-2026-bots-agentic-age
- Papers: arXiv:2609.39882 (LLM Persona Unlearning); arXiv:2609.30909 (unlearning + agentic survey); arXiv:2610.03998; arXiv:2610.02353; arXiv:2610.04676; arXiv:2503.23278 (MCP security survey); arXiv:2505.02279 (interop survey); arXiv:2306.13649 (GKD); https://thinkingmachines.ai/blog/on-policy-distillation; arXiv:2604.00626 (on-policy distillation survey); RFCs 9576/9577/9578 (datatracker)
