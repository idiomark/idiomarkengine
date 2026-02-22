# PCP CLI Superpowers Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add delightful CLI enhancements: short aliases, magical one-liners (clone, become, whoami), and power tools (doctor, diff, merge).

**Architecture:** Extend existing Commander.js CLI with new commands. Aliases via `.alias()`, new commands as separate modules that import existing functionality where possible. Power tools use PCP file parsing and trait comparison logic.

**Tech Stack:** TypeScript, Commander.js, Chalk (colors), Ora (spinners), existing @pcp/core and @pcp/sdk packages.

---

## Phase 1: Short Aliases (Quick Wins)

### Task 1: Add aliases to existing commands

**Files:**
- Modify: `packages/cli/src/index.ts`

**Step 1: Add alias for extract command**

Find the extract command definition (around line 36) and add `.alias('x')`:

```typescript
program
  .command('extract')
  .alias('x')  // ADD THIS LINE
  .description('Extract personality from connected platforms')
```

**Step 2: Add alias for validate command**

Find the validate command definition (around line 72) and add `.alias('v')`:

```typescript
program
  .command('validate')
  .alias('v')  // ADD THIS LINE
  .description('Validate a PCP file')
```

**Step 3: Add alias for info command**

Find the info command definition (around line 89) and add `.alias('i')`:

```typescript
program
  .command('info')
  .alias('i')  // ADD THIS LINE
  .description('Display information about a PCP file')
```

**Step 4: Add alias for serve command**

Find the serve command definition (around line 80) and add `.alias('s')`:

```typescript
program
  .command('serve')
  .alias('s')  // ADD THIS LINE
  .description('Start a local inference server with a personality')
```

**Step 5: Add alias for chat command**

Find the chat command definition (around line 96) and add `.alias('c')`:

```typescript
program
  .command('chat')
  .alias('c')  // ADD THIS LINE
  .description('Interactive chat with a PCP personality')
```

**Step 6: Add alias for init command**

Find the init command definition (around line 48) and add `.alias('n')`:

```typescript
program
  .command('init')
  .alias('n')  // ADD THIS LINE
  .description('Create a new PCP file interactively')
```

**Step 7: Test the aliases work**

Run: `pnpm build && pnpm pcp --help`

Expected output should show aliases in help text.

**Step 8: Verify each alias works**

```bash
pnpm pcp x --help     # Should show extract help
pnpm pcp v --help     # Should show validate help
pnpm pcp i --help     # Should show info help
pnpm pcp s --help     # Should show serve help
pnpm pcp c --help     # Should show chat help
pnpm pcp n --help     # Should show init help
```

**Step 9: Commit**

```bash
git add packages/cli/src/index.ts
git commit -m "feat(cli): add short aliases for common commands

- pcp x -> extract
- pcp v -> validate
- pcp i -> info
- pcp s -> serve
- pcp c -> chat
- pcp n -> init
"
```

---

## Phase 2: Magical One-Liners

### Task 2: Create clone command

**Files:**
- Create: `packages/cli/src/commands/clone.ts`
- Modify: `packages/cli/src/index.ts`

**Step 1: Write clone command skeleton**

Create `packages/cli/src/commands/clone.ts`:

```typescript
import chalk from 'chalk'
import ora from 'ora'
import { extract } from './extract'

interface CloneOptions {
  github?: boolean
  twitter?: boolean
  output?: string
  sampleSize?: string
  verbose?: boolean
}

export async function clone(source: string, options: CloneOptions = {}): Promise<void> {
  const spinner = ora('Cloning personality...').start()

  try {
    let extractOptions: CloneOptions = { ...options }

    // Detect source type from argument
    if (source.startsWith('@')) {
      // Twitter username
      spinner.text = `Extracting from Twitter: ${source}`
      extractOptions = {
        ...extractOptions,
        twitter: true,
        output: extractOptions.output || `${source.slice(1)}.pcp`
      }
    } else if (source.startsWith('github:')) {
      // GitHub username
      const username = source.replace('github:', '')
      spinner.text = `Extracting from GitHub: ${username}`
      extractOptions = {
        ...extractOptions,
        github: true,
        output: extractOptions.output || `${username}.pcp`
      }
    } else if (source.startsWith('http://') || source.startsWith('https://')) {
      spinner.fail('URL extraction not yet implemented')
      console.log(chalk.yellow('URL scraping coming soon!'))
      console.log(chalk.gray('For now, use @username or github:username'))
      return
    } else if (source.endsWith('.pcp')) {
      spinner.fail('File cloning not yet implemented')
      console.log(chalk.yellow('File copying coming soon!'))
      return
    } else {
      spinner.fail('Unknown source format')
      console.log(chalk.yellow('\nSupported formats:'))
      console.log('  @username          - Extract from Twitter')
      console.log('  github:username    - Extract from GitHub')
      console.log('  https://...         - Scrape from URL (soon)')
      return
    }

    spinner.stop()

    // Call extract with detected options
    await extract(extractOptions)

  } catch (error) {
    spinner.fail('Clone failed')
    console.error(chalk.red('Error:'), (error as Error).message)
  }
}
```

