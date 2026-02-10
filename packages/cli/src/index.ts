#!/usr/bin/env node

import { Command } from 'commander'
import chalk from 'chalk'
import { extract } from './commands/extract'
import { validate } from './commands/validate'
import { serve } from './commands/serve'
import { info } from './commands/info'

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

// Parse arguments
program.parse()
