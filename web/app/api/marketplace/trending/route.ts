import { NextResponse } from 'next/server';
import { mockTrendingPersonalities } from '@/lib/marketplace-data';

export const dynamic = 'force-dynamic';

export async function GET() {
  // Simple pass-through for now, could be dynamic based on logs later
  return NextResponse.json(mockTrendingPersonalities);
}