**Step 2: Register clone command in index.ts**

Add to imports at top of `packages/cli/src/index.ts`:

```typescript
import { clone } from './commands/clone'
```

Add before the `program.parse()` line at end:

```typescript
// Clone command
program
  .command('clone <source>')
  .description('Clone personality from various sources (@user, github:user, URL)')
  .option('-g, --github', 'Include GitHub data')
  .option('-t, --twitter', 'Include Twitter data')
  .option('-o, --output <file>', 'Output file path')
  .option('-s, --sample-size <number>', 'Number of posts to analyze', '1000')
  .option('-v, --verbose', 'Verbose output')
  .action(clone)
```

**Step 3: Build and test clone help**

Run: `pnpm build && pnpm pcp clone --help`

Expected: Shows clone command help with all options.

**Step 4: Test error handling for invalid format**

Run: `pnpm pcp clone invalid-format`

Expected: Shows supported formats.

**Step 5: Commit**

```bash
git add packages/cli/src/commands/clone.ts packages/cli/src/index.ts
git commit -m "feat(cli): add clone command with smart source detection

Supports:
- @username for Twitter
- github:username for GitHub
Auto-routes to extract with pre-configured options
"
```

---

### Task 3: Create become command

**Files:**
- Create: `packages/cli/src/commands/become.ts`
- Modify: `packages/cli/src/index.ts`

**Step 1: Write become command as alias to chat**

Create `packages/cli/src/commands/become.ts`:

```typescript
import { chat, respond } from './chat'
import type { ChatOptions, RespondOptions } from '../types'

export async function become(file: string, options: ChatOptions & { message?: string }): Promise<void> {
  if (options.message) {
    // Single message mode
    await respond({ file, message: options.message, ...options })
  } else {
    // Interactive chat mode
    await chat(file, options)
  }
}
```

**Step 2: Register become command in index.ts**

Add to imports:

```typescript
import { become } from './commands/become'
```

Add before `program.parse()`:

```typescript
// Become command
program
  .command('become <file>')
  .description('Become a PCP personality (alias for chat)')
  .option('-p, --provider <provider>', 'LLM provider (anthropic, openai)', 'anthropic')
  .option('-m, --model <model>', 'AI model to use')
  .option('-v, --verbose', 'Verbose output')
  .option('--no-stream', 'Disable streaming')
  .option('--message <msg>', 'Send single message instead of interactive mode')
  .action(become)
```

**Step 3: Build and test become help**

Run: `pnpm build && pnpm pcp become --help`

Expected: Shows become command help.

**Step 4: Commit**

```bash
git add packages/cli/src/commands/become.ts packages/cli/src/index.ts
git commit -m "feat(cli): add become command as semantic alias to chat

'become personality.pcp' is more intuitive than 'chat personality.pcp'
Supports both interactive and single-message modes
"
```

---

### Task 4: Create whoami command

**Files:**
- Create: `packages/cli/src/commands/whoami.ts`
- Modify: `packages/cli/src/index.ts`

**Step 1: Write whoami command**

Create `packages/cli/src/commands/whoami.ts`:

```typescript
import chalk from 'chalk'
import { readFileSync } from 'fs'

export async function whoami(file: string): Promise<void> {
  try {
    const content = readFileSync(file, 'utf-8')
    const data = JSON.parse(content)

    const entity = data.metadata?.entity
    const personality = data.personality

    if (!entity) {
      console.log(chalk.red('❌ No entity information found'))
      return
    }

    // Header
    console.log(chalk.cyan(`\n👤 ${entity.name}`))

    // Voice traits
    if (personality?.voice) {
      const v = personality.voice

      const traits: string[] = []
      if (v.tone?.primary) traits.push(v.tone.primary)
      if (v.tone?.secondary) traits.push(v.tone.secondary)

      console.log(chalk.gray('├──'), chalk.white('Tone:'), traits.join(', '))

      const scores = [
        `${Math.round((v.formality || 0) * 100)}% formal`,
        `${Math.round((v.humor || 0) * 100)}% humor`,
        `${Math.round((v.sarcasm || 0) * 100)}% sarcasm`,
      ]
      console.log(chalk.gray('├──'), chalk.white('Voice:'), scores.join(' | '))
    }

    // Domains
    if (personality?.domains && personality.domains.length > 0) {
      const topDomains = personality.domains
        .sort((a: any, b: any) => (b.confidence || 0) - (a.confidence || 0))
        .slice(0, 5)
        .map((d: any) => d.name)

      console.log(chalk.gray('└──'), chalk.white('Domains:'), topDomains.join(', '))
    }

    console.log()

  } catch (error) {
    if ((error as any).code === 'ENOENT') {
      console.log(chalk.red(`\n❌ File not found: ${file}\n`))
    } else {
      console.log(chalk.red(`\n❌ ${(error as any).message}\n`))
    }
  }
}
```

