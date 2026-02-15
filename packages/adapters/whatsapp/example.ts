/**
 * Example usage of the WhatsApp Adapter
 *
 * This file demonstrates how to use the WhatsApp adapter
 * to extract personality-relevant data from WhatsApp chat exports.
 */

import { WhatsAppAdapter } from './src/index'

async function main() {
  // Example 1: Single chat export
  const singleAdapter = new WhatsAppAdapter({
    type: 'local-export',
    exportPath: './example-data/WhatsApp Chat with John Doe.txt'
  })

  console.log('Authenticating...')
  const authenticated = await singleAdapter.authenticate()
  console.log('Authenticated:', authenticated)

  if (authenticated) {
    // Get statistics
    const stats = await singleAdapter.getStatistics()
    console.log('Statistics:', stats)

    // Extract raw text for personality analysis
    const { rawContent, metadata } = await singleAdapter.extractRawText({
      limit: 100
    })

    console.log(`Extracted ${rawContent.length} messages`)
    console.log('Communication patterns:', metadata.communicationPatterns)
  }

  // Example 2: Multiple chat exports from directory
  const multiAdapter = new WhatsAppAdapter({
    type: 'local-export',
    exportPath: './example-data/whatsapp-exports/' // Directory with .txt files
  })

  await multiAdapter.authenticate()

  // Get all chats
  const chats = await multiAdapter.getChats()
  console.log(`Found ${chats.length} conversations`)

  // Get all contacts
  const contacts = await multiAdapter.getContacts()
  console.log(`Found ${contacts.length} contacts`)

  // Example 3: Date range filtering
  const threeMonthsAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)

  const content = await multiAdapter.fetchData({
    startDate: threeMonthsAgo,
    limit: 500
  })

  console.log(`Fetched ${content.length} messages from last 3 months`)

  // Example 4: Analyze communication patterns
  const myMessages = await multiAdapter.getMyMessages()
  console.log(`You sent ${myMessages.length} messages`)

  // Calculate active hours
  const hourlyActivity = new Map<number, number>()
  for (const msg of myMessages) {
    const hour = new Date(msg.timestamp).getHours()
    hourlyActivity.set(hour, (hourlyActivity.get(hour) || 0) + 1)
  }

  // Find most active hours
  const sortedHours = Array.from(hourlyActivity.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)

  console.log('Most active hours:', sortedHours.map(([hour, count]) => `${hour}:00 - ${count} messages`))

  // Health check
  const health = await multiAdapter.healthCheck()
  console.log('Adapter health:', health)

  // Clean up
  await multiAdapter.dispose()
}

// Run if executed directly
if (require.main === module) {
  main().catch(console.error)
}

export { main }
