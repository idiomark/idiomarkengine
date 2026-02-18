import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

const config: Config = {
  title: 'PCP Protocol Docs',
  tagline: 'Personality-Centric Protocol Documentation',
  favicon: 'img/favicon.ico',

  future: {
    v4: true,
  },

  url: 'https://docs.pcp.dev',
  baseUrl: '/',

  organizationName: 'pcp-protocol',
  projectName: 'pcp-protocol',

  onBrokenLinks: 'throw',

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
          path: '../../docs',
          routeBasePath: '/',
          include: ['**/*.md', '**/*.mdx'],
          exclude: ['**/proposals/**', '**/plans/**', '**/papers/**', '**/pcpd/**', '**/pcpg/**', '**/blog/**', '**/research/**', '**/publications/**', '**/auth/**'],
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
      title: 'PCP Protocol',
      logo: {
        alt: 'PCP Logo',
        src: 'img/logo.svg',
      },
      items: [
        {
          type: 'docSidebar',
          sidebarId: 'docsSidebar',
          position: 'left',
          label: 'Documentation',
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
          title: 'Docs',
          items: [
            { label: 'API Reference', to: '/API' },
            { label: 'Implementation Guide', to: '/IMPLEMENTATION-GUIDE' },
          ],
        },
        {
          title: 'Community',
          items: [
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
