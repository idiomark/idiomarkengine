# Eval Corpus Manifest — Phase 0 (2026-11-23)

Prepared per `2026-11-20-idiomark-eval-plan.md` §0 ruling #1 (local-only, Jordan's own
data; nothing leaves the private lane) and §6 Phase 0 (corpus prep, $0, offline).

## Where the persona corpus lives

The engine audit's "~74k words" figure resolves to two directories of Jordan-authored
prose in this repo (raw markdown counts, 2026-11-23):

| Source | Raw words | What it is |
|---|---|---|
| `docs/research/` | 52,373 | Jordan's papers and theses: idiomark-fluid-identity thesis, personality-unlearning paper (3 versions: full paper, blog post, outline), the over-Tor research paper sections (`sections/`, two overlapping draft lineages), paper outlines, one-pager |
| `docs-internal/` | 23,866 | Pitch decks + content (4 variants), partnership email templates, objection-handling doc, incorporation strategy, trademark filing instructions, 4 `plans/2026-02-22-*` partnership/defense workups (dated) |
| **Total** | **~76,000 raw** | matches the ~74k audit figure |

Ruled out as persona corpus:
- `profiles/` (1.9k words) — synthetic public-domain legend personas (Einstein etc.);
  future lineup *distractor* material at most, not Jordan's voice.
- `test-data/test-personality.idiomark` (67 words) — engine fixture, not prose.
- `packages/` — no prose corpus (only code + small fixtures; registry.json is data).
- `docs/internal/` (214k words) — ADRs, decision logs, session notes; heavily
  agent-co-authored mixed voice, not a clean single-person persona corpus. Excluded.
- `docs-site/`, `docs/` general docs — generated/spec/engine prose, mixed authorship.

## Normalization

`corpus-prep.mjs` (run: `node eval-corpus/corpus-prep.mjs`, zero deps, deterministic)
walks the two sources and writes one UTF-8 file per document to `corpus/` with YAML
front-matter (`source`, `era`, `words`, `split`). Normalization strips fenced code
blocks, HTML comments, URLs/autolinks, inline-code ticks, heading/list/quote markers,
and collapses whitespace. Files under 50 normalized words are dropped (stubs).
Excluded: `README.md`, `docs/research/idiomark-over-tor-bibliography.md` (citation list,
no voice).

## Actual output (2026-11-23 run)

- **38 documents, 59,269 normalized words** (vs ~76k raw — markdown scaffolding,
  code fences, URLs, and excluded files account for the delta).
- Split (deterministic slug-hash, ~20% target): extraction 33 docs / 50,594 words;
  held-out 5 docs / 8,675 words (~17% — doc-granularity split landed light on
  held-out; see Gaps).
- Machine-readable index: `corpus-index.json` (per-doc slug, source, era, words, split).
- Sources are **referenced, not copied** — rerunning re-derives everything from the
  in-repo originals; delete `corpus/` and rerun to regenerate byte-identical output.

Register mix: technical/policy prose (research sections), persuasive prose (pitch
decks, objection handling), correspondence (email templates), planning memos
(workups). Prompt battery should span these.

## Era metadata

Only `docs-internal/plans/*` carry filename dates (2026-02). Everything else is
`era: "unknown"` — dates live in document bodies, not filenames. Refine later if the
paper needs a temporal axis; not load-bearing for Phase 0.

## Gaps / decisions needed

1. **Held-out split granularity.** Doc-level hash split yields 5/38 docs (~17%) held
   out. If Phase 0 wants a strict 80/20, switch to paragraph-level splitting within
   large docs (script change, still deterministic) — or hand-pick the held-out docs
   and freeze them. Current split is a deterministic default, not a ruling.
2. **Two overlapping research-paper lineages** in `docs/research/sections/`
   (fluid-identity vs. personality-unlearning draft sets) share rewritten passages;
   near-duplicate content inflates extraction-side redundancy. Dedup or lineage
   choice is a Phase 0 decision (affects extraction, not held-out).
3. **docs/internal exclusion** is a judgment call (agent-co-authored voice). If the
   eval wants more volume, a hand-curated subset of session notes/Jordan-only prose
   could add corpus — requires Jordan's call, not automatic.
4. **Multi-register condition.** Email templates are template scaffolds ("Hi {name}")
   more than free prose; consider whether they stay in extraction or get a
   register tag for stratified sampling.
5. `era` mostly `unknown` (see above) — acceptable for Phase 0.
