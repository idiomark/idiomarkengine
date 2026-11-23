# PCP: Where to Actually Make a Mark from 0 Devs / 0 Budget

**Date:** 2026-10-09
**Fact base:** `2026-10-09-current-market-mindset-refresh.md` (fresh research) + repo audit (2026-10-09). Every strategic claim below traces to a dated, sourced fact or to code that exists in this repo.

---

## 0. The starting state (audited, not assumed)

| Fact | Evidence |
|---|---|
| ~30 packages exist; only two have real surface: `@idiomark/cli` (34 TS files) and `@idiomark/mcp` (6 TS files, "Context7 for personality", Context + Engine modes) | repo audit, 2026-10-09 |
| `packages/adapters/src` contains **0 files** while public copy claims 30+/43+/50+/59+ adapters | repo audit; `2026-02-15-pre-launch-assessment.md` |
| `@idiomark/cli` and `@idiomark/sdk` are **not on npm** while site claims "Protocol v1.0 Stable" | pre-launch assessment (the "→ Beta" fix is still an unchecked box, 8 months later) |
| Demand for persona portability is now **proven by the labs themselves**: Claude memory import (Mar 2 2026), Gemini "Import memory" (Apr 29 2026) — both marketed as migration tools | market refresh §3.1 |
| **Nobody** exports a structured, re-importable persona; no funded startup brands on consumer portable persona (negative search) | market refresh §3.1–3.2 |
| MCP is the distribution channel: 97M+ monthly SDK downloads, ~10k servers, free official registry; spec 2026-07-28 added an extensions framework; deprecates Sampling/Roots/Logging | market refresh §1 |
| Protocol fatigue is real → anything positioned as a *new protocol* gets filtered; things positioned as *MCP-native tools* ride the wave | market refresh §1 |
| The standards clock is running: W3C "AI Agent Memory Interoperability" CG (Jun 3 2026) is the closest institutional neighbor; joining is free | market refresh §3.2 |
| Identity-for-agents (World AgentKit, Okta, Entra, Web Bot Auth) is consolidating fast but is **capital-intensive and complementary**, not PCP's entry point | market refresh §2 |
| Dead ends confirmed: Sovrin dissolved; EUDI ~24/27 states missing the Dec 2026 deadline (29% citizen adoption intent); x402 settlement reportedly −93% YTD; companions in a regulatory defensive crouch (xAI exited) | market refresh §2–3 |

**Constraint filter:** 1 developer, $0. Therefore: local-first product (no hosting), free distribution channels only, one wedge, and overclaim removal costs nothing but pays from day one.

---

## 1. The mark PCP can actually make

> **Own persona portability for the MCP ecosystem.** Be the tool + file format that moves a person's AI persona *out of* ChatGPT/Claude/Gemini, *through* any MCP client, and *back into* any platform — starting with the switching moment the import wars created.

Why this and not anything else:

1. **The gap is real and unowned.** Import = shipped growth lever (Claude, Gemini); export = withheld everywhere except Claude's docs; no structured re-importable persona format exists (market refresh §3.1). A negative search for "portable persona / personal API" startups came back clean (§3.2).
2. **Distribution is free and large.** npm + MCP official registry listing = $0, in front of the MCP ecosystem's 97M monthly SDK downloads. mem0's OpenMemory MCP proved dev-side local memory sharing is a category; the *consumer persona* version doesn't exist.
3. **Protocol fatigue is avoided by construction.** Ship as an MCP server + a file format, not as "a new protocol." Precedent: AGENTS.md was a simple file format that ended up in the Agentic AI Foundation — file formats can become standards at zero budget; protocol launches can't.
4. **The narrative tailwind is analyst-grade.** Activant (Aug 12 2026) already conceded "the labs internalize memory" and reframed memory as infrastructure; FOSS United's "AI Memory Arrived. User Ownership Did Not" names the exact gap PCP fills (market refresh §3.4).
5. **Every alternative beachhead is fact-checked dead or capital-gated:** national identity (EUDI slipping), agentic commerce (FIDO/Google/OpenAI coalitions), companions (regulatory crouch), enterprise agent identity (Okta/Microsoft/World), the Tor/ORAM production stack (2.3s first-use latency, gap analysis — keep as papers, not product).