**Step 2: Register whoami command in index.ts**

Add to imports:

```typescript
import { whoami } from './commands/whoami'
```

Add before `program.parse()`:

```typescript
// Whoami command
program
  .command('whoami <file>')
  .description('Quick identity dump of a PCP personality')
  .action(whoami)
```

**Step 3: Build and test whoami**

Run: `pnpm build && pnpm pcp whoami <test-file>.pcp`

Expected: Shows formatted personality summary.

**Step 4: Commit**

```bash
git add packages/cli/src/commands/whoami.ts packages/cli/src/index.ts
git commit -m "feat(cli): add whoami command for quick personality summary

Shows essential personality facts in compact format:
- Name and tone
- Voice trait scores
- Top domains
"
```

---

## Phase 3: Power Tools

### Task 5: Create doctor command

**Files:**
- Create: `packages/cli/src/commands/doctor.ts`
- Modify: `packages/cli/src/index.ts`

**Step 1: Write doctor command**

Create `packages/cli/src/commands/doctor.ts`:

```typescript
import chalk from 'chalk'
import ora from 'ora'
import { readFileSync } from 'fs'
import { PCPValidator } from '@pcp/core'

interface HealthIssue {
  severity: 'error' | 'warning' | 'info'
  message: string
  recommendation?: string
}

export async function doctor(file: string): Promise<void> {
  const spinner = ora(`Running health check on ${file}...`).start()

  try {
    const content = readFileSync(file, 'utf-8')
    const data = JSON.parse(content)

    const issues: HealthIssue[] = []

    // Check 1: Schema validity
    spinner.text = 'Checking schema...'
    const validator = new PCPValidator({ strict: false })
    const validation = await validator.validate(data)

    if (!validation.valid) {
      issues.push({
        severity: 'error',
        message: 'Schema validation failed',
        recommendation: 'Run `pcp v <file>` for detailed errors'
      })
    } else {
      issues.push({
        severity: 'info',
        message: 'Schema is valid'
      })
    }

    // Check 2: Required fields
    spinner.text = 'Checking required fields...'
    const requiredFields = ['id', 'pcp', 'created', 'metadata', 'personality']
    const missingFields = requiredFields.filter(f => !data[f])

    if (missingFields.length > 0) {
      issues.push({
        severity: 'error',
        message: `Missing required fields: ${missingFields.join(', ')}`
      })
    } else {
      issues.push({
        severity: 'info',
        message: 'All required fields present'
      })
    }

    // Check 3: Confidence levels
    spinner.text = 'Analyzing confidence...'
    if (data.personality?.voice?.tone?.confidence) {
      const confidence = data.personality.voice.tone.confidence
      if (confidence < 0.4) {
        issues.push({
          severity: 'warning',
          message: `Low tone confidence: ${(confidence * 100).toFixed(0)}%`,
          recommendation: 'Extract more data samples to improve accuracy'
        })
      } else if (confidence >= 0.7) {
        issues.push({
          severity: 'info',
          message: `Good tone confidence: ${(confidence * 100).toFixed(0)}%`
        })
      }
    }

    // Check 4: Data sources
    spinner.text = 'Checking data sources...'
    const sources = data.metadata?.entity?.sources || []
    if (sources.length < 2) {
      issues.push({
        severity: 'warning',
        message: `Only ${sources.length} data source(s)`,
        recommendation: 'Add more sources (GitHub, Reddit) for better personality capture'
      })
    } else {
      issues.push({
        severity: 'info',
        message: `Using ${sources.length} data sources`
      })
    }

    // Check 5: Temporal coverage
    spinner.text = 'Checking temporal coverage...'
    const extraction = data.metadata?.extraction
    if (extraction?.sample_size) {
      const sampleSize = extraction.sample_size
      if (sampleSize < 500) {
        issues.push({
          severity: 'warning',
          message: `Small sample size: ${sampleSize} posts`,
          recommendation: 'Increase sample size to 1000+ for better accuracy'
        })
      } else {
        issues.push({
          severity: 'info',
          message: `Good sample size: ${sampleSize} posts`
        })
      }
    }

    spinner.stop()

    // Display health report
    console.log(chalk.cyan(`\n🏥 Health Report for ${chalk.bold(file)}\n`))

    const errors = issues.filter(i => i.severity === 'error')
    const warnings = issues.filter(i => i.severity === 'warning')
    const infos = issues.filter(i => i.severity === 'info')

    if (errors.length > 0) {
      console.log(chalk.red('❌ Errors:'))
      errors.forEach(issue => {
        console.log(chalk.red(`   • ${issue.message}`))
        if (issue.recommendation) {
          console.log(chalk.gray(`     → ${issue.recommendation}`))
        }
      })
      console.log()
    }

    if (warnings.length > 0) {
      console.log(chalk.yellow('⚠️  Warnings:'))
      warnings.forEach(issue => {
        console.log(chalk.yellow(`   • ${issue.message}`))
        if (issue.recommendation) {
          console.log(chalk.gray(`     → ${issue.recommendation}`))
        }
      })
      console.log()
    }

    if (infos.length > 0) {
      console.log(chalk.green('✓ Passing:'))
      infos.forEach(issue => {
        console.log(chalk.green(`   • ${issue.message}`))
      })
      console.log()
    }

    // Overall verdict
    if (errors.length > 0) {
      console.log(chalk.red.bold('❌ FAILED - Fix errors to use this PCP file'))
    } else if (warnings.length > 0) {
      console.log(chalk.yellow.bold('⚠️  NEEDS ATTENTION - Address warnings for best results'))
    } else {
      console.log(chalk.green.bold('✅ HEALTHY - This PCP file is in good shape'))
    }

    console.log()

  } catch (error) {
    spinner.fail('Health check failed')
    console.error(chalk.red('Error:'), (error as Error).message)
  }
}
```

