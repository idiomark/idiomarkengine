// @ts-check

/** @type {import('@docusaurus/plugin-content-docs').SidebarsConfig} */
const sidebars = {
  pepsSidebar: [
    {
      type: 'category',
      label: 'Overview',
      collapsed: false,
      items: ['intro'],
    },
    {
      type: 'category',
      label: 'Standards Track',
      collapsed: false,
      items: [
        'pep-0000',
        'pep-0001',
        'pep-0002',
        'pep-0003',
      ],
    },
    {
      type: 'category',
      label: 'Resources',
      collapsed: true,
      items: [
        'template',
      ],
    },
  ],
};

export default sidebars;
