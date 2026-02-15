import { promises as fs } from 'fs';
import path from 'path';
import type { 
  PersonalityListing, 
  MarketplaceStats, 
  Bid, 
  Transaction 
} from './marketplace-types';
import { mockListings, mockMarketplaceStats } from './marketplace-data';

/**
 * File-based store for marketplace data (Solid State 3000)
 * In a real app, this would be a database.
 */
const DATA_DIR = path.resolve(process.cwd(), '.data', 'marketplace');
const LISTINGS_FILE = path.join(DATA_DIR, 'listings.json');
const STATS_FILE = path.join(DATA_DIR, 'stats.json');
const BIDS_FILE = path.join(DATA_DIR, 'bids.json');
const TRANSACTIONS_FILE = path.join(DATA_DIR, 'transactions.json');

class MarketplaceStore {
  private initialized = false;

  private async ensureDir() {
    await fs.mkdir(DATA_DIR, { recursive: true });
  }

  private async initialize() {
    if (this.initialized) return;
    await this.ensureDir();

    // Seed defaults if files don't exist
    await this.seedIfMissing(LISTINGS_FILE, mockListings);
    await this.seedIfMissing(STATS_FILE, mockMarketplaceStats);
    await this.seedIfMissing(BIDS_FILE, []);
    await this.seedIfMissing(TRANSACTIONS_FILE, []);

    this.initialized = true;
  }

  private async seedIfMissing(file: string, data: any) {
    try {
      await fs.access(file);
    } catch {
      await fs.writeFile(file, JSON.stringify(data, null, 2));
    }
  }

  async getListings(): Promise<PersonalityListing[]> {
    await this.initialize();
    const data = await fs.readFile(LISTINGS_FILE, 'utf-8');
    const listings = JSON.parse(data);
    // Convert date strings back to Date objects
    return listings.map((l: any) => ({
      ...l,
      freshness: new Date(l.freshness),
      listedAt: new Date(l.listedAt),
      expiresAt: l.expiresAt ? new Date(l.expiresAt) : undefined,
    }));
  }

  async getListing(id: string): Promise<PersonalityListing | null> {
    const listings = await this.getListings();
    return listings.find(l => l.id === id) || null;
  }

  async getStats(): Promise<MarketplaceStats> {
    await this.initialize();
    const data = await fs.readFile(STATS_FILE, 'utf-8');
    return JSON.parse(data);
  }

  async saveListing(listing: PersonalityListing) {
    await this.initialize();
    const listings = await this.getListings();
    const index = listings.findIndex(l => l.id === listing.id);
    if (index >= 0) {
      listings[index] = listing;
    } else {
      listings.push(listing);
    }
    await fs.writeFile(LISTINGS_FILE, JSON.stringify(listings, null, 2));
  }
}

export const marketplaceStore = new MarketplaceStore();