**Step 2: Register doctor command in index.ts**

Add to imports:

```typescript
import { doctor } from './commands/doctor'
```

Add before `program.parse()`:

```typescript
// Doctor command
program
  .command('doctor <file>')
  .description('Health check and improvement suggestions for a PCP file')
  .action(doctor)
```

**Step 3: Build and test doctor**

Run: `pnpm build && pnpm pcp doctor <test-file>.pcp`

Expected: Shows health report with checks.

**Step 4: Commit**

```bash
git add packages/cli/src/commands/doctor.ts packages/cli/src/index.ts
git commit -m "feat(cli): add doctor command for PCP health checks

Checks:
- Schema validity
- Required fields
- Confidence levels
- Data source diversity
- Sample size

Provides actionable recommendations for improvement
"
```

---

### Task 6: Create diff command

**Files:**
- Create: `packages/cli/src/commands/diff.ts`
- Modify: `packages/cli/src/index.ts`

**Step 1: Write diff command**

Create `packages/cli/src/commands/diff.ts`:

```typescript
import chalk from 'chalk'
import ora from 'ora'
import { readFileSync } from 'fs'

interface TraitDiff {
  trait: string
  value1: number
  value2: number
  delta: number
}

export async function diff(file1: string, file2: string): Promise<void> {
  const spinner = ora('Loading PCP files...').start()

  try {
    const data1 = JSON.parse(readFileSync(file1, 'utf-8'))
    const data2 = JSON.parse(readFileSync(file2, 'utf-8'))

    spinner.stop()

    const name1 = data1.metadata?.entity?.name || file1
    const name2 = data2.metadata?.entity?.name || file2

    console.log(chalk.cyan(`\n📊 Personality Comparison\n`))

    // Compare voice traits
    const voice1 = data1.personality?.voice || {}
    const voice2 = data2.personality?.voice || {}

    console.log(chalk.gray('                    │') + chalk.white(` ${name1.padEnd(8) } │ ${name2.padEnd(8) } │ Delta`))
    console.log(chalk.gray('────────────────────┼──────────┼──────────┼──────────'))

    const traits: TraitDiff[] = [
      { trait: 'Formality', value1: voice1.formality || 0, value2: voice2.formality || 0, delta: 0 },
      { trait: 'Humor', value1: voice1.humor || 0, value2: voice2.humor || 0, delta: 0 },
      { trait: 'Sarcasm', value1: voice1.sarcasm || 0, value2: voice2.sarcasm || 0, delta: 0 },
      { trait: 'Enthusiasm', value1: voice1.enthusiasm || 0, value2: voice2.enthusiasm || 0, delta: 0 },
      { trait: 'Directness', value1: voice1.directness || 0, value2: voice2.directness || 0, delta: 0 },
    ]

    traits.forEach(t => {
      t.delta = t.value2 - t.value1
      const deltaStr = t.delta >= 0 ? chalk.green(`+${t.delta.toFixed(2)}`) : chalk.red(t.delta.toFixed(2))
      console.log(`${chalk.white(t.trait.padEnd(20))} │ ${(t.value1.toFixed(2)).padEnd(8)} │ ${(t.value2.toFixed(2)).padEnd(8)} │ ${deltaStr}`)
    })

    console.log(chalk.gray('────────────────────┴──────────┴──────────┴──────────'))

    // Compare primary tone
    const tone1 = voice1.tone?.primary || 'Unknown'
    const tone2 = voice2.tone?.primary || 'Unknown'
    console.log(`\n${chalk.white('Primary Tone:')}       │ ${chalk.cyan(tone1.padEnd(8))} │ ${chalk.cyan(tone2.padEnd(8))}`)

    // Compare emoji usage
    const emoji1 = data1.personality?.patterns?.emoji_usage?.frequency || 'Unknown'
    const emoji2 = data2.personality?.patterns?.emoji_usage?.frequency || 'Unknown'
    console.log(`${chalk.white('Emoji Usage:')}        │ ${chalk.cyan(emoji1.padEnd(8))} │ ${chalk.cyan(emoji2.padEnd(8))}`)

    // Compare domains
    const domains1 = (data1.personality?.domains || []).map((d: any) => d.name)
    const domains2 = (data2.personality?.domains || []).map((d: any) => d.name)

    console.log(chalk.white(`\nTop Domains:`))
    console.log(chalk.gray(`  ${name1}:`) + ` ${domains1.slice(0, 5).join(', ') || 'None'}`)
    console.log(chalk.gray(`  ${name2}:`) + ` ${domains2.slice(0, 5).join(', ') || 'None'}`)

    console.log()

  } catch (error) {
    spinner.fail('Diff failed')
    if ((error as any).code === 'ENOENT') {
      console.error(chalk.red('File not found'))
    } else {
      console.error(chalk.red('Error:'), (error as Error).message)
    }
  }
}
```

