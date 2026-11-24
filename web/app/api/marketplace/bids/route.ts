import { NextRequest, NextResponse } from 'next/server';
import { marketplaceStore } from '@/lib/marketplace-store';
import type { Bid } from '@/lib/marketplace-types';

export const dynamic = 'force-dynamic';

// GET /api/marketplace/bids - Get bids for a listing or by user
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const listingId = searchParams.get('listingId');
    const userId = searchParams.get('userId');

    // Get bids from store
    const bids = await marketplaceStore.getBids();

    let filteredBids = bids;

    if (listingId) {
      filteredBids = bids.filter(b => b.listingId === listingId);
    }

    if (userId) {
      filteredBids = bids.filter(b => b.bidderId === userId);
    }

    // Transform dates
    const transformedBids = filteredBids.map(b => ({
      ...b,
      placedAt: b.placedAt instanceof Date ? b.placedAt.toISOString() : b.placedAt,
    }));

    return NextResponse.json(transformedBids);
  } catch (error) {
    console.error('Bids API error:', error);
    return NextResponse.json({ error: 'Failed to fetch bids' }, { status: 500 });
  }
}

// POST /api/marketplace/bids - Place a new bid
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { listingId, amount, bidder, bidderId, autoBid = false, maxAmount } = body;

    // Validate required fields
    if (!listingId || !amount || !bidder || !bidderId) {
      return NextResponse.json(
        { error: 'Missing required fields: listingId, amount, bidder, bidderId' },
        { status: 400 }
      );
    }

    // Get the listing
    const listing = await marketplaceStore.getListing(listingId);
    if (!listing) {
      return NextResponse.json({ error: 'Listing not found' }, { status: 404 });
    }

    // Check if auction is still active
    if (listing.type !== 'auction') {
      return NextResponse.json({ error: 'This listing is not an auction' }, { status: 400 });
    }

    if (listing.expiresAt && new Date(listing.expiresAt) < new Date()) {
      return NextResponse.json({ error: 'Auction has ended' }, { status: 400 });
    }

    // Check if bid is higher than current bid
    const currentBid = listing.currentBid || listing.basePrice;
    if (amount <= currentBid) {
      return NextResponse.json(
        { error: `Bid must be higher than current bid of ${currentBid} Idiomark` },
        { status: 400 }
      );
    }

    // Create the bid
    const bid: Bid = {
      id: `bid-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      listingId,
      bidder,
      bidderId,
      amount,
      placedAt: new Date(),
      status: 'active',
      autoBid,
      maxAmount: autoBid ? maxAmount : undefined,
    };

    // Save the bid
    await marketplaceStore.saveBid(bid);

    // Update the listing with new current bid
    const previousBids = await marketplaceStore.getBids();
    const listingBids = previousBids.filter(b => b.listingId === listingId && b.id !== bid.id);

    // Mark previous highest bid as outbid
    if (listingBids.length > 0) {
      const highestPrevious = listingBids.reduce((max, b) => b.amount > max.amount ? b : max);
      if (highestPrevious.status === 'active') {
        highestPrevious.status = 'outbid';
        await marketplaceStore.saveBid(highestPrevious);
      }
    }

    // Update listing
    listing.currentBid = amount;
    listing.bidCount = listingBids.length + 1;
    await marketplaceStore.saveListing(listing);

    return NextResponse.json({
      ...bid,
      placedAt: bid.placedAt.toISOString(),
    });
  } catch (error) {
    console.error('Place bid API error:', error);
    return NextResponse.json({ error: 'Failed to place bid' }, { status: 500 });
  }
}
