import { NextRequest, NextResponse } from 'next/server';
import { marketplaceStore } from '@/lib/marketplace-store';

export const dynamic = 'force-dynamic';

// Map platforms to categories
const PLATFORM_CATEGORIES: Record<string, string[]> = {
  social: ['twitter', 'linkedin', 'instagram', 'facebook', 'reddit', 'discord'],
  dev: ['github', 'stackoverflow', 'gitlab', 'bitbucket', 'codepen', 'arxiv'],
  finance: ['coinbase', 'binance', 'uniswap'],  // Finance-related platforms
  design: ['figma', 'dribbble', 'behance', 'sketchfab', 'artstation', 'aftereffects', 'blender'],
  media: ['youtube', 'spotify', 'twitch', 'vimeo', 'soundcloud', 'medium'],
  gaming: ['steam', 'itch.io', 'speedrun.com'],
};

function getListingCategory(listing: { sources: Array<{ platform: string }> }): string | null {
  const platforms = listing.sources.map(s => s.platform.toLowerCase());

  // Check each category
  for (const [category, categoryPlatforms] of Object.entries(PLATFORM_CATEGORIES)) {
    if (platforms.some(p => categoryPlatforms.includes(p))) {
      return category.charAt(0).toUpperCase() + category.slice(1);
    }
  }

  // Fallback: detect from personality name keywords
  const name = listing.sources[0]?.platform?.toLowerCase() || '';

  // Try to infer from platforms not in our map
  if (platforms.some(p => ['github', 'stackoverflow', 'gitlab'].includes(p))) return 'Dev';
  if (platforms.some(p => ['twitter', 'linkedin', 'instagram', 'reddit', 'discord'].includes(p))) return 'Social';
  if (platforms.some(p => ['youtube', 'spotify', 'twitch', 'vimeo'].includes(p))) return 'Media';
  if (platforms.some(p => ['figma', 'dribbble', 'behance'].includes(p))) return 'Design';

  return null;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const rarity = searchParams.get('rarity');
    const seller = searchParams.get('seller');
    const sort = searchParams.get('sort') || 'recent';

    let listings = await marketplaceStore.getListings();

    // Filtering by category
    if (category && category !== 'All') {
      const categoryLower = category.toLowerCase();
      listings = listings.filter(listing => {
        const platforms = listing.sources.map(s => s.platform.toLowerCase());

        // Check if any platform matches the category
        const categoryPlatforms = PLATFORM_CATEGORIES[categoryLower] || [];

        // Direct platform match
        if (platforms.some(p => categoryPlatforms.includes(p))) {
          return true;
        }

        // Check personality ID prefix as fallback (e.g., 'dev-001' -> 'Dev')
        if (listing.personalityId.toLowerCase().startsWith(categoryLower)) {
          return true;
        }

        return false;
      });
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
        case 'price_desc':
          return (b.currentBid || b.basePrice) - (a.currentBid || a.basePrice);
        case 'price_low':
        case 'price_asc':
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
