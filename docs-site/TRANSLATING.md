# How to Help Translate PCP Docs 🌍

Thank you for helping make PCP Protocol accessible to developers worldwide!

## Quick Start

1. **Fork the repository**
   ```bash
   git clone https://github.com/YOUR_USERNAME/pcp-protocol.git
   cd pcp-protocol/docs-site
   ```

2. **Navigate to your language**
   ```bash
   cd i18n/[YOUR_LANGUAGE]/docusaurus-plugin-content-docs/current/
   ```

   Available languages:
   - `zh-Hans` - 简体中文 (Simplified Chinese)
   - `ja` - 日本語 (Japanese)
   - `ko` - 한국어 (Korean)
   - `es` - Español (Spanish)
   - `pt-BR` - Português (Brasil)
   - `fr` - Français (French)
   - `de` - Deutsch (German)

3. **Translate the markdown files**
   - Source files are in `docs/` (English)
   - Translate corresponding files in your language directory
   - Preserve all markdown formatting

4. **Test your changes**
   ```bash
   npm start
   # Visit http://localhost:3000/[YOUR_LANGUAGE_CODE]/
   ```

5. **Submit a Pull Request**
   ```bash
   git add .
   git commit -m "docs: translate [file] to [language]"
   git push
   ```

## Translation Guidelines

### ✅ Do

- **Keep technical terms in English**: PCP, adapter, projection, token, profile, etc.
- **Preserve code blocks**: Don't translate code examples or command-line snippets
- **Maintain markdown structure**: Keep headings, links, and formatting intact
- **Use natural language**: Translate as a developer would speak to another developer
- **Test locally**: Verify your translations render correctly before submitting

### ❌ Don't

- Don't translate function names, variables, or API endpoints
- Don't modify code blocks (except comments within code)
- Don't change link URLs
- Don't translate proper names (PCP, Claude, ChatGPT, etc.)

## Priority Files to Translate

Start with these high-impact files:

| Priority | File | Description |
|----------|-------|-------------|
| 1 | `intro.md` | Landing page content |
| 2 | `quickstart.md` | Getting started guide |
| 3 | `installation.md` | Setup instructions |
| 4 | `spec.md` | Core specification |
| 5 | `adapters.md` | Adapter framework |
| 6 | `cli.md` | CLI reference |

## Translation Status

| Language | Progress | Maintainer | Notes |
|----------|-----------|-------------|-------|
| 🇬🇧 简体中文 | 🌱 Just started | [Open to claim](https://github.com/pcp-protocol/pcp-protocol/issues/new?title=Translation+Coordinator%3A+Chinese) | |
| 🇯🇵 日本語 | 🌱 Just started | [Open to claim](https://github.com/pcp-protocol/pcp-protocol/issues/new?title=Translation+Coordinator%3A+Japanese) | |
| 🇰🇷 한국어 | 🌱 Just started | [Open to claim](https://github.com/pcp-protocol/pcp-protocol/issues/new?title=Translation+Coordinator%3A+Korean) | |
| 🇪🇸 Español | 🌱 Just started | [Open to claim](https://github.com/pcp-protocol/pcp-protocol/issues/new?title=Translation+Coordinator%3A+Spanish) | |
| 🇧🇷 Português (BR) | 🌱 Just started | [Open to claim](https://github.com/pcp-protocol/pcp-protocol/issues/new?title=Translation+Coordinator%3A+Portuguese) | |
| 🇫🇷 Français | 🌱 Just started | [Open to claim](https://github.com/pcp-protocol/pcp-protocol/issues/new?title=Translation+Coordinator%3A+French) | |
| 🇩🇪 Deutsch | 🌱 Just started | [Open to claim](https://github.com/pcp-protocol/pcp-protocol/issues/new?title=Translation+Coordinator%3A+German) | |

## Terminology Reference

| English | Keep as English | Translate |
|---------|-----------------|------------|
| PCP (Protocol) | ✅ Keep | - |
| adapter | ✅ Keep | - |
| projection | ✅ Keep | - |
| profile | ✅ Keep | - |
| token | ✅ Keep | - |
| Quick Start | - | ✅ Translate |
| Installation | - | ✅ Translate |
| Documentation | - | ✅ Translate |

## Adding a New Language

Want to translate PCP into a language not listed? Follow these steps:

1. **Add the locale to `docusaurus.config.js`:**
   ```javascript
   i18n: {
     defaultLocale: 'en',
     locales: ['en', 'zh-Hans', 'ja', 'ko', 'es', 'pt-BR', 'fr', 'de', 'YOUR_LOCALE'],
     localeConfigs: {
       'YOUR_LOCALE': { label: 'Your Language Label' },
     },
   },
   ```

2. **Generate translation structure:**
   ```bash
   npm run write-translations -- --locale YOUR_LOCALE
   ```

3. **Start translating!** Follow the Quick Start guide above.

## Getting Help

- **Translation Issues?** [Open an issue](https://github.com/pcp-protocol/pcp-protocol/issues/new)
- **Grammar/Stylist Questions?** Start a [Discussion](https://github.com/pcp-protocol/pcp-protocol/discussions)
- **Want to coordinate?** Volunteer as a Translation Coordinator for your language

## Recognition

All contributors will be credited in the [HALL OF FAME](https://pcp-protocol.dev/hall-of-fame).

Thank you for helping make PCP Protocol accessible to everyone! 🙏
