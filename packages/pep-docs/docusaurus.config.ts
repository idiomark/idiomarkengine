import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

const config: Config = {
  title: 'PCP Enhancement Proposals',
  tagline: 'PEPs - Protocol Evolution Proposals',
  favicon: 'img/favicon.ico',

  future: {
    v4: true,
  },

  url: 'https://peps.pcp.dev',
  baseUrl: '/',

  organizationName: 'pcp-protocol',
  projectName: 'pcp-protocol',

  onBrokenLinks: 'warn',

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  presets: [
    [
      'classic',
      {
        docs: {
          sidebarPath: './sidebars.ts',
          path: '../../docs/proposals',
          routeBasePath: '/',
          include: ['**/*.md', '**/*.mdx'],
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  themeConfig: {
    colorMode: {
      respectPrefersColorScheme: true,
    },
    navbar: {
      title: 'PCP PEPs',
      logo: {
        alt: 'PCP Logo',
        src: 'img/logo.svg',
      },
      items: [
        {
          type: 'docSidebar',
          sidebarId: 'pepsSidebar',
          position: 'left',
          label: 'Proposals',
        },
        {
          href: 'https://github.com/pcp-protocol/pcp-protocol/tree/main/docs/proposals',
          label: 'GitHub',
          position: 'right',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'PEPs',
          items: [
            { label: 'All Proposals', to: '/' },
            { label: 'README', to: '/README' },
          ],
        },
        {
          title: 'Related',
          items: [
            { label: 'Main Docs', href: 'http://localhost:3005' },
            { label: 'GitHub', href: 'https://github.com/pcp-protocol/pcp-protocol' },
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} PCP Protocol. Built with Docusaurus.`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
