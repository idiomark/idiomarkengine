#!/usr/bin/env node

/**
 * PCP Documentation Translation Helper
 *
 * This script helps translate PCP documentation using AI.
 * It generates baseline translations that can be reviewed by humans.
 *
 * Usage:
 *   npm run translate:docs -- --locale zh-Hans --file intro.md
 *   npm run translate:docs -- --locale ja
 *
 * Requirements:
 *   - API_KEY environment variable set (supports Anthropic, Claude, OpenAI, Google)
 *   - Source files in docs/ directory
 *   - Target locale initialized with write-translations
 *
 * API Options (set environment variable):
 *   - ANTHROPIC_API_KEY=sk-ant-xxx... (default: Anthropic)
 *   - CLAUDE_API_KEY=sk-xxx... (Claude)
 *   - OPENAI_API_KEY=sk-... (OpenAI)
 *   - GOOGLE_TRANSLATE_KEY=xxx (Google Translate)
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuration
const DOCS_DIR = path.join(__dirname, '../docs');
const I18N_DIR = path.join(__dirname, '../i18n');

// API Configuration - supports multiple providers
const API_BASE_URL = process.env.API_BASE_URL || 'https://api.anthropic.com';
const API_KEY = process.env.ANTHROPIC_API_KEY || process.env.CLAUDE_API_KEY || process.env.OPENAI_API_KEY || process.env.GOOGLE_TRANSLATE_KEY;

// Priority files to translate first
const PRIORITY_FILES = [
  'intro.md',
  'quickstart.md',
  'installation.md',
  'spec.md',
  'adapters.md',
  'cli.md',
];

/**
 * Parse command line arguments
 */
function parseArgs() {
  const args = process.argv.slice(2);
  const locale = args.find(arg => arg.startsWith('--locale='))?.split('=')[1];
  const file = args.find(arg => arg.startsWith('--file='))?.split('=')[1];
  const all = args.includes('--all');

  return { locale, file, all };
}

/**
 * Get list of markdown files to translate
 */
function getFilesToTranslate(targetFile) {
  if (targetFile) {
    return [targetFile];
  }

  // Return priority files first, then alphabetically
  const allFiles = fs.readdirSync(DOCS_DIR)
    .filter(f => f.endsWith('.md'))
    .sort();

  return allFiles;
}

/**
 * Extract translatable content from markdown
 * - Preserves code blocks
 * - Preserves links
 * - Extracts prose for translation
 */
function extractTranslatableContent(markdown) {
  const lines = markdown.split('\n');
  const result = {
    originalLines: [],
    codeBlocks: [],
    inCodeBlock: false,
  };

  for (const line of lines) {
    // Check if entering/leaving code block
    if (line.trim().startsWith('```')) {
      result.inCodeBlock = !result.inCodeBlock;
      result.codeBlocks.push(line);
      result.originalLines.push({ type: 'code', content: line });
      continue;
    }

    if (result.inCodeBlock) {
      result.codeBlocks.push(line);
      result.originalLines.push({ type: 'code', content: line });
      continue;
    }

    result.originalLines.push({ type: 'text', content: line });
  }

  return result;
}

/**
 * Reassemble markdown with translated content
 */
function reassembleMarkdown(parsed, translatedText) {
  const translatedLines = translatedText.split('\n');
  let textIndex = 0;

  return parsed.originalLines.map(line => {
    if (line.type === 'code') {
      return line.content;
    }
    return translatedLines[textIndex++] || line.content;
  }).join('\n');
}

/**
 * Translate markdown file using configured API
 */
