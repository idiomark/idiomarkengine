#!/usr/bin/env node
/**
 * eval-corpus/corpus-prep.mjs — Phase 0 corpus prep for the idiomark eval paper.
 *
 * Extracts Jordan-authored prose documents from this repo, normalizes them, and
 * writes one UTF-8 markdown file per document into eval-corpus/corpus/ with
 * YAML front-matter (source, era, words, split). Also writes corpus-index.json.
 *
 * Deterministic: same repo state -> byte-identical output. No dependencies.
 *
 * Usage: node eval-corpus/corpus-prep.mjs
 *
 * Sources are REFERENCED, not copied — the normalized output re-derives from
 * the in-repo originals on every run. Eval plan ruling #1 (local-only, $0).
 */

import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { join, dirname, basename, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT_DIR = join(ROOT, "eval-corpus", "corpus");
const OUT_INDEX = join(ROOT, "eval-corpus", "corpus-index.json");

/** Document sources: directories of Jordan's authored prose (persona corpus). */
const SOURCES = [
  "docs/research",
  "docs-internal",
];

/** Files that carry no persona voice (boilerplate / reference lists). */
const EXCLUDE = new Set([
  "README.md",
  "idiomark-over-tor-bibliography.md", // citation list, not prose
]);

/** Deterministic extraction/held-out split: ~20% held-out, hashed on slug. */
function splitFor(slug) {
  let h = 0;
  for (const c of slug) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h % 5 === 0 ? "held-out" : "extraction";
}

function walk(dir, acc = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) walk(p, acc);
    else acc.push(p);
  }
  return acc;
}

/** Normalize markdown to eval-corpus body text. Deterministic, markdown-light. */
function normalize(raw) {
  let text = raw;
  text = text.replace(/^<!--[\s\S]*?-->\s*/gm, ""); // HTML comments
  text = text.replace(/```[\s\S]*?```/g, "");        // fenced code blocks
  text = text.replace(/`([^`\n]+)`/g, "$1");          // inline code ticks
  text = text.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, "$1"); // [text](url) -> text
  text = text.replace(/<https?:\/\/\S+>/g, "");       // bare autolinks
  text = text.replace(/https?:\/\/\S+/g, "");         // raw urls
  text = text.replace(/^(#{1,6})\s+/gm, "");          // heading markers (keep text)
  text = text.replace(/^[>\-*+]\s+/gm, "");           // list/quote markers
  text = text.replace(/[ \t]+$/gm, "");               // trailing space
  text = text.replace(/\n{3,}/g, "\n\n");             // collapse blank runs
  return text.trim();
}

function countWords(text) {
  const m = text.match(/[^\s]+/g);
  return m ? m.length : 0;
}

function eraFor(relPath) {
  const m = relPath.match(/(\d{4})-(\d{2})-\d{2}/);
  if (m) return `${m[1]}-${m[2]}`;
  const y = relPath.match(/(\d{4})/);
  return y ? y[1] : "unknown";
}

function slugFor(relPath) {
  return relPath
    .replace(/\.(md|markdown|txt)$/i, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();
}

mkdirSync(OUT_DIR, { recursive: true });

const docs = [];
for (const src of SOURCES) {
  const abs = join(ROOT, src);
  const files = walk(abs).filter((f) => /\.(md|markdown|txt)$/i.test(f));
  for (const f of files) {
    const rel = relative(ROOT, f).split(sep).join("/");
    if (EXCLUDE.has(basename(f))) continue;
    const raw = readFileSync(f, "utf8");
    const body = normalize(raw);
    const words = countWords(body);
    if (words < 50) continue; // stubs/pointers carry no voice
    const slug = slugFor(rel);
    docs.push({
      slug,
      source: rel,
      era: eraFor(rel),
      words,
      split: splitFor(slug),
    });
    const fm = [
      "---",
      `source: ${rel}`,
      `era: "${eraFor(rel)}"`,
      `words: ${words}`,
      `split: ${splitFor(slug)}`,
      `normalized_by: eval-corpus/corpus-prep.mjs`,
      "---",
      "",
    ].join("\n");
    writeFileSync(join(OUT_DIR, `${slug}.md`), fm + body + "\n", "utf8");
  }
}

docs.sort((a, b) => a.slug.localeCompare(b.slug));

const totals = {
  documents: docs.length,
  words: docs.reduce((n, d) => n + d.words, 0),
  extraction: docs.filter((d) => d.split === "extraction"),
  heldOut: docs.filter((d) => d.split === "held-out"),
};
const index = {
  generated_by: "eval-corpus/corpus-prep.mjs",
  sources: SOURCES,
  normalization: "strip code fences, comments, urls, list markers; collapse whitespace",
  documents: docs.length,
  words: totals.words,
  extraction: { documents: totals.extraction.length, words: totals.extraction.reduce((n, d) => n + d.words, 0) },
  held_out: { documents: totals.heldOut.length, words: totals.heldOut.reduce((n, d) => n + d.words, 0) },
  docs,
};
writeFileSync(OUT_INDEX, JSON.stringify(index, null, 2) + "\n", "utf8");

console.log(`corpus-prep: ${docs.length} documents, ${totals.words} words`);
console.log(`  extraction: ${index.extraction.documents} docs / ${index.extraction.words} words`);
console.log(`  held-out:   ${index.held_out.documents} docs / ${index.held_out.words} words`);
console.log(`  output: ${relative(ROOT, OUT_DIR)}/ + corpus-index.json`);
for (const d of docs) console.log(`  ${String(d.words).padStart(6)}  ${d.split.padEnd(10)} ${d.source}`);
