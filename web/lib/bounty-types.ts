// Bounty System Types
// Unified with Pioneer/Contributor system - Bounties earn Idiomark Score, not cash

import type { Contributor as PioneerContributor, BadgeTier } from './contributor-types';

export type Category =
  | 'social'
  | 'chat'
  | 'video'
  | 'blogging'
  | 'q&a'
  | 'news'
  | 'streaming'
  | 'cms'
  | 'forum'
  | 'email'
  | 'git'
  | 'gaming'
  | 'books'
  | 'films'
  | 'music'
  | 'reviews'
  | 'messaging'
  | 'newsletter'
  | 'audio'
  | 'coding'
  | 'developer'
  | 'professional'
  | 'technical'
  | 'content'
  | 'creative'
  | 'reviews'
  | 'travel'
  | 'local'
  | 'knowledge'
  | 'youth';

export type Priority = 'P0' | 'P1' | 'P2' | 'P3';
export type Status = 'open' | 'claimed' | 'completed';
export type Difficulty = 'easy' | 'medium' | 'hard';

// Point values align with Pioneer system
export const PRIORITY_POINTS: Record<Priority, number> = {
  P0: 1000,  // Diamond tier platforms
  P1: 750,   // Gold tier platforms
  P2: 500,   // Silver tier platforms
  P3: 250,   // Bronze tier platforms
} as const;

export const PRIORITY_TO_TIER: Record<Priority, BadgeTier> = {
  P0: 'diamond',
  P1: 'gold',
  P2: 'silver',
  P3: 'bronze',
} as const;

export interface Bounty {
  id: string;
  platform: string;
  displayName: string;
  category: Category;
  priority: Priority;
  points: number;              // Idiomark Score earned (replaces amount/currency)
  tier: BadgeTier;             // Diamond/Gold/Silver/Bronze tier
  status: Status;
  difficulty: Difficulty;
  estimatedHours: number;
  tags: string[];
  claimedBy?: string;          // GitHub username of claimant
  claimedAt?: Date;
  completedBy?: string;        // GitHub username of completer
  completedAt?: Date;
  prUrl?: string;              // GitHub PR URL
  description?: string;
  apiDocs?: string;
  authMethod?: string;
  dataTypes?: string[];
  references?: string[];
  firstBuilderBonus?: boolean; // 2x points for first builder
  createdAt: Date;
  updatedAt: Date;
}

// Use the unified Pioneer Contributor type
export type Contributor = PioneerContributor;

export interface Claim {
  id: string;
  bountyId: string;
  claimant: string;           // GitHub username
  claimantGithub: string;
  estimatedCompletion: Date;
  implementationPlan: string;
  status: 'in_progress' | 'under_review' | 'approved' | 'rejected';
  claimedAt: Date;
  updatedAt: Date;
}

export interface Submission {
  id: string;
  bountyId: string;
  claimId: string;
  submitter: string;          // GitHub username
  pullRequestUrl: string;
  testCoverage: number;
  screenshots: string[];
  notes: string;
  pointsEarned: number;       // Idiomark Score earned (replaces payout)
  status: 'pending' | 'under_review' | 'approved' | 'rejected';
  submittedAt: Date;
  reviewedAt?: Date;
  reviewer?: string;
}

export interface MyBounties {
  claimed: Claim[];
  submitted: Submission[];
  completed: Submission[];
  totalPoints: number;        // Total Idiomark Score earned (replaces totalEarned)
}

export interface BountyFilters {
  category?: Category;
  priority?: Priority;
  status?: Status;
  tier?: BadgeTier;
  minPoints?: number;         // Replaces minAmount
  maxPoints?: number;         // Replaces maxAmount
  difficulty?: Difficulty;
  search?: string;
}

export interface ActivityItem {
  id: string;
  type: 'claim' | 'submission' | 'completion' | 'new_bounty';
  actor: string;
  actorAvatar: string;
  bountyId: string;
  bountyName: string;
  description: string;
  pointsEarned?: number;      // Idiomark Score for completions
  timestamp: Date;
}

export interface LeaderboardEntry {
  rank: number;
  contributor: Contributor;   // Uses unified Pioneer Contributor
  thisMonthBounties: number;
  thisMonthPoints: number;    // Replaces thisMonthEarned
  streak: number;
}

export interface BountyStats {
  totalPointsPool: number;    // Total Idiomark Score available (replaces totalPool)
  pointsRemaining: number;    // Unclaimed Idiomark Score (replaces poolRemaining)
  activeBounties: number;
  completedAdapters: number;
  totalContributors: number;
  claimedBounties: number;
  avgCompletionTime: number;  // in hours
}
