import { NextResponse } from 'next/server';
import { marketplaceStore } from '@/lib/marketplace-store';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const stats = await marketplaceStore.getStats();
    return NextResponse.json(stats);
  } catch (error) {
    console.error('Stats API error:', error);
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
  }
}
