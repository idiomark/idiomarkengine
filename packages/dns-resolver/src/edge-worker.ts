/**
 * Cloudflare Worker for PCP Edge Consent Enforcement
 *
 * Deploy with: wrangler publish
 */

interface Env {
  // Cloudflare Workers KV for caching consent decisions
  PCP_CONSENT: KVNamespace
  // Cloudflare Workers KV for caching claim sets
  PCP_CLAIMS: KVNamespace
  // Origin orchestrator URL
  PCP_ORIGIN: string
}

/**
 * Main worker fetch handler
 */
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    try {
      const url = new URL(request.url)
      const path = url.pathname

      // Route: GET /claims/:entityId
      if (path.startsWith('/claims/')) {
        return handleClaimsRequest(request, env, url)
      }

      // Route: GET /health
      if (path === '/health') {
        return jsonResponse({ status: 'healthy', pop: cf?.colo ?? 'unknown' })
      }

      return jsonResponse({ error: 'Not found' }, 404)
    } catch (error) {
      return jsonResponse(
        {
          error: 'Internal server error',
          message: error instanceof Error ? error.message : 'Unknown error'
        },
        500
      )
    }
  }
}

/**
 * Handle claims request with edge caching and consent enforcement
 */
async function handleClaimsRequest(
  request: Request,
  env: Env,
  url: URL
): Promise<Response> {
  // Extract entity ID from path
  const entityId = url.pathname.split('/')[2]

  // Extract request context from headers
  const requester = request.headers.get('X-PCP-Requester') ?? 'unknown'
  const purpose = request.headers.get('X-PCP-Purpose') ?? 'general'
  const emergency = request.headers.get('X-PCP-Emergency') === 'true'

  if (!entityId) {
    return jsonResponse({ error: 'Missing entity ID' }, 400)
  }

  // Check cache first
  const cacheKey = `claims:${entityId}:${requester}:${purpose}:${emergency ? 'emergency' : 'normal'}`
  const cached = await env.PCP_CLAIMS.get(cacheKey, 'json')
  if (cached) {
    return jsonResponse(cached, 200, {
      'X-PCP-Cache': 'HIT',
      'X-PCP-Edge-PoP': cf?.colo ?? 'unknown'
    })
  }

  // Fetch consent decision from cache or evaluate
  const consentKey = `consent:${entityId}:${requester}:${purpose}`
  let consent = await env.PCP_CONSENT.get(consentKey, 'json')

  if (!consent) {
    // Fetch from origin
    const consentResponse = await fetch(`${env.PCP_ORIGIN}/consent/${entityId}`, {
      method: 'GET',
      headers: {
        'X-PCP-Requester': requester,
        'X-PCP-Purpose': purpose
      }
    })

    if (!consentResponse.ok) {
      return jsonResponse({ error: 'Failed to fetch consent policy' }, 502)
    }

    consent = await consentResponse.json()

    // Cache consent decision for 5 minutes
    await env.PCP_CONSENT.put(consentKey, JSON.stringify(consent), {
      expirationTtl: 300
    })
  }

  // If not allowed, return immediately
  if (!consent.allowed) {
    return jsonResponse(
      {
        entityId,
        allowed: false,
        reason: consent.reason ?? 'Access denied by consent policy'
      },
      403,
      {
        'X-PCP-Cache': 'MISS'
      }
    )
  }

  // Fetch claims from origin
  const claimsResponse = await fetch(`${env.PCP_ORIGIN}/claims/${entityId}`, {
    method: 'GET',
    headers: {
      'X-PCP-Requester': requester,
      'X-PCP-Purpose': purpose,
      'X-PCP-Emergency': emergency ? 'true' : 'false'
    }
  })

  if (!claimsResponse.ok) {
    return jsonResponse({ error: 'Failed to fetch claims' }, 502)
  }

  const fullClaims = await claimsResponse.json()

  // Filter claims based on consent
  const filteredClaims = filterClaimsAtEdge(fullClaims, consent)

  // Cache filtered claims for 5 minutes
  await env.PCP_CLAIMS.put(cacheKey, JSON.stringify(filteredClaims), {
    expirationTtl: 300
  })

  return jsonResponse(filteredClaims, 200, {
    'X-PCP-Cache': 'MISS',
    'X-PCP-Edge-PoP': cf?.colo ?? 'unknown',
    'Cache-Control': 'public, max-age=300'
  })
}

/**
 * Filter claims based on consent decision (edge-side)
 */
function filterClaimsAtEdge(
  fullClaims: Record<string, unknown>,
  consent: {
    allowedPeps: string[]
    allowedFields: Record<string, string[]>
  }
): Record<string, unknown> {
  const filtered: Record<string, unknown> = {
    entityId: fullClaims.entityId,
    version: fullClaims.version,
    filteredAt: new Date().toISOString(),
    claims: {},
    omittedFields: []
  }

  const claims = fullClaims.claims as Record<string, Record<string, unknown>>

  for (const pep of consent.allowedPeps) {
    if (claims[pep]) {
      const allowedFields = consent.allowedFields[pep] ?? []

      if (allowedFields.includes('*')) {
        filtered.claims[pep] = claims[pep]
      } else {
        filtered.claims[pep] = {}
        for (const field of allowedFields) {
          if (claims[pep][field] !== undefined) {
            filtered.claims[pep][field] = claims[pep][field]
          }
        }

        // Track omitted fields
        for (const field of Object.keys(claims[pep])) {
          if (!allowedFields.includes(field)) {
            filtered.omittedFields.push(`${pep}.${field}`)
          }
        }
      }
    }
  }

  return filtered
}

/**
 * Return JSON response
 */
function jsonResponse(
  data: unknown,
  status = 200,
  headers: Record<string, string> = {}
): Response {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...headers
    }
  })
}

/**
 * Cloudflare Pages Functions export
 */
export async function onRequest(context: { request: Request; env: Env }) {
  return fetch(context.request, context.env)
}
