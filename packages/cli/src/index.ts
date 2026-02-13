#!/usr/bin/env node

import { Command } from 'commander'
import chalk from 'chalk'
import { extract } from './commands/extract'
import { extractDeveloper } from './commands/extract-developer'
import { validate } from './commands/validate'
import { serve } from './commands/serve'
import { info } from './commands/info'
import { chat, respond } from './commands/chat'
import { apply } from './commands/apply'
import { registerAdapterCommands } from './commands/adapter'
import { registerProjectionAdapterCommands } from './commands/projection-adapter'

const program = new Command()

// ASCII Art Banner
const banner = `
${chalk.cyan('╔═══════════════════════════════════════════════════════╗')}
${chalk.cyan('║')}  ${chalk.bold.white('PCP')} - ${chalk.bold.white('Personality Characterization Protocol')}  ${chalk.cyan('║')}
${chalk.cyan('║')}  ${chalk.gray('The missing standard for AI personality')}        ${chalk.cyan('║')}
${chalk.cyan('║')}  ${chalk.gray('(No, not that one.)')}                               ${chalk.cyan('║')}
${chalk.cyan('╚═══════════════════════════════════════════════════════╝')}
`

program
  .name('pcp')
  .description('Personality Characterization Protocol CLI')
  .version('1.0.0')
  .addHelpText('beforeAll', banner)

// Extract command
program
  .command('extract')
  .description('Extract personality from connected platforms')
  .option('-t, --twitter', 'Include Twitter data')
  .option('-g, --github', 'Include GitHub data')
  .option('-r, --reddit', 'Include Reddit data')
  .option('-o, --output <file>', 'Output file path', 'entity.pcp')
  .option('-s, --sample-size <number>', 'Number of posts to analyze', '1000')
  .option('-v, --verbose', 'Verbose output')
  .action(extract)

// Extract developer command (PCPD)
program
  .command('extract:developer')
  .description('Extract developer behavioral profile for PCPD')
  .option('-g, --github', 'Extract from GitHub (required)')
  .option('-o, --output <file>', 'Output PCPD file path', 'profile.pcpd.json')
  .option('-s, --sample-size <number>', 'Number of code samples to analyze', '100')
  .option('-e, --extensions <extensions...>', 'File extensions to include', ['.ts', '.tsx', '.js', '.jsx'])
  .option('--no-tests', 'Exclude test files')
  .option('-v, --verbose', 'Verbose output')
  .option('-t, --token <token>', 'GitHub authentication token')
  .option('-u, --username <username>', 'GitHub username')
  .option('-r, --repos <repos...>', 'Specific repositories to analyze')
  .action(extractDeveloper)

// Validate command
program
  .command('validate')
  .description('Validate a PCP file')
  .argument('<file>', 'PCP file to validate')
  .option('-s, --strict', 'Strict validation mode')
  .action(validate)

// Serve command
program
  .command('serve')
  .description('Start a local inference server with a personality')
  .argument('<file>', 'PCP file to serve')
  .option('-p, --port <number>', 'Port to listen on', '3000')
  .option('-m, --model <model>', 'AI model to use', 'gpt-4')
  .action(serve)

// Info command
program
  .command('info')
  .description('Display information about a PCP file')
  .argument('<file>', 'PCP file to inspect')
  .action(info)

// Chat command (interactive)
program
  .command('chat')
  .description('Interactive chat with a PCP personality')
  .argument('<file>', 'PCP file to load')
  .option('-p, --provider <provider>', 'LLM provider (anthropic, openai)', 'anthropic')
  .option('-m, --model <model>', 'AI model to use')
  .option('-v, --verbose', 'Verbose output')
  .option('--no-stream', 'Disable streaming')
  .action(chat)

// Respond command (single message)
program
  .command('respond')
  .description('Generate a single response from a PCP personality')
  .argument('<file>', 'PCP file to load')
  .argument('<message>', 'Message to respond to')
  .option('-p, --provider <provider>', 'LLM provider (anthropic, openai)', 'anthropic')
  .option('-m, --model <model>', 'AI model to use')
  .option('-v, --verbose', 'Verbose output')
  .action((file, message, options) => respond({ file, message, ...options }))

// Apply command
program
  .command('apply')
  .description('Apply a PCP personality to external systems (MCP, UCP, HTTP)')
  .argument('<file>', 'PCP file to apply')
  .option('-m, --mcp-server <name>', 'Start MCP server with personality')
  .option('--mcp-transport <stdio|http>', 'MCP transport method (default: stdio)', 'stdio')
  .option('--mcp-port <number>', 'Port for MCP HTTP transport')
  .option('-u, --ucp-merchant <id>', 'Generate UCP profile for merchant')
  .option('--ucp-business-name <name>', 'Business name for UCP profile')
  .option('-p, --http-port <number>', 'Start HTTP server on port')
  .option('--provider <anthropic|openai|auto>', 'LLM provider', 'auto')
  .option('--llm-model <model>', 'AI model to use')
  .action((file, opts) => apply({ file, ...opts }))

// Register adapter commands
registerAdapterCommands(program)

// Register projection adapter commands
registerProjectionAdapterCommands(program)

// Parse arguments
program.parse()
