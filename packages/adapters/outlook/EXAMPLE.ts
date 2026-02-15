/**
 * Outlook Adapter Example Usage
 *
 * This file demonstrates how to use the Outlook/Microsoft 365 adapter
 * to fetch data for personality analysis.
 */

import { OutlookAdapter, type OutlookFetchOptions } from './src/index'

// Example 1: Basic Usage
async function basicExample() {
  const adapter = new OutlookAdapter({
    accessToken: 'your-oauth2-access-token-here'
  })

  // Authenticate
  const isAuthenticated = await adapter.authenticate()
  if (!isAuthenticated) {
    console.error('Authentication failed')
    return
  }

  console.log('Authenticated successfully!')

  // Fetch data
  const data = await adapter.fetchData({
    limit: 100,
    startDate: new Date('2024-01-01'),
    endDate: new Date('2024-12-31')
  })

  console.log(`Fetched ${data.length} items`)
}

// Example 2: Fetch Only Sent Emails (for writing style analysis)
async function emailStyleExample() {
  const adapter = new OutlookAdapter({
    accessToken: 'your-oauth2-access-token-here'
  })

  await adapter.authenticate()

  const emails = await adapter.fetchSentEmails({
    limit: 200,
    startDate: new Date('2024-01-01'),
    endDate: new Date('2024-12-31')
  })

  // Analyze writing style
  let totalWords = 0
  let totalSentences = 0

  emails.forEach(email => {
    if (email.body?.content) {
      const text = email.body.contentType === 'html'
        ? stripHtml(email.body.content)
        : email.body.content

      totalWords += text.split(/\s+/).filter(w => w.length > 0).length
      totalSentences += text.split(/[.!?]+/).filter(s => s.trim().length > 0).length
    }
  })

  const avgWords = Math.round(totalWords / emails.length)
  const avgSentences = Math.round(totalSentences / emails.length)

  console.log(`Average words per email: ${avgWords}`)
  console.log(`Average sentences per email: ${avgSentences}`)
}

// Example 3: Calendar Organization Analysis
async function calendarExample() {
  const adapter = new OutlookAdapter({
    accessToken: 'your-oauth2-access-token-here'
  })

  await adapter.authenticate()

  const events = await adapter.fetchEvents({
    limit: 100,
    startDate: new Date('2024-01-01'),
    endDate: new Date('2024-12-31')
  })

  // Analyze meeting patterns
  const hourCounts: Record<number, number> = {}
  const dayCounts: Record<string, number> = {}

  events.forEach(event => {
    if (event.start?.dateTime && !event.isAllDay) {
      const start = new Date(event.start.dateTime)
      const hour = start.getHours()
      const day = start.toLocaleDateString('en-US', { weekday: 'long' })

      hourCounts[hour] = (hourCounts[hour] || 0) + 1
      dayCounts[day] = (dayCounts[day] || 0) + 1
    }
  })

  console.log('Meeting frequency by hour:', hourCounts)
  console.log('Meeting frequency by day:', dayCounts)
}

// Example 4: Task Management Analysis
async function taskExample() {
  const adapter = new OutlookAdapter({
    accessToken: 'your-oauth2-access-token-here'
  })

  await adapter.authenticate()

  const tasks = await adapter.fetchTasks({ limit: 100 })

  // Calculate completion rate
  const completed = tasks.filter(t => t.status === 'completed').length
  const rate = Math.round((completed / tasks.length) * 100)

  console.log(`Task completion rate: ${rate}%`)

  // Priority distribution
  const priorities: Record<string, number> = {}
  tasks.forEach(task => {
    const priority = task.importance || 'normal'
    priorities[priority] = (priorities[priority] || 0) + 1
  })

  console.log('Task priority distribution:', priorities)
}

// Example 5: Full Analysis with Personality Insights
async function fullAnalysisExample() {
  const adapter = new OutlookAdapter({
    accessToken: 'your-oauth2-access-token-here'
  })

  await adapter.authenticate()

  const options: OutlookFetchOptions = {
    limit: 500,
    startDate: new Date('2024-01-01'),
    endDate: new Date('2024-12-31'),
    includeReplies: true,
    includeSentEmails: true,
    includeReceivedEmails: true,
    includeCalendar: true,
    includeContacts: true,
    includeTasks: true,
    includeTodo: true,
    includeDrafts: false
  }

  const result = await adapter.extractRawText(options)

  console.log('=== Personality Insights ===')
  console.log(JSON.stringify(result.metadata.personalityInsights, null, 2))

  console.log('\n=== Sample Summary ===')
  console.log(`Total items: ${result.metadata.sampleSize}`)
  console.log(`Sources: ${result.metadata.sources.join(', ')}`)
  console.log(`Timeframe: ${result.metadata.timeframe.from} to ${result.metadata.timeframe.to}`)
}

// Example 6: Health Check and Metrics
async function healthCheckExample() {
  const adapter = new OutlookAdapter({
    accessToken: 'your-oauth2-access-token-here'
  })

  // Health check
  const health = await adapter.healthCheck()
  console.log('Health:', health)

  // Get metrics
  const metrics = adapter.getMetrics()
  console.log('Metrics:', metrics)
}

// Helper function to strip HTML
function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim()
}

// Example 7: Fetch Specific Data Types
async function specificDataExample() {
  const adapter = new OutlookAdapter({
    accessToken: 'your-oauth2-access-token-here'
  })

  await adapter.authenticate()

  // Fetch contacts
  const contacts = await adapter.fetchContacts({ limit: 200 })
  console.log(`Fetched ${contacts.length} contacts`)

  // Fetch inbox rules
  const rules = await adapter.fetchInboxRules()
  console.log(`Found ${rules.length} inbox rules`)

  // Fetch categories
  const categories = await adapter.fetchCategories()
  console.log(`Found ${categories.length} categories`)
}

// Run examples (uncomment to execute)
// basicExample()
// emailStyleExample()
// calendarExample()
// taskExample()
// fullAnalysisExample()
// healthCheckExample()
// specificDataExample()

export {
  basicExample,
  emailStyleExample,
  calendarExample,
  taskExample,
  fullAnalysisExample,
  healthCheckExample,
  specificDataExample
}
