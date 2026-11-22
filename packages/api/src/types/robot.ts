/**
 * Robot API Types
 *
 * Request/response types for robot profile and matching endpoints
 */

import type {
  RobotPersona,
  RobotCapability,
  RobotPerformanceMetrics
} from '@idiomark/core';

// ============================================
// Robot Profile Types
// ============================================

/**
 * Robot profile stored in database
 */
export interface RobotProfile {
  id: string;
  user_id: string;
  name: string;
  manufacturer: string;
  model: string;
  robot_persona: RobotPersona;
  capabilities: RobotCapability[];
  performance_metrics?: RobotPerformanceMetrics;
  cloud_id: string;
  created_at: Date;
  updated_at: Date;
  is_public: boolean;
}

/**
 * Request to create a new robot profile
 */
export interface CreateRobotProfileRequest {
  /** Display name of the robot */
  name: string;

  /** Robot manufacturer */
  manufacturer: string;

  /** Model identifier */
  model: string;

  /** Robot persona configuration */
  robot_persona: RobotPersona;

  /** Robot capabilities */
  capabilities?: RobotCapability[];

  /** Whether profile is publicly discoverable */
  is_public?: boolean;
}

/**
 * Request to update an existing robot profile
 */
export interface UpdateRobotProfileRequest {
  /** Updated display name */
  name?: string;

  /** Updated robot persona */
  robot_persona?: Partial<RobotPersona>;

  /** Updated capabilities */
  capabilities?: RobotCapability[];

  /** Updated public visibility */
  is_public?: boolean;

  /** Updated performance metrics (internal use) */
  performance_metrics?: RobotPerformanceMetrics;
}

/**
 * Robot profile response for API
 */
export interface RobotProfileResponse {
  id: string;
  cloud_id: string;
  name: string;
  manufacturer: string;
  model: string;
  robot_persona: RobotPersona;
  capabilities: RobotCapability[];
  performance_metrics?: RobotPerformanceMetrics;
  created_at: string;
  updated_at: string;
  is_public: boolean;
}

// ============================================
// Matching Types
// ============================================

/**
 * Request to find matching robots
 */
export interface MatchRobotsRequest {
  /** Human PCP ID to match against */
  human_pcp_id: string;

  /** Filter by specific robot */
  robot_id?: string;

  /** Filter by task type */
  task_type?: string;

  /** Minimum compatibility threshold (0.0-1.0) */
  min_compatibility?: number;

  /** Maximum results to return */
  limit?: number;

  /** Custom weights for matching algorithm */
  weights?: {
    personality_similarity?: number;
    communication_style_match?: number;
    task_capability_alignment?: number;
    shared_domains?: number;
  };
}

/**
 * Individual match score in response
 */
export interface RobotMatchScore {
  robot_id: string;
  robot_name: string;
  robot_manufacturer: string;
  robot_model: string;
  compatibility_score: number;
  matching_factors: {
    personality_similarity: number;
    communication_style_match: number;
    task_capability_alignment: number;
    shared_domains: string[];
  };
  recommendation: {
    confidence: number;
    expected_satisfaction: number;
    potential_issues: string[];
  };
}

/**
 * Response from matching endpoint
 */
export interface MatchRobotsResponse {
  matches: RobotMatchScore[];
  algorithm_version: string;
  computed_at: string;
  total_count: number;
  filtered_count: number;
}

// ============================================
// Query/Filter Types
// ============================================

/**
 * Query parameters for listing robots
 */
export interface ListRobotsQuery {
  /** Filter by manufacturer */
  manufacturer?: string;

  /** Filter by model */
  model?: string;

  /** Filter by task type capability */
  task_type?: string;

  /** Include only public robots */
  public_only?: boolean;

  /** Pagination limit */
  limit?: number;

  /** Pagination offset */
  offset?: number;

  /** Sort field */
  sort_by?: 'name' | 'created_at' | 'updated_at';

  /** Sort direction */
  sort_order?: 'asc' | 'desc';
}

/**
 * Paginated robot list response
 */
export interface ListRobotsResponse {
  robots: RobotProfileResponse[];
  total_count: number;
  page: number;
  per_page: number;
  has_more: boolean;
}

// ============================================
// Performance Metrics Types
// ============================================

/**
 * Request to update robot performance metrics
 */
export interface UpdatePerformanceMetricsRequest {
  /** Increment total interactions */
  interactions_delta?: number;

  /** New effectiveness score (averaged with existing) */
  effectiveness_score?: number;

  /** New satisfaction score (averaged with existing) */
  satisfaction_score?: number;

  /** Traits that matched well in this interaction */
  matched_traits?: string[];
}

/**
 * Performance metrics response
 */
export interface PerformanceMetricsResponse {
  robot_id: string;
  performance_metrics: RobotPerformanceMetrics;
  computed_at: string;
}
