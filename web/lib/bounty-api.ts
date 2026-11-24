// Bounty API Client
// In production, this would make real HTTP requests to a backend API
// For MVP, we use the mock data from bounty-data.ts

import {
  Bounty,
  Contributor,
  Claim,
  Submission,
  ActivityItem,
  BountyStats,
  LeaderboardEntry,
  MyBounties,
  BountyFilters,
} from './bounty-types';
import {
  mockBounties,
  mockContributors,
  mockActivity,
  mockStats,
  mockLeaderboard,
  mockMyBounties,
  getBountyById,
} from './bounty-data';

// Simulate API delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export class BountyAPI {
  /**
   * Get all bounties with optional filtering
   */
  static async listBounties(filters?: BountyFilters): Promise<Bounty[]> {
    await delay(100); // Simulate network delay

    let bounties = [...mockBounties];

    if (filters) {
      if (filters.category) {
        bounties = bounties.filter(b => b.category === filters.category);
      }
      if (filters.priority) {
        bounties = bounties.filter(b => b.priority === filters.priority);
      }
      if (filters.status) {
        bounties = bounties.filter(b => b.status === filters.status);
      }
      if (filters.difficulty) {
        bounties = bounties.filter(b => b.difficulty === filters.difficulty);
      }
      if (filters.minPoints) {
        bounties = bounties.filter(b => b.points >= filters.minPoints!);
      }
      if (filters.maxPoints) {
        bounties = bounties.filter(b => b.points <= filters.maxPoints!);
      }
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        bounties = bounties.filter(b =>
          b.platform.toLowerCase().includes(searchLower) ||
          b.displayName.toLowerCase().includes(searchLower) ||
          b.tags.some(t => t.toLowerCase().includes(searchLower))
        );
      }
    }

    return bounties;
  }

  /**
   * Get a single bounty by ID
   */
  static async getBounty(platform: string): Promise<Bounty | null> {
    await delay(50);
    const result = await getBountyById(platform);
    return result ?? null;
  }

  /**
   * Claim a bounty
   */
  static async claimBounty(
    platform: string,
    claimData: {
      githubUser: string;
      estimatedCompletion: Date;
      implementationPlan: string;
    }
  ): Promise<Claim> {
    await delay(300);

    const bounty = await getBountyById(platform);
    if (!bounty) {
      throw new Error('Bounty not found');
    }
    if (bounty.status !== 'open') {
      throw new Error('Bounty is not available for claiming');
    }

    // In production, this would create a real claim in the database
    const claim: Claim = {
      id: `claim_${Date.now()}`,
      bountyId: platform,
      claimant: claimData.githubUser,
      claimantGithub: claimData.githubUser,
      estimatedCompletion: claimData.estimatedCompletion,
      implementationPlan: claimData.implementationPlan,
      status: 'in_progress',
      claimedAt: new Date(),
      updatedAt: new Date(),
    };

    return claim;
  }

  /**
   * Submit a completed adapter
   */
  static async submitCompletion(data: {
    bountyId: string;
    claimId: string;
    pullRequestUrl: string;
    testCoverage: number;
    screenshots: string[];
    notes: string;
  }): Promise<Submission> {
    await delay(300);

    // Get the bounty to determine points earned
    const bounty = await getBountyById(data.bountyId);
    const pointsEarned = bounty?.points || 0;

    const submission: Submission = {
      id: `sub_${Date.now()}`,
      bountyId: data.bountyId,
      claimId: data.claimId,
      submitter: 'dev23xyz-oss', // Would come from auth in production
      pullRequestUrl: data.pullRequestUrl,
      testCoverage: data.testCoverage,
      screenshots: data.screenshots,
      notes: data.notes,
      pointsEarned, // Idiomark Score earned for completing this bounty
      status: 'pending',
      submittedAt: new Date(),
    };

    return submission;
  }

  /**
   * Get leaderboard
   */
  static async getLeaderboard(period: 'all' | 'month' = 'all'): Promise<LeaderboardEntry[]> {
    await delay(100);
    return mockLeaderboard;
  }

  /**
   * Get my bounties
   */
  static async getMyBounties(githubUser: string): Promise<MyBounties> {
    await delay(100);
    return mockMyBounties;
  }

  /**
   * Get recent activity
   */
  static async getActivity(limit: number = 10): Promise<ActivityItem[]> {
    await delay(100);
    return mockActivity.slice(0, limit);
  }

  /**
   * Get bounty statistics
   */
  static async getStats(): Promise<BountyStats> {
    await delay(100);
    return mockStats;
  }

  /**
   * Get top contributors
   */
  static async getTopContributors(limit: number = 10): Promise<Contributor[]> {
    await delay(100);
    return mockContributors.slice(0, limit);
  }

  /**
   * Search bounties
   */
  static async searchBounties(query: string): Promise<Bounty[]> {
    await delay(150);
    const searchLower = query.toLowerCase();
    return mockBounties.filter(b =>
      b.platform.toLowerCase().includes(searchLower) ||
      b.displayName.toLowerCase().includes(searchLower) ||
      b.tags.some(t => t.toLowerCase().includes(searchLower)) ||
      b.description?.toLowerCase().includes(searchLower)
    );
  }

  /**
   * Get categories with counts
   */
  static async getCategories(): Promise<{ category: string; count: number }[]> {
    await delay(100);
    const categories: Record<string, number> = {};
    mockBounties.forEach(b => {
      categories[b.category] = (categories[b.category] || 0) + 1;
    });
    return Object.entries(categories)
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count);
  }

  /**
   * Get contributor by GitHub username
   */
  static async getContributor(username: string): Promise<Contributor | null> {
    await delay(100);
    return mockContributors.find(c => c.username === username) || null;
  }
}

// Export a singleton instance
export default BountyAPI;
