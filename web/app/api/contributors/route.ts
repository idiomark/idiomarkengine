import { NextRequest, NextResponse } from 'next/server'
import {
  ContributorsResponse,
  ContributorDetailResponse,
  ContributorQuery,
  CommunityStats,
  ActivityItem,
} from '@/lib/contributor-types'
import {
  getContributors,
  getContributorDetail,
  getAllContributors,
  getRecentActivity,
  clearCache,
  getLastCacheUpdate,
} from '@/lib/contributor-data'

// ============================================================================
// GET /api/contributors - Get all contributors with filtering
// ============================================================================

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const username = searchParams.get('username')
  const query: ContributorQuery = {
    sort: (searchParams.get('sort') as any) || 'score',
    tier: (searchParams.get('tier') as any) || 'all',
    time: (searchParams.get('time') as any) || 'all',
    search: searchParams.get('search') || undefined,
    limit: parseInt(searchParams.get('limit') || '50'),
    offset: parseInt(searchParams.get('offset') || '0'),
  }

  // If username is specified, return single contributor detail
  if (username) {
    const detail = await getContributorDetail(username)
    if (!detail) {
      return NextResponse.json({ error: 'Contributor not found' }, { status: 404 })
    }
    return NextResponse.json(detail)
  }

  // Otherwise return all contributors with query
  const data = await getContributors(query)
  return NextResponse.json(data)
}

// ============================================================================
// POST /api/contributors - Admin: Add/Update contributor (future)
// ============================================================================

export async function POST(request: NextRequest) {
  // Future: Allow admin to manually add contributors or award badges
  // For now, just return current data
  return GET(request)
}

// ============================================================================
// OPTIONS /api/contributors - CORS support
// ============================================================================

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  })
}
