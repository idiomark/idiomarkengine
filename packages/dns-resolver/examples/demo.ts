/**
 * Idiomark DNS Resolver Demo
 *
 * Run with: npx tsx examples/demo.ts
 */

import { resolveIdiomark } from '../src/client.js'

async function main() {
  console.log('🔍 Idiomark DNS Resolver — Demo\n')

  // Example 1: AI writing assistant requesting personality data
  console.log('📝 Example 1: AI Writing Assistant')
  console.log('─'.repeat(50))
  const result1 = await resolveIdiomark('usr_abc123', {
    requester: 'claude.ai',
    purpose: 'creative_writing_ai'
  })

  console.log('Entity:', result1.resolution.entityId)
  console.log('DID:', result1.resolution.did)
  console.log('Version:', result1.resolution.version)
  console.log('Consent:', result1.consent.allowed ? '✅ ALLOWED' : '❌ DENIED')
  console.log('Allowed PEPs:', result1.consent.allowedPeps.join(', '))
  console.log('\nFiltered Claims:')
  console.log(JSON.stringify(result1.claims?.claims, null, 2))

  // Example 2: HR tool attempting to access personality data
  console.log('\n\n👔 Example 2: HR Tool (Denied)')
  console.log('─'.repeat(50))
  const result2 = await resolveIdiomark('usr_abc123', {
    requester: 'hr.tool.com',
    purpose: 'hr_and_hiring'
  })

  console.log('Requester:', result2.consent.requester ?? 'N/A')
  console.log('Consent:', result2.consent.allowed ? '✅ ALLOWED' : '❌ DENIED')
  console.log('Reason:', result2.consent.reason ?? 'N/A')

  // Example 3: Emergency override
  console.log('\n\n🚨 Example 3: Emergency Services')
  console.log('─'.repeat(50))
  const result3 = await resolveIdiomark('usr_abc123', {
    requester: 'emergency.services',
    purpose: 'emergency',
    emergency: true
  })

  console.log('Emergency Mode:', '🚨 ACTIVE')
  console.log('Consent:', result3.consent.allowed ? '✅ ALLOWED' : '❌ DENIED')
  console.log('Allowed PEPs:', result3.consent.allowedPeps.join(', '))
  console.log('Note: Health data (pep_h) accessible in emergency')

  // Example 4: Show performance metrics
  console.log('\n\n⚡ Example 4: Performance Metrics')
  console.log('─'.repeat(50))
  const start = Date.now()
  await resolveIdiomark('usr_abc123', {
    requester: 'claude.ai',
    purpose: 'creative_writing_ai',
    fetchClaims: false // Just DNS + consent
  })
  const dnsOnly = Date.now() - start

  const start2 = Date.now()
  await resolveIdiomark('usr_abc123', {
    requester: 'claude.ai',
    purpose: 'creative_writing_ai',
    fetchClaims: true
  })
  const full = Date.now() - start2

  console.log('DNS + Consent Only:', `${dnsOnly}ms`)
  console.log('Full Resolution (with claims):', `${full}ms`)
  console.log('\nTarget: p50 < 100ms (production with CDN edge)')

  console.log('\n\n✨ Demo complete!')
}

main().catch(console.error)
