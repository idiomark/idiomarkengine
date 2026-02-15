/**
 * PCP Chat Command
 *
 * Interactive chat with a personality from a PCP file
 */

import chalk from 'chalk'
import ora from 'ora'
import readline from 'readline'
import { PCPReader, loadPCPFile } from '@pcp/core'
import type { ChatOptions } from '../types'

export async function chat(options: ChatOptions) {
  const { file, provider, model, verbose, stream } = options

  console.log(chalk.cyan('\n🎭 PCP Chat\n'))

  const spinner = ora('Loading personality...').start()

  try {
    // Load PCP file
    const loadResult = await loadPCPFile(file, {
      validate: true,
      throwOnNotFound: true
    })

    spinner.succeed(chalk.green(`Loaded personality: ${chalk.bold(loadResult.file.metadata.entity?.name || loadResult.file.id)}\n`))

    // Create reader
    const reader = await PCPReader.fromFile(file, {
      provider: provider || 'anthropic',
      model: model || undefined,
      stream: stream !== false,
      apiKey: process.env.ANTHROPIC_API_KEY || process.env.OPENAI_API_KEY
    })

    // Display personality summary
    const summary = reader.getPersonalitySummary()
    console.log(chalk.cyan('📊 Personality Profile:'))
    console.log(chalk.gray('─'.repeat(40)))
    console.log(`  ${chalk.white('Tone:')}           ${summary.tone.primary}${summary.tone.secondary ? ` / ${summary.tone.secondary}` : ''} (${Math.round(summary.tone.confidence * 100)}%)`)
    console.log(`  ${chalk.white('Attributes:')}`)
    console.log(`    Formality:   ${chalk.gray(summary.attributes.formality.toFixed(2))}`)
    console.log(`    Humor:       ${chalk.gray(summary.attributes.humor.toFixed(2))}`)
    console.log(`    Enthusiasm:  ${chalk.gray(summary.attributes.enthusiasm.toFixed(2))}`)
    console.log(`    Directness:  ${chalk.gray(summary.attributes.directness.toFixed(2))}`)
    console.log(`  ${chalk.white('Domains:')}        ${summary.domains.map(d => d.name).join(', ')}`)
    console.log(`  ${chalk.white('Topics:')}         ${summary.topics.primary.join(', ')}`)
    console.log(chalk.gray('─'.repeat(40)))
    console.log(chalk.gray(`\n💡 Type ${chalk.bold('"exit"')} to quit, ${chalk.bold('"clear"')} to reset history\n`))

    // Set up readline interface
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    })

    // Chat loop
    const chatLoop = async () => {
      rl.question(chalk.cyan('You: '), async (input) => {
        const message = input.trim()

        if (message === 'exit' || message === 'quit') {
          console.log(chalk.gray('\n👋 Goodbye!\n'))
          rl.close()
          return
        }

        if (message === 'clear') {
          reader.clearHistory()
          console.log(chalk.gray('✂️  Conversation history cleared\n'))
          chatLoop()
          return
        }

        if (message === '') {
          chatLoop()
          return
        }

        // Generate response
        const responseSpinner = ora('Thinking...').start()

        try {
          const response = await reader.respond(message)

          responseSpinner.stop()

          // Display AI response
          const name = loadResult.file.metadata.entity?.name || 'AI'
          console.log(chalk.green(`\n${name}:`) + chalk.white(` ${response.content}\n`))

          // Add to history
          reader.addHistory({ role: 'user', content: message })
          reader.addHistory({ role: 'assistant', content: response.content })

          // Token usage info in verbose mode
          if (verbose && response.tokens) {
            console.log(chalk.gray(`  (tokens: ${response.tokens.input} in, ${response.tokens.output} out)\n`))
          }
        } catch (error) {
          responseSpinner.fail(chalk.red('Failed to generate response'))
          if (verbose) {
            console.error(error)
          }
        }

        chatLoop()
      })
    }

    // Start chat loop
    chatLoop()

  } catch (error: any) {
    spinner.fail(chalk.red('Failed to load PCP file'))
    console.error(chalk.red(error.message || error))

    if (error.code === 'ENOENT') {
      console.log(chalk.gray(`\n💡 PCP file not found at: ${chalk.bold(file)}`))
      console.log(chalk.gray(`   Create one with: ${chalk.bold('pcp extract --twitter -o ' + file)}\n`))
    }
  }
}

/**
 * Generate a single response without entering interactive mode
 */
export async function respond(options: ChatOptions & { message: string }) {
  const { file, provider, model, message, verbose } = options

  const spinner = ora('Loading personality...').start()

  try {
    const loadResult = await loadPCPFile(file, {
      validate: true,
      throwOnNotFound: true
    })

    spinner.text = 'Generating response...'

    const reader = await PCPReader.fromFile(file, {
      provider: provider || 'anthropic',
      model: model || undefined,
      apiKey: process.env.ANTHROPIC_API_KEY || process.env.OPENAI_API_KEY
    })

    const result = await reader.respond(message)

    spinner.stop()

    // Output just the response content for piping
    console.log(result.content)

    if (verbose) {
      console.error(chalk.gray(`\nModel: ${result.model}, Tokens: ${result.tokens?.input || 0}+${result.tokens?.output || 0}`))
    }

  } catch (error: any) {
    spinner.fail(chalk.red('Failed'))
    console.error(chalk.red(error.message || error))
    process.exit(1)
  }
}