async function translateMarkdown(content, locale, apiKey) {
  // Determine API endpoint and headers based on provider
  const isClaude = API_BASE_URL.includes('claude.') || API_BASE_URL.includes('anthropic');
  const isOpenAI = API_BASE_URL.includes('openai');
  const isGoogle = process.env.GOOGLE_TRANSLATE_KEY && apiKey === process.env.GOOGLE_TRANSLATE_KEY;

  const headers = {
    'Content-Type': 'application/json',
  };

  // Add appropriate authentication headers
  if (isClaude) {
    headers['x-api-key'] = apiKey;
    headers['anthropic-version'] = '2023-06-01';
  } else if (isOpenAI) {
    headers['Authorization'] = `Bearer ${apiKey}`;
  } else if (isGoogle) {
    // Google Translate uses different format
    headers['x-goog-api-key'] = apiKey;
  }

  const response = await fetch(`${API_BASE_URL}/v1/messages`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model: isClaude ? 'claude-sonnet-4-20250514' : 'gpt-4',
      max_tokens: 8192,
      system: `You are a technical translator translating developer documentation.

Translate the markdown content to target locale while following these rules:

CRITICAL RULES:
1. Technical terms MUST stay in English: PCP, adapter, projection, profile, token, CLI
2. NEVER translate code blocks (content between \`\`\`)
3. Preserve all markdown formatting: headings (#), links ([]()), code (\`), etc.
4. Translate naturally as a developer would speak to another developer
5. Keep API endpoints, function names, and variables in English

Target locale: ${locale}

Return ONLY the translated markdown content with no explanations.`,

      messages: [
        {
          role: 'user',
          content: `Translate this markdown to ${locale}:\n\n${content}`,
        },
      ],
    }),
  });

  const data = await response.json();
  return data.content[0].text;
}

/**
 * Main translation function
 */
async function translateFile(filename, locale) {
  const sourcePath = path.join(DOCS_DIR, filename);
  const targetPath = path.join(I18N_DIR, locale, 'docusaurus-plugin-content-docs', 'current', filename);

  // Check if source exists
  if (!fs.existsSync(sourcePath)) {
    console.error(`Source file not found: ${sourcePath}`);
    return false;
  }

  // Create target directory if needed
  const targetDir = path.dirname(targetPath);
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  // Read source content
  const content = fs.readFileSync(sourcePath, 'utf-8');

  // Get API key
  const apiKey = API_KEY;
  if (!apiKey) {
    console.error('No API key found. Set one of:');
    console.error('  - ANTHROPIC_API_KEY (Anthropic)');
    console.error('  - CLAUDE_API_KEY (Claude)');
    console.error('  - OPENAI_API_KEY (OpenAI)');
    console.error('  - GOOGLE_TRANSLATE_KEY (Google Translate)');
    console.error('');
    console.error('Set it with: export ANTHROPIC_API_KEY=your_key_here');
    return false;
  }

  console.log(`Translating ${filename} to ${locale}...`);

  try {
    // Translate
    const translated = await translateMarkdown(content, locale, apiKey);

    // Write target
    fs.writeFileSync(targetPath, translated, 'utf-8');
    console.log(`✅ Translated: ${filename} -> ${locale}/${filename}`);
    return true;
  } catch (error) {
    console.error(`❌ Error translating ${filename}:`, error.message);
    return false;
  }
}

/**
 * Main entry point
 */
async function main() {
  const { locale, file, all } = parseArgs();

  if (!locale) {
    console.error('Usage: npm run translate:docs -- --locale=<locale> [--file=<filename>] [--all]');
    console.error('');
    console.error('Available locales:');
    console.error('  en       - English (default)');
    console.error('  zh-Hans  - Simplified Chinese (简体中文)');
    console.error('  ja       - Japanese (日本語)');
    console.error('  ko       - Korean (한국어)');
    console.error('  es       - Spanish (Español)');
    console.error('  pt-BR    - Portuguese (Brasil)');
    console.error('  fr       - French (Français)');
    console.error('  de       - German (Deutsch)');
    process.exit(1);
  }

  const filesToTranslate = all ? PRIORITY_FILES : getFilesToTranslate(file);

  if (filesToTranslate.length === 0) {
    console.error('No files found to translate');
    process.exit(1);
  }

  console.log(`\n🌍 Translating ${filesToTranslate.length} file(s) to ${locale}\n`);

  let successCount = 0;
  let failCount = 0;

  for (const filename of filesToTranslate) {
    const success = await translateFile(filename, locale);
    if (success) {
      successCount++;
    } else {
      failCount++;
    }
  }

  console.log(`\n✅ Success: ${successCount} | ❌ Failed: ${failCount}`);
  console.log('\n⚠️  IMPORTANT: Review all translations before committing!');
  console.log('   AI-assisted translations are baselines that need human verification.\n');
}

main().catch(console.error);