**Positioning reframe (say this everywhere):** *"The open persona file + the MCP server that reads and writes it."* Not "Protocol v1.0 Stable." Protocol status is earned after the file format has users; the AGENTS.md path is the proof it's reachable.

---

## 2. The plan

### Phase 0 — Honesty pass (week 1; ~half a day)

**Fact-thesis:** the pre-launch assessment showed claims outrun code; that gap taxes every future post, submission, and registry listing.

- [ ] Site/deck/docs: "Protocol v1.0 Stable" → **"open persona file format, v0.x"** (the fix left unchecked since Feb 15).
- [ ] Publish or stop implying: adapter counts (src = 0 files — replace "43+ adapters" with "3 real importers, more by demand").
- [ ] Archive/demote the ~28 scaffold packages (README banner: "archived, see packages/{cli,mcp}") so the repo reads as one product, not vapor.
- [ ] Apply the stale-stats corrections table from the market refresh (§6) to `page.tsx` + deck (World 18M+, MCP/AAIF, A2A v1.0, EUDI miss, companion $48–50B, retire "70–80% churn").

**Mark made:** nothing new to explain away; first conversation with any skeptical dev starts clean.

### Phase 1 — Persona in: the file format (weeks 1–4)

**Fact-thesis:** import tools prove switching demand; ChatGPT's data export is a stable documented JSON dump; Claude is the only structured export. Parsing exports into *one open file* is days of work, not quarters.

- [ ] Build `@idiomark/cli` commands: `pcp import chatgpt|claude|gemini` → **`persona.pcp.json`** (+ human-readable `persona.md`).
  - ChatGPT: settings data export (JSON). Claude: memory export flow. Gemini: Takeout/paste path.
  - Schema: identity traits, voice/style samples, preferences, facts, memory summaries — each item **provenance-tagged** (source platform, date, confidence). Provenance is the differentiator nobody's format has; CogMem (EMNLP 2026) shows provenance-aware memory is where the research is heading.
- [ ] Publish the schema as a versioned spec doc (`spec/persona-file-v0.1.md`) — this is the protocol seed.
- [ ] Write fixtures + tolerance for export-format drift (risk §4).

**Mark made:** a gist-linkable artifact: "here's your ChatGPT memory as a file you own."

### Phase 2 — Persona anywhere: the MCP server (weeks 4–8)

**Fact-thesis:** MCP registry listing is free distribution into the largest agent ecosystem; the 2026-07-28 spec's extensions framework is the sanctioned hook; protocol fatigue punishes non-MCP-native launches.

- [ ] Finish `@idiomark/mcp` **Context mode only** (read-only persona tools: `get_persona`, `get_preferences`, `get_voice`) — it's 6 files today; Engine mode waits.
- [ ] Publish `@idiomark/mcp` to npm (fixes the 404 credibility gap with a *working* package) and list in the official MCP registry.
- [ ] Ensure it also works as an **OpenMemory-compatible** memory server — mem0 defined the dev-side pattern; interop beats competition (protocol-fatigue fact).
- [ ] `pcp.json` one-liner install docs (Claude Desktop, Cursor, VS Code, Gemini CLI — all first-class MCP clients per the AAIF announcement).

**Mark made:** installs. Leading metric: npm downloads + registry installs; star velocity on the HN launch in Phase 3.

### Phase 3 — Persona back in + the launch moment (weeks 8–12)

**Fact-thesis:** the funnel completes only if users can go *back into* platforms — and Gemini/Claude made that a paste/upload away. Big-lab memory announcements recur (Apr 29, Jun 4…); each one is a free news hook.

