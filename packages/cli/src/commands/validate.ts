import chalk from 'chalk'
import ora from 'ora'
import { readFileSync } from 'fs'
import { PCPValidator } from '@pcp/core'
import type { ValidateOptions } from '../types'

export async function validate(file: string, options: ValidateOptions) {
  const { strict } = options

  console.log(chalk.cyan('\n✓ PCP Validator\n'))

  const spinner = ora(`Validating ${file}...`).start()

  try {
    // Read the file
    const content = readFileSync(file, 'utf-8')

    spinner.text = 'Parsing PCP file...'

    const data = JSON.parse(content)

    // Validate against schema
    const validator = new PCPValidator({ strict: strict || false })
    const result = await validator.validate(data)

    if (result.valid) {
      spinner.succeed(chalk.green(`\n✅ Valid PCP file\n`))

      console.log(chalk.cyan('📋 File Details:'))
      console.log(chalk.gray('─'.repeat(40)))
      console.log(`  ${chalk.white('Version:')}     ${result.version}`)
      console.log(`  ${chalk.white('Entity ID:')}   ${result.id}`)
      console.log(`  ${chalk.white('Created:')}     ${result.created}`)
      console.log(`  ${chalk.white('Sources:')}     ${result.sources.join(', ')}`)
      console.log(chalk.gray('─'.repeat(40)))
      console.log(chalk.gray(`\n✅ All checks passed!\n`))
    } else {
      spinner.fail(chalk.red('\n❌ Validation failed\n'))

      console.log(chalk.red('Errors found:'))
      console.log(chalk.gray('─'.repeat(40)))

      for (const error of result.errors) {
        console.log(`  ${chalk.red('•')} ${error.message}`)
        if (error.field) {
          console.log(`    ${chalk.gray(`Field: ${error.field}`)}`)
        }
      }

      console.log(chalk.gray('─'.repeat(40)))
      console.log(chalk.gray(`\n💡 Fix the errors and run validate again\n`))
    }

  } catch (error) {
    spinner.fail(chalk.red('\n❌ Validation failed\n'))

    if ((error as any).code === 'ENOENT') {
      console.log(chalk.red(`  File not found: ${file}\n`))
    } else if ((error as any).syntaxError) {
      console.log(chalk.red('  Invalid JSON syntax\n'))
      console.log(chalk.gray('  Run with --strict for detailed parsing info\n'))
    } else {
      console.log(chalk.red(`  ${(error as any).message}\n`))
    }
  }
}
