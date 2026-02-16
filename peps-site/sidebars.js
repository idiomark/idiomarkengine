// @ts-check

/** @type {import('@docusaurus/plugin-content-docs').SidebarsConfig} */
const sidebars = {
  pepsSidebar: [
    {
      type: 'doc',
      id: 'intro',
      label: 'Overview',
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
        'pep-0004',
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
