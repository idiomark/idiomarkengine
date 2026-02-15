// @ts-check
// PCP Protocol - Docusaurus Configuration

import {themes as prismThemes} from 'prism-react-renderer';

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'PCP - Personality Characterization Protocol',
  tagline: 'The missing standard for AI personality',
  favicon: 'img/logo.svg',

  future: {
    v4: true,
  },

  url: 'https://pcp-protocol.dev',
  baseUrl: '/',

  organizationName: 'pcp-protocol',
  projectName: 'pcp-protocol',

  // Hardening: Warn on broken links (allow i18n builds to succeed)
  onBrokenLinks: 'warn',
  markdown: {
    format: 'mdx',
    mermaid: true,
    preprocessor: ({filePath, fileContent}) => {
      return fileContent;
    },
    mdx1Compat: {
      comments: true,
      admonitions: true,
      headingIds: true,
    },
    hooks: {
      onBrokenMarkdownLinks: 'warn',
    }
  },

  // Hardening: Add trailing slash for consistent URLs
  trailingSlash: false,

  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'zh-Hans', 'ja', 'ko', 'es', 'pt-BR', 'fr', 'de'],
    localeConfigs: {
      'en': { label: 'English' },
      'zh-Hans': { label: '简体中文' },
      'ja': { label: '日本語' },
      'ko': { label: '한국어' },
      'es': { label: 'Español' },
      'pt-BR': { label: 'Português (Brasil)' },
      'fr': { label: 'Français' },
      'de': { label: 'Deutsch' },
    },
  },

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          sidebarPath: './sidebars.js',
          editUrl: 'https://github.com/pcp-protocol/pcp-protocol/tree/main/docs-site/docs/',
          editCurrentVersion: true,
          showLastUpdateTime: true,
          showLastUpdateAuthor: true,
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      }),
    ],
  ],

  themes: [
    [
      require.resolve('@easyops-cn/docusaurus-search-local'),
      {
        hashed: true,
        indexDocs: true,
        indexBlog: true,
        indexPages: true,
        language: ['en'],
        highlightSearchTermsOnTargetPage: true,
        explicitSearchResultPath: true,
      },
    ],
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      image: 'img/docusaurus-social-card.jpg',

      // Announcement bar for v1.0 release
      announcementBar: {
        id: 'pcp_ticker',
        content: `
    <marquee behavior="scroll" direction="left" scrollamount="3" style="width: 100%;">
      <span style="margin-right: 60px;">🚀 PCP v1.0 Stable — 20+ Platform Adapters</span>
      <span style="margin-right: 60px;">⚡ Extract personality from Twitter, GitHub, Reddit & more</span>
      <span style="margin-right: 60px;">📦 TypeScript SDK with full type safety</span>
      <span style="margin-right: 60px;">🔄 Portable profiles across all AI systems</span>
      <span style="margin-right: 60px;">🛠️ CLI for quick extraction & chat</span>
      <span>📖 <a href="/docs/quickstart" style="color: inherit; text-decoration: underline;">Get Started in 5 Minutes</a></span>
    </marquee>
  `,
        backgroundColor: '#C9A86C',
        textColor: '#1a1a1a',
        isCloseable: true,
      },

      // Hardening: SEO metadata
      metadata: [
        {name: 'description', content: 'PCP - Personality Characterization Protocol. The missing standard for AI personality. Define, share, and use personality profiles across AI platforms.'},
        {name: 'keywords', content: 'PCP, AI, personality, protocol, Claude, ChatGPT, AI agents, prompt engineering, character system'},
        {name: 'author', content: 'PCP Protocol Contributors'},
        {name: 'theme-color', content: '#6366f1'},
        {property: 'og:type', content: 'website'},
        {property: 'og:site_name', content: 'PCP Protocol'},
        {property: 'og:image:width', content: '1200'},
        {property: 'og:image:height', content: '630'},
        {name: 'twitter:card', content: 'summary_large_image'},
      ],

      colorMode: {
        respectPrefersColorScheme: true,
      },
      navbar: {
        title: 'PCP Protocol',
        logo: {
          alt: 'PCP Logo',
          src: 'img/logo.svg',
        },
        items: [
          {
            type: 'dropdown',
            label: 'Docs',
            position: 'left',
            items: [
              {
                type: 'doc',
                docId: 'intro',
                label: '📚 Introduction',
              },
              {
                type: 'doc',
                docId: 'quickstart',
                label: 'Quick Start',
              },
              {
                type: 'doc',
                docId: 'installation',
                label: 'Installation',
              },
              {
                type: 'doc',
                docId: 'spec',
                label: '🔧 Specification',
              },
              {
                type: 'doc',
                docId: 'sdk',
                label: 'Core SDK',
              },
              {
                type: 'doc',
                docId: 'cli',
                label: 'CLI Reference',
              },
              {
                type: 'doc',
                docId: 'adapters/index',
                label: '🔌 Adapters',
              },
              {
                type: 'doc',
                docId: 'projectors',
                label: 'Projectors',
              },
              {
                type: 'doc',
                docId: 'contributing',
                label: '🤝 Contributing',
              },
              {
                type: 'doc',
                docId: 'roadmap',
                label: 'Roadmap',
              },
            ],
          },
          {
            type: 'dropdown',
            label: 'Whitepaper',
            position: 'left',
            items: [
              {
                type: 'doc',
                docId: 'whitepaper/v0/index',
                label: '📘 v0.0 (Genesis)',
              },
              {
                type: 'doc',
                docId: 'whitepaper/v1/index',
                label: '📘 v1.0 (Current) ⭐',
              },
              {
                type: 'doc',
                docId: 'whitepaper/v2/index',
                label: '📘 v2.0 (Vision)',
              },
              {
                type: 'doc',
                docId: 'whitepaper/peps/pep-0000',
                label: '🧩 PEP-0: PCP-Fun',
              },
              {
                type: 'doc',
                docId: 'whitepaper/peps/pep-0001',
                label: '🧩 PEP-1: PCPD',
              },
              {
                type: 'doc',
                docId: 'whitepaper/peps/pep-0002',
                label: '🧩 PEP-2: PCPH [Draft]',
              },
              {
                type: 'doc',
                docId: 'whitepaper/peps/pep-0003',
                label: '🧩 PEP-3: PCPA [Draft]',
              },
              {
                type: 'doc',
                docId: 'whitepaper/PROTOCOL-VERSIONING',
                label: '📋 Versioning Guide',
              },
            ],
          },
          {
            href: 'https://github.com/pcp-protocol/pcp-protocol',
            label: 'GitHub',
            position: 'left',
          },
          {
            type: 'localeDropdown',
            position: 'right',
          },
          {
            href: 'https://npmjs.com/package/@pcp/cli',
            label: 'npm',
            position: 'right',
          },
        ],
      },
      footer: {
        style: 'dark',
        links: [
          {
            title: 'Documentation',
            items: [
              {
                label: 'Quick Start',
                to: '/docs/quickstart',
              },
              {
                label: 'Specification',
                to: '/docs/spec',
              },
              {
                label: 'CLI Reference',
                to: '/docs/cli',
              },
            ],
          },
          {
            title: 'Community',
            items: [
              {
                label: 'GitHub',
                href: 'https://github.com/pcp-protocol/pcp-protocol',
              },
              {
                label: 'Contributing',
                to: '/docs/contributing',
              },
            ],
          },
          {
            title: 'More',
            items: [
              {
                label: 'Adapter Framework',
                to: '/docs/adapters',
              },
              {
                label: 'V2 Features',
                to: '/docs/v2-usage',
              },
              {
                label: 'Roadmap',
                to: '/docs/roadmap',
              },
            ],
          },
        ],
        copyright: `Copyright © ${new Date().getFullYear()} PCP Protocol Contributors. Built with 🤍 by people who think AI should sound like you.`,
      },
      prism: {
        theme: prismThemes.github,
        darkTheme: prismThemes.dracula,
        additionalLanguages: ['bash', 'typescript', 'javascript', 'json', 'yaml'],
      },
      codeBlock: {
        showLineNumbers: true,
      },
      docs: {
        sidebar: {
          hideable: true,
          autoCollapseCategories: true,
        },
      },
    }),
};

export default config;
