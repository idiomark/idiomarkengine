# Security Policy

## Supported versions

The `master` branch is the only supported version. Security fixes land on
`master` and ship via [GitHub releases](https://github.com/idiomark/idiomarkengine/releases).

## Reporting a vulnerability

**Preferred: GitHub private vulnerability reporting** — use
[Report a vulnerability](https://github.com/idiomark/idiomarkengine/security/advisories/new)
to submit privately. Reports stay private; credit is opt-in.

**Fallback: email** `info@idiomark.org` with `[security]` in the subject.

Please do **not** open a public issue for a security report.

## Scope

- The published npm packages under the `@idiomark` scope
- The workspace packages and CLI in this repository
- The docs/site surfaces (idiomark.org, docs.idiomark.org) where they consume this repo

`archive/` holds preserved historical carve code that is **not shipped**. Reports
affecting only `archive/` are treated as low priority and may be closed as
not-applicable.

## Dependency security

Dependabot security updates are enabled (`.github/dependabot.yml`, weekly) and
vulnerable transitive ranges are pinned via `pnpm.overrides` in the root
manifest.
