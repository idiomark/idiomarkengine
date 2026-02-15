const fs = require('fs');
const path = require('path');

const adaptersDir = path.join(__dirname, '../../packages/adapters');
const docsDir = path.join(__dirname, '../docs/adapters');

// Ensure docs directory exists
if (!fs.existsSync(docsDir)) {
    fs.mkdirSync(docsDir, { recursive: true });
}

// Get all adapter directories
const adapters = fs.readdirSync(adaptersDir).filter(file => {
    return fs.statSync(path.join(adaptersDir, file)).isDirectory();
});

console.log(`Found ${adapters.length} adapters in source.`);
let count = 0;

adapters.forEach(adapter => {
    const readmePath = path.join(adaptersDir, adapter, 'README.md');
    
    // Check if README exists
    if (!fs.existsSync(readmePath)) {
        // Create a stub if no README exists but it's listed
        const stubContent = `# ${adapter.charAt(0).toUpperCase() + adapter.slice(1)} Adapter\n\nDocumentation coming soon via auto-sync. Check the [source code](https://github.com/pcp-protocol/pcp-protocol/tree/main/packages/adapters/${adapter}).`;
        fs.writeFileSync(path.join(docsDir, `${adapter}.md`), stubContent);
        console.log(`Created stub for ${adapter}`);
        count++;
        return;
    }

    // Read and transform content for Docusaurus frontmatter
    let content = fs.readFileSync(readmePath, 'utf8');
    
    // Add frontmatter if missing
    if (!content.startsWith('---')) {
        const title = adapter.charAt(0).toUpperCase() + adapter.slice(1);
        content = `---
title: ${title}
sidebar_label: ${title}
---

${content}`;
    }

    fs.writeFileSync(path.join(docsDir, `${adapter}.md`), content);
    console.log(`Synced ${adapter}`);
    count++;
});

console.log(`Successfully synced ${count} adapter documentation files.`);
