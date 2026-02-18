import { promises as fs } from 'fs';
import path from 'path';
import type {
  PersonalityListing,
  MarketplaceStats,
  Bid,
  Transaction,
  PersonalitySource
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

// Helper to serialize listings (convert Date objects to ISO strings)
function serializeListing(listing: PersonalityListing): Record<string, unknown> {
  return {
    ...listing,
    freshness: listing.freshness instanceof Date ? listing.freshness.toISOString() : listing.freshness,
    listedAt: listing.listedAt instanceof Date ? listing.listedAt.toISOString() : listing.listedAt,
    expiresAt: listing.expiresAt instanceof Date ? listing.expiresAt.toISOString() : listing.expiresAt,
    sources: listing.sources.map(s => ({
      ...s,
      lastSync: s.lastSync instanceof Date ? s.lastSync.toISOString() : s.lastSync,
    })),
  };
}

// Helper to deserialize listings (convert ISO strings back to Date objects)
function deserializeListing(listing: Record<string, unknown>): PersonalityListing {
  return {
    ...listing,
    freshness: new Date(listing.freshness as string),
    listedAt: new Date(listing.listedAt as string),
    expiresAt: listing.expiresAt ? new Date(listing.expiresAt as string) : undefined,
    sources: (listing.sources as unknown[])?.map((s) => {
      const source = s as Record<string, unknown>;
      return {
        ...(source as unknown as PersonalitySource),
        lastSync: new Date(source.lastSync as string)
      };
    }) as PersonalitySource[]
  } as PersonalityListing;
}

class MarketplaceStore {
  private initialized = false;

  private async ensureDir() {
    await fs.mkdir(DATA_DIR, { recursive: true });
  }

  private async initialize() {
    if (this.initialized) return;
    await this.ensureDir();

    // Seed defaults if files don't exist
    await this.seedIfMissing(LISTINGS_FILE, mockListings.map(serializeListing));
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
    return listings.map(deserializeListing);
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
    const serializedListings = listings.map(serializeListing);

    if (index >= 0) {
      serializedListings[index] = serializeListing(listing);
    } else {
      serializedListings.push(serializeListing(listing));
    }
    await fs.writeFile(LISTINGS_FILE, JSON.stringify(serializedListings, null, 2));
  }

  // Bids management
  async getBids(): Promise<Bid[]> {
    await this.initialize();
    const data = await fs.readFile(BIDS_FILE, 'utf-8');
    const bids = JSON.parse(data);
    return bids.map((b: any) => ({
      ...b,
      placedAt: new Date(b.placedAt),
    }));
  }

  async getBidsForListing(listingId: string): Promise<Bid[]> {
    const bids = await this.getBids();
    return bids.filter(b => b.listingId === listingId);
  }

  async saveBid(bid: Bid) {
    await this.initialize();
    const bids = await this.getBids();
    const index = bids.findIndex(b => b.id === bid.id);

    const serializedBids = bids.map(b => ({
      ...b,
      placedAt: b.placedAt instanceof Date ? b.placedAt.toISOString() : b.placedAt,
    }));

    if (index >= 0) {
      serializedBids[index] = {
        ...bid,
        placedAt: bid.placedAt instanceof Date ? bid.placedAt.toISOString() : bid.placedAt,
      };
    } else {
      serializedBids.push({
        ...bid,
        placedAt: bid.placedAt instanceof Date ? bid.placedAt.toISOString() : bid.placedAt,
      });
    }
    await fs.writeFile(BIDS_FILE, JSON.stringify(serializedBids, null, 2));
  }

  // Transactions management
  async getTransactions(): Promise<Transaction[]> {
    await this.initialize();
    const data = await fs.readFile(TRANSACTIONS_FILE, 'utf-8');
    const transactions = JSON.parse(data);
    return transactions.map((t: any) => ({
      ...t,
      createdAt: new Date(t.createdAt),
      completedAt: t.completedAt ? new Date(t.completedAt) : undefined,
    }));
  }

  async saveTransaction(transaction: Transaction) {
    await this.initialize();
    const transactions = await this.getTransactions();
    const index = transactions.findIndex(t => t.id === transaction.id);

    const serializedTransactions = transactions.map(t => ({
      ...t,
      createdAt: t.createdAt instanceof Date ? t.createdAt.toISOString() : t.createdAt,
      completedAt: t.completedAt instanceof Date ? t.completedAt.toISOString() : t.completedAt,
    }));

    if (index >= 0) {
      serializedTransactions[index] = {
        ...transaction,
        createdAt: transaction.createdAt instanceof Date ? transaction.createdAt.toISOString() : transaction.createdAt,
        completedAt: transaction.completedAt instanceof Date ? transaction.completedAt.toISOString() : transaction.completedAt,
      };
    } else {
      serializedTransactions.push({
        ...transaction,
        createdAt: transaction.createdAt instanceof Date ? transaction.createdAt.toISOString() : transaction.createdAt,
        completedAt: transaction.completedAt instanceof Date ? transaction.completedAt.toISOString() : transaction.completedAt,
      });
    }
    await fs.writeFile(TRANSACTIONS_FILE, JSON.stringify(serializedTransactions, null, 2));
  }
}

export const marketplaceStore = new MarketplaceStore();
