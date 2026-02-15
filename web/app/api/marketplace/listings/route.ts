import { NextRequest, NextResponse } from 'next/server';
import { marketplaceStore } from '@/lib/marketplace-store';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const rarity = searchParams.get('rarity');
    const seller = searchParams.get('seller');
    const sort = searchParams.get('sort') || 'recent';

    let listings = await marketplaceStore.getListings();

    // Filtering
    if (category && category !== 'All') {
      listings = listings.filter(l => 
        l.sources.some(s => s.platform.toLowerCase() === category.toLowerCase())
      );
    }

    if (rarity) {
      listings = listings.filter(l => l.rarity === rarity);
    }

    if (seller) {
      listings = listings.filter(l => l.seller === seller);
    }

    // Sorting
    listings.sort((a, b) => {
      switch (sort) {
        case 'price_high':
          return (b.currentBid || b.basePrice) - (a.currentBid || a.basePrice);
        case 'price_low':
          return (a.currentBid || a.basePrice) - (b.currentBid || b.basePrice);
        case 'popular':
          return b.views - a.views;
        case 'recent':
        default:
          return b.listedAt.getTime() - a.listedAt.getTime();
      }
    });

    return NextResponse.json(listings);
  } catch (error) {
    console.error('Listings API error:', error);
    return NextResponse.json({ error: 'Failed to fetch listings' }, { status: 500 });
  }
}
