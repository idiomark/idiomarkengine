# PCP Protocol Documentation Site

This website is built using [Docusaurus](https://docusaurus.io/), a modern static website generator.

## Installation

```bash
pnpm install
```

## Local Development

```bash
pnpm start
```

This command starts a local development server and opens up a browser window. Most changes are reflected live without having to restart the server.

## Testing Translations

To view a specific locale:

```bash
pnpm start -- --locale zh-Hans
```

Available locales:
- `en` - English (default)
- `zh-Hans` - Simplified Chinese (简体中文)
- `ja` - Japanese (日本語)
- `ko` - Korean (한국어)
- `es` - Spanish (Español)
- `pt-BR` - Portuguese (Brasil)
- `fr` - French (Français)
- `de` - German (Deutsch)

## Translating Documentation

See [TRANSLATING.md](./TRANSLATING.md) for complete translation guidelines.

### Quick Translation Commands

```bash
# Initialize translation structure for a new locale
npm run write-translations -- --locale [LOCALE]

# Generate AI-assisted baseline translations (requires ANTHROPIC_API_KEY)
npm run translate:docs -- --locale=zh-Hans --file=intro.md

# Translate priority files
npm run translate:docs -- --locale=ja --all
```

## Build

```bash
pnpm build
```

This command generates static content into the `build` directory and can be served using any static contents hosting service.

## Deployment

Using SSH:

```bash
USE_SSH=true pnpm deploy
```

Not using SSH:

```bash
GIT_USER=<Your GitHub username> pnpm deploy
```

If you are using GitHub pages for hosting, this command is a convenient way to build the website and push to the `gh-pages` branch.