- [ ] `pcp export gemini-paste | claude-import | openai-instructions` — generators that emit exactly what each platform's import flow accepts.
- [ ] Launch: HN "Show HN: I owned my AI persona, so I made it a file format (MCP server included)". Tie to the next platform memory announcement, not a calendar date.
- [ ] Open a `persona-file` discussion in the **W3C AI Agent Memory Interoperability CG** (joining is free) with the schema as a concrete proposal — specs follow working code; PCP arrives with one.
- [ ] Start the **GDPR Art. 20 self-request campaign**: file portability requests against the big three for AI memory/profile data, document responses publicly. Cost: letters. Effect: evidence + press + a named regulatory tailwind no competitor is working (market refresh §3.3: no test case exists).

**Mark made:** the phrase "persona file" starts appearing in other people's threads; CG members reference the schema; a tech outlet covers the Art. 20 angle.

### Ongoing, $0 credibility track (parallel, ~2 hrs/week)

- [ ] **Paper:** diff `personality-unlearning-full-paper.md` against arXiv:2609.39882 (LLM Persona Unlearning, Sep 2026) — reposition to the user-owned/external-state framing that paper doesn't cover, cite arXiv:2609.30909 (agentic unlearning survey), submit to arXiv (free) targeting the USENIX/S&P/NDSS pipeline already scoped in `docs/research/paper-outline.md`.
- [ ] **Citations hygiene:** replace internal Feb-2026 arXiv refs with verified ones (arXiv:2503.23278, arXiv:2505.02279) before any external doc (market refresh §4.3).

### What NOT to do (each fact-based)

| Descope | Fact |
|---|---|
| Tor/VOPRF/ORAM in production | 2.3s first-use latency (gap analysis); keep as the academic moat, zero product cost |
| 30-package breadth, "43+ adapters" | adapters/src has 0 files; scaffold breadth is the credibility problem |
| Agentic commerce / payments | AP2→FIDO, ACP=OpenAI+Stripe, UCP=Google — coalition-owned; x402 settlement reportedly −93% YTD |
| Companion apps | FTC 6(b) open, 4-state disclosure laws, xAI exited the category |
| Enterprise agent identity / ZK | Okta, Microsoft, World, Cloudflare — capital-intensive; align later as complementary layer |
| Crystal token / economic layer | $0 budget can't run a token economy; WLD fell ~10% on its own $52.5M raise |
| Browser extension (now) | store-review friction with no distribution budget; it becomes Phase 4 once the file format wins |

### 6–12 month horizon (what "made a mark" means, then)

1. **Leading:** persona file in the W3C CG's conversation; MCP registry installs in the thousands; recurring spikes tracking platform memory announcements.
2. **Validation (the real win):** any major platform ships structured export or references an interchange format — the market moved because the tool existed.
3. **Only then:** monetization (hosted sync, team personas) and protocol formalization (AAIF/W3C donation path, AGENTS.md precedent). Not before pull exists — the budget fact forbids buying distribution, so pull must be earned by the artifact.

---

## 3. Sequence logic (why this order)

Honesty (Phase 0) is free and unblocks everything public. The file format (Phase 1) is the irreducible core — every later surface (MCP server, importers, extension, W3C proposal, paper) consumes it, so it's the only thing worth building first at 1 dev. The MCP server (Phase 2) is the cheapest possible distribution. The export generators + launch (Phase 3) spend the market's own news cycle, and the W3C/Art. 20 tracks convert that attention into institutional and regulatory position — the two moats that don't require money.

## 4. Top risks

| Risk | Fact base | Mitigation |
|---|---|---|
| Platform export formats churn | ChatGPT export is the primary input | version-tolerant parsers, pinned fixtures, fast-follow releases; CLI design anticipates drift |
| Claude-only structured export is goodwill-dependent | market refresh §3.1 | format works from flat-text dumps (ChatGPT path) as floor; Art. 20 campaign creates pressure for durable access |
| W3C CG absorbs portability without user-ownership | CG chartered Jun 2026 | participate from week 8 with a working reference implementation, not a position paper |
| Solo-dev bus factor | constraint | small surface (2 packages), public spec, `good first issue` parsers |
| Narrative collision ("yet another memory thing") | protocol-fatigue fact | always MCP-native + OpenMemory-compatible; never "a new protocol" in copy |
