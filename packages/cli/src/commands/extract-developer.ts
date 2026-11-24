import chalk from 'chalk'
import ora from 'ora'
import { writeFile } from 'fs/promises'
import { join } from 'path'
import {
  DeveloperBehaviorAnalyzer,
  type BehavioralAnalysisResult,
  type CodeSample
} from '@idiomark/core'
import { DeveloperExtractor, type DeveloperExtractionOptions } from '@idiomark/adapter-github'
import type { ExtractDeveloperOptions } from '../types'

export async function extractDeveloper(options: ExtractDeveloperOptions) {
  const {
    github,
    output = 'profile.idiomarkd.json',
    sampleSize = 100,
    extensions = ['.ts', '.tsx', '.js', '.jsx'],
    includeTests = true,
    verbose = false,
    token,
    username
  } = options

  console.log(chalk.cyan('\n✓ IdiomarkD Developer Behavior Extractor\n'))

  if (!github) {
    console.error(chalk.red('❌ Error: --github is required for developer extraction'))
    console.error(chalk.gray('   Example: idiomark extract:developer --github\n'))
    process.exit(1)
  }

  // Validate authentication
  if (!token) {
    console.error(chalk.red('❌ Error: GitHub token is required'))
    console.error(chalk.gray('   Set GITHUB_TOKEN environment variable or use --token option\n'))
    console.error(chalk.gray('   Get a token at: https://github.com/settings/tokens\n'))
    process.exit(1)
  }

  const auth = { token, username }

  console.log(chalk.cyan('📊 Extraction Configuration:'))
  console.log(chalk.gray('─'.repeat(40)))
  console.log(`  ${chalk.white('Platform:')}     ${chalk.cyan('GitHub')}`)
  console.log(`  ${chalk.white('Sample Size:')}  ${chalk.cyan(String(sampleSize))}`)
  console.log(`  ${chalk.white('Extensions:')}   ${chalk.cyan(extensions.join(', '))}`)
  console.log(`  ${chalk.white('Include Tests:')} ${chalk.cyan(includeTests ? 'Yes' : 'No')}`)
  console.log(`  ${chalk.white('Output:')}       ${chalk.cyan(output)}`)
  console.log(chalk.gray('─'.repeat(40)))

  // Initialize spinner
  const spinner = ora('Initializing extraction...').start()

  try {
    // Step 1: Fetch code samples from GitHub
    spinner.text = 'Fetching code samples from GitHub...'

    const extractor = new DeveloperExtractor(auth)

    const extractOptions: DeveloperExtractionOptions = {
      sampleSize,
      extensions,
      includeTests,
      repos: options.repos
    }

    const extractionResult = await extractor.fetchCodeSamples(extractOptions)

    spinner.succeed(chalk.green(`\n✅ Fetched ${extractionResult.samples.length} code samples`))

    if (verbose) {
      console.log(chalk.cyan('\n📁 Extraction Details:'))
      console.log(chalk.gray('─'.repeat(40)))
      console.log(`  ${chalk.white('Total Files:')}       ${chalk.cyan(String(extractionResult.metadata.totalFiles))}`)
      console.log(`  ${chalk.white('Analyzed Files:')}   ${chalk.cyan(String(extractionResult.metadata.analyzedFiles))}`)
      console.log(`  ${chalk.white('Skipped (Large):')}  ${chalk.cyan(String(extractionResult.metadata.skippedTooLarge))}`)
      console.log(`  ${chalk.white('Skipped (Wrong):')}  ${chalk.cyan(String(extractionResult.metadata.skippedWrongExtension))}`)
      console.log(`  ${chalk.white('Repositories:')}     ${chalk.cyan(extractionResult.metadata.repositories.join(', '))}`)
      console.log(`  ${chalk.white('Languages:')}        ${chalk.cyan(extractionResult.metadata.languages.join(', '))}`)
      console.log(chalk.gray('─'.repeat(40)))
    }

    if (extractionResult.samples.length === 0) {
      console.warn(chalk.yellow('\n⚠️  No code samples found. Cannot generate IdiomarkD profile.\n'))
      process.exit(0)
    }

    // Step 2: Analyze behavioral patterns
    spinner.text = 'Analyzing behavioral patterns...'
    spinner.start()

    const analyzer = new DeveloperBehaviorAnalyzer(extractionResult.samples)
    const analysisResult = await analyzer.analyze()

    spinner.succeed(chalk.green('\n✅ Behavioral analysis complete'))

    // Display analysis results
    console.log(chalk.cyan('\n🧠 Behavioral Analysis Results:'))
    console.log(chalk.gray('─'.repeat(40)))

    // Cognitive Style
    console.log(chalk.cyan('\n📚 Cognitive Style:'))
    console.log(chalk.gray('─'.repeat(40)))
    console.log(`  ${chalk.white('Problem Solving:')}       ${chalk.cyan(analysisResult.behavioral.cognitive_style.problem_solving)}`)
    console.log(`  ${chalk.white('Learning Style:')}        ${chalk.cyan(analysisResult.behavioral.cognitive_style.learning_style)}`)
    console.log(`  ${chalk.white('Documentation:')}         ${chalk.cyan(analysisResult.behavioral.cognitive_style.documentation_preference)}`)
    console.log(`  ${chalk.white('Confidence:')}            ${chalk.cyan(String(analysisResult.confidence.cognitive_style))}`)

    // Code Structure
    console.log(chalk.cyan('\n🏗️  Code Structure:'))
    console.log(chalk.gray('─'.repeat(40)))
    console.log(`  ${chalk.white('Functional Pref:')}      ${chalk.cyan(String(analysisResult.behavioral.code_structure.functional_preference))}`)
    console.log(`  ${chalk.white('Max Function Length:')}  ${chalk.cyan(String(analysisResult.behavioral.code_structure.max_function_length))}`)
    console.log(`  ${chalk.white('Complexity Tolerance:')} ${chalk.cyan(analysisResult.behavioral.code_structure.complexity_tolerance)}`)
    console.log(`  ${chalk.white('File Organization:')}   ${chalk.cyan(analysisResult.behavioral.code_structure.file_organization)}`)
    console.log(`  ${chalk.white('Confidence:')}            ${chalk.cyan(String(analysisResult.confidence.code_structure))}`)

    // Naming
    console.log(chalk.cyan('\n📝 Naming Conventions:'))
    console.log(chalk.gray('─'.repeat(40)))
    console.log(`  ${chalk.white('Philosophy:')}          ${chalk.cyan(analysisResult.behavioral.naming.philosophy)}`)
    console.log(`  ${chalk.white('Variables:')}           ${chalk.cyan(analysisResult.behavioral.naming.conventions.variables)}`)
    console.log(`  ${chalk.white('Types:')}               ${chalk.cyan(analysisResult.behavioral.naming.conventions.types)}`)
    console.log(`  ${chalk.white('Constants:')}           ${chalk.cyan(analysisResult.behavioral.naming.conventions.constants)}`)
    console.log(`  ${chalk.white('Files:')}               ${chalk.cyan(analysisResult.behavioral.naming.conventions.files)}`)
    console.log(`  ${chalk.white('Abbreviations:')}       ${chalk.cyan(analysisResult.behavioral.naming.abbreviations.slice(0, 5).join(', ') + (analysisResult.behavioral.naming.abbreviations.length > 5 ? '...' : ''))}`)
    console.log(`  ${chalk.white('Confidence:')}            ${chalk.cyan(String(analysisResult.confidence.naming))}`)

    // Error Handling
    console.log(chalk.cyan('\n⚠️  Error Handling:'))
    console.log(chalk.gray('─'.repeat(40)))
    console.log(`  ${chalk.white('Philosophy:')}          ${chalk.cyan(analysisResult.behavioral.error_handling.philosophy)}`)
    console.log(`  ${chalk.white('Fail Fast:')}           ${chalk.cyan(analysisResult.behavioral.error_handling.fail_fast ? 'Yes' : 'No')}`)
    console.log(`  ${chalk.white('Error Context:')}       ${chalk.cyan(analysisResult.behavioral.error_handling.error_context)}`)
    console.log(`  ${chalk.white('Logging Level:')}       ${chalk.cyan(analysisResult.behavioral.error_handling.logging_level)}`)
    console.log(`  ${chalk.white('Confidence:')}            ${chalk.cyan(String(analysisResult.confidence.error_handling))}`)

    // Testing
    console.log(chalk.cyan('\n🧪 Testing Approach:'))
    console.log(chalk.gray('─'.repeat(40)))
    console.log(`  ${chalk.white('Temperament:')}          ${chalk.cyan(analysisResult.behavioral.testing.temperament)}`)
    console.log(`  ${chalk.white('Coverage Target:')}      ${chalk.cyan(String(analysisResult.behavioral.testing.coverage_threshold))}`)
    console.log(`  ${chalk.white('Test Ext. Deps:')}     ${chalk.cyan(analysisResult.behavioral.testing.test_external_dependencies ? 'Yes' : 'No')}`)
    console.log(`  ${chalk.white('Mock Strategy:')}       ${chalk.cyan(analysisResult.behavioral.testing.mock_strategy)}`)
    console.log(`  ${chalk.white('Confidence:')}            ${chalk.cyan(String(analysisResult.confidence.testing))}`)

    // Code Review
    console.log(chalk.cyan('\n👥️  Code Review Style:'))
    console.log(chalk.gray('─'.repeat(40)))
    console.log(`  ${chalk.white('Style:')}               ${chalk.cyan(analysisResult.behavioral.code_review.style)}`)
    console.log(`  ${chalk.white('Focus Areas:')}        ${chalk.cyan(analysisResult.behavioral.code_review.focus_areas.slice(0, 3).join(', ') + (analysisResult.behavioral.code_review.focus_areas.length > 3 ? '...' : ''))}`)
    console.log(`  ${chalk.white('Nit Picks:')}           ${chalk.cyan(analysisResult.behavioral.code_review.nit_picks.slice(0, 3).join(', ') + (analysisResult.behavioral.code_review.nit_picks.length > 3 ? '...' : ''))}`)
    console.log(`  ${chalk.white('Confidence:')}            ${chalk.cyan(String(analysisResult.confidence.code_review))}`)

    // Overall confidence
    console.log(chalk.cyan('\n📊 Overall Confidence:'))
    console.log(chalk.gray('─'.repeat(40)))
    console.log(`  ${chalk.white('Overall:')}             ${chalk.cyan(String(analysisResult.confidence.overall))}`)
    console.log(chalk.gray('─'.repeat(40)))

    // Step 3: Generate IdiomarkD file
    spinner.text = 'Generating IdiomarkD file...'
    spinner.start()

    // Generate unique ID
    const id = `idiomarkd-${username || 'unknown'}-${Date.now()}`

    // Create IdiomarkD file
    const idiomarkdFile = {
      idiomark: '1.1.0',
      profile_type: 'developer' as const,
      id,
      metadata: {
        identity: {
          name: username || 'Unknown Developer',
          role: 'Developer'
        },
        created: new Date().toISOString(),
        updated: new Date().toISOString(),
        sources: extractionResult.metadata.repositories
      },
      behavioral: analysisResult.behavioral,
      ai_personality: {
        voice: {
          tone: {
            primary: 'professional_but_casual' as const,
            certainty: 'confident_with_edges' as const
          },
          formality: 0.6,
          humor: 0.4,
          sarcasm: 0.3,
          enthusiasm: 0.7,
          directness: 0.5
        },
        code_generation: {
          prefer_patterns_over_raw_code: true,
          include_explanations: 'selective' as const,
          comment_style: 'why_not_what' as const,
          docstring_preference: 'jsdoc' as const
        },
        interaction: {
          question_response_style: 'direct_with_options' as const,
          error_communication: 'explain_then_fix' as const,
          suggestion_openness: 'high_but_skeptical' as const
        }
      }
    }

    // Write IdiomarkD file
    const outputPath = join(process.cwd(), output)
    await writeFile(outputPath, JSON.stringify(idiomarkdFile, null, 2), 'utf-8')

    spinner.succeed(chalk.green(`\n✅ IdiomarkD file saved to ${output}`))

    console.log(chalk.cyan('\n📋 Summary:'))
    console.log(chalk.gray('─'.repeat(40)))
    console.log(`  ${chalk.white('Profile ID:')}     ${chalk.cyan(id)}`)
    console.log(`  ${chalk.white('Samples Used:')}   ${chalk.cyan(String(analysisResult.sampleCount))}`)
    console.log(`  ${chalk.white('Output File:')}    ${chalk.cyan(output)}`)
    console.log(`  ${chalk.white('Confidence:')}     ${chalk.cyan(String(analysisResult.confidence.overall))}`)
    console.log(chalk.gray('─'.repeat(40)))
    console.log(chalk.gray(`\n💡 Tip: Use ${chalk.cyan('`idiomark validate ' + output + '`')} to verify your IdiomarkD profile\n`))

  } catch (error) {
    spinner.fail(chalk.red('\n❌ Extraction failed\n'))
    console.error(chalk.red(`  ${(error as Error).message}\n`))

    if ((error as any).code === 'ENOTFOUND') {
      console.error(chalk.red('  User or repository not found\n'))
      console.error(chalk.gray('  Check your GitHub token and username\n'))
    } else if ((error as any).status === 401) {
      console.error(chalk.red('  GitHub authentication failed\n'))
      console.error(chalk.gray('  Check your GitHub token is valid\n'))
    }

    process.exit(1)
  }
}
