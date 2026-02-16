// @ts-check
// PCP Enhancement Proposals (PEPs) Documentation Site

import {themes as prismThemes} from 'prism-react-renderer';

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'Ep: PEPs - PCP Enhancement Proposals',
  tagline: 'Developer proposals for extending the PCP Protocol',
  favicon: 'img/logo.svg',

  future: {
    v4: true,
  },

  url: 'https://pcp.sh',
  baseUrl: '/peps/',

  organizationName: 'pcp-protocol',
  projectName: 'pcp-protocol',

  onBrokenLinks: 'warn',
  markdown: {
    format: 'mdx',
    mermaid: true,
  },

  trailingSlash: false,

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          path: 'peps',
          routeBasePath: '/',
          sidebarPath: './sidebars.js',
          editUrl: 'https://github.com/pcp-protocol/pcp-protocol/tree/main/peps-site/',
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
        indexBlog: false,
        language: ['en'],
        highlightSearchTermsOnTargetPage: true,
      },
    ],
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      image: 'img/social-card.jpg',

      metadata: [
        {name: 'description', content: 'PCP Enhancement Proposals - Extensions to the Personality Characterization Protocol'},
        {name: 'theme-color', content: '#B8BFC6'},
      ],

      colorMode: {
        respectPrefersColorScheme: true,
      },

      navbar: {
        title: 'PEPs',
        logo: {
          alt: 'Ep - PCP Enhancement Proposals',
          src: 'img/logo.svg',
          height: 28,
        },
        items: [
          {
            to: '/overview',
            label: 'All PEPs',
            position: 'left',
          },
          {
            href: 'https://pcp.sh/docs/intro',
            label: 'PCP Docs',
            position: 'right',
          },
          {
            href: 'https://github.com/pcp-protocol/pcp-protocol',
            label: 'GitHub',
            position: 'right',
          },
        ],
      },

      footer: {
        style: 'dark',
        links: [
          {
            title: 'PCP Protocol',
            items: [
              {
                label: 'Documentation',
                href: 'https://pcp.sh/docs/intro',
              },
              {
                label: 'GitHub',
                href: 'https://github.com/pcp-protocol/pcp-protocol',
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

      docs: {
        sidebar: {
          hideable: true,
          autoCollapseCategories: true,
        },
      },
    }),
};

export default config;