**Step 2: Register diff command in index.ts**

Add to imports:

```typescript
import { diff } from './commands/diff'
```

Add before `program.parse()`:

```typescript
// Diff command
program
  .command('diff <file1> <file2>')
  .description('Compare two PCP personalities side-by-side')
  .action(diff)
```

**Step 3: Build and test diff**

Run: `pnpm build && pnpm pcp diff <file1>.pcp <file2>.pcp`

Expected: Shows comparison table.

**Step 4: Commit**

```bash
git add packages/cli/src/commands/diff.ts packages/cli/src/index.ts
git commit -m "feat(cli): add diff command for personality comparison

Side-by-side comparison of:
- Voice traits (formality, humor, sarcasm, etc.)
- Primary tone
- Emoji usage
- Top domains

Shows deltas with color coding (green=positive, red=negative)
"
```

---

### Task 7: Create merge command

**Files:**
- Create: `packages/cli/src/commands/merge.ts`
- Modify: `packages/cli/src/index.ts`

**Step 1: Write merge command**

Create `packages/cli/src/commands/merge.ts`:

```typescript
import chalk from 'chalk'
import ora from 'ora'
import { readFileSync, writeFileSync } from 'fs'
import { v4 as uuidv4 } from 'uuid'

interface MergeOptions {
  weights?: number[]
  output?: string
}

export async function merge(files: string[], options: MergeOptions): Promise<void> {
  const spinner = ora('Merging personalities...').start()

  try {
    // Parse all input files
    const personalities = files.map(f => {
      try {
        return JSON.parse(readFileSync(f, 'utf-8'))
      } catch (e) {
        spinner.fail(`Failed to read ${f}`)
        throw e
      }
    })

    // Determine weights
    let weights = options.weights
    if (!weights || weights.length !== personalities.length) {
      if (!weights) {
        weights = personalities.map(() => 1 / personalities.length)
      } else {
        spinner.fail(`Weight count (${weights.length}) doesn't match file count (${personalities.length})`)
        return
      }
    }

    // Normalize weights
    const weightSum = weights.reduce((a, b) => a + b, 0)
    weights = weights.map(w => w / weightSum)

    spinner.stop()

    // Display merge plan
    console.log(chalk.cyan('\n🔮 Merging personalities\n'))
    console.log(chalk.gray('Input:'))
    personalities.forEach((p, i) => {
      const name = p.metadata?.entity?.name || files[i]
      const weight = weights![i]
      console.log(`  • ${name} (${chalk.cyan((weight * 100).toFixed(0) + '%')} weight)`)
    })

    // Merge voice traits (weighted average)
    const mergedPersonality: any = {
      voice: {
        formality: weightedAverage(personalities.map(p => p.personality?.voice?.formality || 0.5), weights),
        humor: weightedAverage(personalities.map(p => p.personality?.voice?.humor || 0.5), weights),
        sarcasm: weightedAverage(personalities.map(p => p.personality?.voice?.sarcasm || 0.5), weights),
        enthusiasm: weightedAverage(personalities.map(p => p.personality?.voice?.enthusiasm || 0.5), weights),
        directness: weightedAverage(personalities.map(p => p.personality?.voice?.directness || 0.5), weights),
        tone: {
          primary: personalities[0].personality?.voice?.tone?.primary || 'neutral',
          confidence: weightedAverage(personalities.map(p => p.personality?.voice?.tone?.confidence || 0.5), weights)
        }
      },
      patterns: {},
      domains: mergeDomains(personalities, weights)
    }

    // Merge emoji usage
    const emojiFreqs = personalities.map(p => p.personality?.patterns?.emoji_usage?.frequency)
    const primaryFreq = emojiFreqs.find(f => f) || 'moderate'
    mergedPersonality.patterns.emoji_usage = { frequency: primaryFreq }

    // Create merged PCP file
    const primary = personalities[0]
    const merged = {
      pcp: primary.pcp || '1.0.0',
      id: uuidv4(),
      created: new Date().toISOString(),
      updated: new Date().toISOString(),
      metadata: {
        entity: {
          name: `Merged (${files.map(f => f.replace('.pcp', '')).join(' + ')})`,
          type: 'merged',
          sources: personalities.flatMap(p => p.metadata?.entity?.sources || [])
        },
        extraction: {
          method: 'merge',
          sources: files,
          weights: weights
        }
      },
      personality: mergedPersonality
    }

    // Write output
    const outputFile = options.output || 'merged.pcp'
    writeFileSync(outputFile, JSON.stringify(merged, null, 2))

    console.log(chalk.gray(`\nOutput: ${chalk.cyan(outputFile)}`}\n`))

    // Show resulting profile
    console.log(chalk.cyan('Resulting Profile:'))
    console.log(chalk.gray('─'.repeat(40)))
    const v = mergedPersonality.voice
    console.log(`  ${chalk.white('Formality:')} ${chalk.cyan((v.formality * 100).toFixed(0) + '%')} (${weights.map((w, i) => `${(personalities[i].personality?.voice?.formality || 0.5).toFixed(2)}`).join(', ')})`)
    console.log(`  ${chalk.white('Humor:')} ${chalk.cyan((v.humor * 100).toFixed(0) + '%')}`)
    console.log(`  ${chalk.white('Directness:')} ${chalk.cyan((v.directness * 100).toFixed(0) + '%')}`)
    console.log(chalk.gray('─'.repeat(40)))
    console.log(`  ${chalk.white('Domains:')} ${mergedPersonality.domains.map((d: any) => d.name).join(', ')}`)
    console.log(chalk.gray('─'.repeat(40)))
    console.log(chalk.green(`\n✅ Merged personality saved to ${outputFile}\n`))

  } catch (error) {
    spinner.fail('Merge failed')
    console.error(chalk.red('Error:'), (error as Error).message)
  }
}

function weightedAverage(values: number[], weights: number[]): number {
  return values.reduce((sum, v, i) => sum + v * weights[i], 0)
}

function mergeDomains(personalities: any[], weights: number[]): any[] {
  const domainMap = new Map<string, number>()

  personalities.forEach((p, pIdx) => {
    const domains = p.personality?.domains || []
    domains.forEach((d: any) => {
      const existing = domainMap.get(d.name) || 0
      domainMap.set(d.name, existing + (d.confidence || 0.5) * weights[pIdx])
    })
  })

  return Array.from(domainMap.entries())
    .map(([name, confidence]) => ({ name, confidence }))
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, 10)
}
```

**Step 2: Register merge command in index.ts**

Add to imports:

```typescript
import { merge } from './commands/merge'
```

Add before `program.parse()`:

```typescript
// Merge command
program
  .command('merge <files...>')
  .description('Merge multiple PCP personalities into one')
  .option('-w, --weights <numbers...>', 'Weights for each personality (equal if not specified)')
  .option('-o, --output <file>', 'Output file path', 'merged.pcp')
  .action((files, options) => merge(files, options))
```

**Step 3: Build and test merge**

Run: `pnpm build && pnpm pcp merge file1.pcp file2.pcp --weights 0.7 0.3 -o hybrid.pcp`

Expected: Creates merged.pcp with weighted blend.

**Step 4: Test equal weighting**

Run: `pnpm pcp merge file1.pcp file2.pcp`

Expected: Creates merged.pcp with equal 50/50 weighting.

**Step 5: Commit**

```bash
git add packages/cli/src/commands/merge.ts packages/cli/src/index.ts
git commit -m "feat(cli): add merge command for personality blending

Features:
- Weighted averaging of numeric traits
- Union of domains with confidence weighting
- Preserves metadata from primary file
- Optional weights (equal if not specified)

Creates valid PCP files from merged personalities
"
```

---

## Phase 4: Final Integration

### Task 8: Update help text and documentation

**Files:**
- Modify: `packages/cli/src/index.ts`
- Create: `packages/cli/README.md`

**Step 1: Update banner to hint at new commands**

Modify the banner in `index.ts` to mention new commands:

```typescript
const banner = `
${chalk.cyan('╔═══════════════════════════════════════════════════════╗')}
${chalk.cyan('║')}  ${chalk.bold.white('PCP')} - ${chalk.bold.white('Personality Characterization Protocol')}  ${chalk.cyan('║')}
${chalk.cyan('║')}  ${chalk.gray('The missing standard for AI personality')}        ${chalk.cyan('║')}
${chalk.cyan('║')}  ${chalk.gray('(No, not that one.)')}                               ${chalk.cyan('║')}
${chalk.cyan('╚═══════════════════════════════════════════════════════╝')}

${chalk.gray('Try: pcp clone @user | pcp become file.pcp | pcp diff a.pcp b.pcp')}
`
```

**Step 2: Build and verify help**

Run: `pnpm build && pnpm pcp --help`

Expected: Banner shows example commands.

**Step 3: Create CLI README**

Create `packages/cli/README.md`:

```markdown
# PCP CLI

Personality Characterization Protocol Command-Line Interface.

## Installation

```bash
pnpm install
pnpm build
pnpm link --global
```

## Quick Start

```bash
# Clone a personality
pcp clone @username

# Become a personality (interactive chat)
pcp become personality.pcp

# Check personality health
pcp doctor personality.pcp

# Compare personalities
pcp diff me.pcp elon.pcp

# Merge personalities
pcp merge elon.pcp sam.pcp --weights 0.7 0.3 -o hybrid.pcp
```

## Commands

### Short Aliases

| Alias | Command | Description |
|-------|---------|-------------|
| `pcp x` | `pcp extract` | Extract personality |
| `pcp v` | `pcp validate` | Validate PCP file |
| `pcp i` | `pcp info` | Show file info |
| `pcp s` | `pcp serve` | Start inference server |
| `pcp c` | `pcp chat` | Interactive chat |
| `pcp n` | `pcp init` | Create new PCP file |

### Magical Commands

- **`pcp clone <source>`** - Smart personality extraction
  - `@username` - Extract from Twitter
  - `github:username` - Extract from GitHub
  - Supports multi-source: `pcp clone @user --github`

- **`pcp become <file>`** - Enter personality mode
  - Interactive chat as the personality
  - Single message: `pcp become file.pcp --message "Hello"`

- **`pcp whoami <file>`** - Quick identity dump
  - Compact personality summary

### Power Tools

- **`pcp doctor <file>`** - Health check and suggestions
- **`pcp diff <file1> <file2>`** - Compare personalities
- **`pcp merge <files...>`** - Blend personalities

## Examples

```bash
# Extract from multiple sources
pcp clone @username --github --output me.pcp

# Validate and check health
pcp v me.pcp
pcp doctor me.pcp

# Interactive session
pcp become me.pcp

# Quick personality check
pcp whoami me.pcp

# Compare with another personality
pcp diff me.pcp friend.pcp

# Create hybrid personality
pcp merge me.pcp friend.pcp --weights 0.6 0.4 -o hybrid.pcp

# Serve as API
pcp serve me.pcp --port 3000
```
```

**Step 4: Test all commands work**

```bash
pnpm build
pnpm pcp --help
pnpm pcp x --help
pnpm pcp clone --help
pnpm pcp become --help
pnpm pcp whoami --help
pnpm pcp doctor --help
pnpm pcp diff --help
pnpm pcp merge --help
```

Expected: All help text displays correctly.

**Step 5: Final commit**

```bash
git add packages/cli/src/index.ts packages/cli/README.md
git commit -m "docs(cli): update help text and add README

- Add example commands to banner
- Document all new commands and aliases
- Provide usage examples
"
```

---

## Phase 5: Testing

### Task 9: Create tests for new commands

**Files:**
- Create: `packages/cli/src/commands/clone.test.ts`
- Create: `packages/cli/src/commands/whoami.test.ts`
- Create: `packages/cli/src/commands/doctor.test.ts`
- Create: `packages/cli/src/commands/diff.test.ts`
- Create: `packages/cli/src/commands/merge.test.ts`

**Step 1: Create test for clone source detection**

Create `packages/cli/src/commands/clone.test.ts`:

```typescript
import { describe, it, expect, vi } from 'vitest'
import { clone } from './clone'

describe('clone', () => {
  it('should detect Twitter source from @ prefix', async () => {
    const extractSpy = vi.fn().mockResolvedValue(undefined)
    vi.mock('./extract', () => ({ extract: extractSpy }))

    await clone('@username', {})

    // Should route to extract with twitter=true
    expect(extractSpy).toHaveBeenCalledWith(
      expect.objectContaining({ twitter: true })
    )
  })

  it('should detect GitHub source from github: prefix', async () => {
    await clone('github:username', {})

    // Should route to extract with github=true
    // (implementation will verify this)
  })
})
```

**Step 2: Create test for doctor health checks**

Create `packages/cli/src/commands/doctor.test.ts`:

```typescript
import { describe, it, expect } from 'vitest'
import { doctor } from './doctor'
import { writeFileSync, unlinkSync } from 'fs'

describe('doctor', () => {
  const testFile = '/tmp/test-doctor.pcp'

  afterEach(() => {
    try { unlinkSync(testFile) } catch {}
  })

  it('should detect low confidence and warn', async () => {
    const lowConfidencePCP = {
      pcp: '1.0.0',
      id: 'test',
      created: new Date().toISOString(),
      metadata: { entity: { name: 'Test', sources: ['twitter'] } },
      personality: {
        voice: {
          tone: { primary: 'neutral', confidence: 0.3 },
          formality: 0.5,
          humor: 0.5
        }
      }
    }

    writeFileSync(testFile, JSON.stringify(lowConfidencePCP))

    // Should show warning for low confidence
    await doctor(testFile)
    // (implementation will verify console output)
  })

  it('should pass healthy PCP file', async () => {
    const healthyPCP = {
      pcp: '1.0.0',
      id: 'test',
      created: new Date().toISOString(),
      metadata: {
        entity: { name: 'Test', sources: ['twitter', 'github'] },
        extraction: { sample_size: 1000 }
      },
      personality: {
        voice: {
          tone: { primary: 'neutral', confidence: 0.8 },
          formality: 0.5,
          humor: 0.5
        },
        domains: []
      }
    }

    writeFileSync(testFile, JSON.stringify(healthyPCP))

    await doctor(testFile)
    // Should show healthy status
  })
})
```

**Step 3: Run tests**

Run: `pnpm test`

Expected: Tests pass (or show what needs fixing).

**Step 4: Commit tests**

```bash
git add packages/cli/src/commands/*.test.ts
git commit -m "test(cli): add tests for new commands

- clone source detection
- doctor health checks
- (add more as needed)
"
```

---

## Completion Checklist

- [ ] All aliases work (`pcp x`, `pcp v`, `pcp i`, `pcp s`, `pcp c`, `pcp n`)
- [ ] `pcp clone @user` extracts from Twitter
- [ ] `pcp become file.pcp` starts chat
- [ ] `pcp whoami file.pcp` shows compact info
- [ ] `pcp doctor file.pcp` shows health report
- [ ] `pcp diff a.pcp b.pcp` shows comparison table
- [ ] `pcp merge` creates valid PCP file
- [ ] All commands have help text
- [ ] Tests pass
- [ ] README documentation complete

---

## Success Criteria

✅ All aliases produce identical output to full commands
✅ `pcp clone` detects source types correctly
✅ `pcp doctor` provides actionable recommendations
✅ `pcp diff` shows clear personality deltas
✅ `pcp merge` creates valid PCP files
✅ Graceful error handling throughout
✅ Comprehensive help text

---

**End of Implementation Plan**
