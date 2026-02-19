// @ts-check
// PCP Protocol - Docusaurus Configuration

import {themes as prismThemes} from 'prism-react-renderer';

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'PCP',
  tagline: 'An open standard for portable AI personality',
  favicon: 'img/favicon.ico?v=2026-02-17-d',

  future: {
    v4: true,
  },

  url: 'https://pcp.sh',
  baseUrl: '/docs/',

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

  // i18n temporarily disabled - re-enable when content is stable
  // Original locales: ['en', 'zh-Hans', 'ja', 'ko', 'es', 'pt-BR', 'fr', 'de']
  // i18n folder preserved at ./i18n/ for future translation work
  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
    localeConfigs: {
      'en': { label: 'English' },
    },
  },

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          routeBasePath: '/',
          sidebarPath: './sidebars.js',
          editUrl: 'https://github.com/pcp-protocol/pcp-protocol/tree/main/docs-site/docs/',
          editCurrentVersion: true,
          showLastUpdateTime: true,
          showLastUpdateAuthor: true,
          // Exclude internal content from build
          exclude: [
            '**/plans/**',
            '**/research/**',
            '**/publications/**',
            '**/proposals/**',
            '**/*.internal.*',
          ],
        },
        blog: {
          path: './blog',
          routeBasePath: 'blog',
          blogTitle: 'PCP Blog',
          blogDescription: 'Updates and announcements from the PCP Protocol team',
          showReadingTime: true,
        },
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

      // SEO metadata
      metadata: [
        {name: 'description', content: 'PCP - Personality Characterization Protocol. The missing standard for AI personality. Define, share, and use personality profiles across AI platforms.'},
        {name: 'keywords', content: 'PCP, AI, personality, protocol, Claude, ChatGPT, AI agents, prompt engineering, character system'},
        {name: 'author', content: 'PCP Protocol Contributors'},
        {name: 'theme-color', content: '#C9A86C'},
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
        title: 'PCP',
        logo: {
          alt: 'PCP Logo',
          src: 'img/logo.png',
        },
        items: [
          {
            type: 'doc',
            docId: 'intro',
            label: 'Documentation',
            position: 'left',
          },
          {
            type: 'doc',
            docId: 'quickstart',
            label: 'Quick Start',
            position: 'left',
          },
          {
            to: '/blog',
            label: 'Blog',
            position: 'left',
          },
          {
            type: 'dropdown',
            label: 'Reference',
            position: 'left',
            items: [
              {
                type: 'doc',
                docId: 'spec',
                label: 'Specification',
              },
              {
                type: 'doc',
                docId: 'sdk',
                label: 'SDK',
              },
              {
                type: 'doc',
                docId: 'cli',
                label: 'CLI',
              },
              {
                type: 'doc',
                docId: 'adapters/index',
                label: 'Adapters',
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
                docId: 'whitepaper/v1/index',
                label: 'Version 1.0',
              },
              {
                type: 'doc',
                docId: 'whitepaper/v0/index',
                label: 'Version 0.0',
              },
              {
                type: 'doc',
                docId: 'whitepaper/v2/index',
                label: 'Version 2.0 (Draft)',
              },
            ],
          },
          {
            type: 'dropdown',
            label: 'Extensions',
            position: 'left',
            items: [
              {
                type: 'doc',
                docId: 'whitepaper/peps/pep-0000',
                label: 'PCP-Fun',
              },
              {
                type: 'doc',
                docId: 'whitepaper/peps/pep-0001',
                label: 'PCPD',
              },
              {
                type: 'doc',
                docId: 'whitepaper/peps/pep-0002',
                label: 'PCPH (Draft)',
              },
              {
                type: 'doc',
                docId: 'whitepaper/peps/pep-0003',
                label: 'PCPA (Draft)',
              },
            ],
          },
          {
            href: 'https://github.com/pcp-protocol/pcp-protocol',
            label: 'GitHub',
            position: 'right',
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
                to: '/quickstart',
              },
              {
                label: 'Specification',
                to: '/spec',
              },
              {
                label: 'CLI Reference',
                to: '/cli',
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
                to: '/contributing',
              },
            ],
          },
          {
            title: 'More',
            items: [
              {
                label: 'Adapter Framework',
                to: '/adapters',
              },
              {
                label: 'V2 Features',
                to: '/v2-usage',
              },
              {
                label: 'Roadmap',
                to: '/roadmap',
              },
            ],
          },
        ],
        copyright: `© ${new Date().getFullYear()} PCP Protocol`,
      },
      prism: {
        theme: prismThemes.vsLight,
        darkTheme: prismThemes.vsDark,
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
