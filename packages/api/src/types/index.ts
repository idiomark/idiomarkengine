export interface User {
  id: string;
  created_at: Date;
  oauth_provider: string;
  oauth_id: string;
}

export interface Profile {
  id: string;
  user_id: string;
  name: string;
  pcp_version: string;
  personality: Record<string, any>;
  cloud_id: string;
  created_at: Date;
  updated_at: Date;
  is_public: boolean;
  share_token?: string;
  share_expires_at?: Date;
}

export interface OAuthTokenRequest {
  provider: 'github' | 'google' | 'discord';
  code: string;
  redirect_uri: string;
}

export interface OAuthTokenResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  user: {
    id: string;
    oauth_provider: string;
    oauth_id: string;
  };
}

export interface CreateProfileRequest {
  name: string;
  pcp_version: string;
  personality: Record<string, any>;
  is_public?: boolean;
}

export interface UpdateProfileRequest {
  name?: string;
  personality?: Record<string, any>;
  is_public?: boolean;
}

export interface ShareTokenRequest {
  expires_in?: number; // seconds until expiration
}

export interface ShareTokenResponse {
  share_token: string;
  expires_at: string;
  import_url: string;
}

export interface ProfileResponse {
  id: string;
  cloud_id: string;
  name: string;
  pcp_version: string;
  personality: Record<string, any>;
  created_at: string;
  updated_at: string;
  is_public: boolean;
}

export interface ErrorResponse {
  error: string;
  message: string;
  statusCode: number;
}

export interface DatabaseService {
  query<T>(text: string, params?: any[]): Promise<T[]>;
  queryOne<T>(text: string, params?: any[]): Promise<T | null>;
}

// ============================================
// Threads Types
// ============================================

export interface ThreadsConnection {
  id: string;
  user_id: string;
  access_token: string;
  threads_user_id?: string;
  threads_username?: string;
  created_at: Date;
  updated_at: Date;
}

export interface Thread {
  id: string;
  user_id: string;
  thread_id: string;
  text: string;
  media_type: 'TEXT' | 'IMAGE' | 'VIDEO' | 'CAROUSEL';
  media_url?: string;
  permalink: string;
  timestamp: string;
  metrics: {
    likes: number;
    comments: number;
    quotes: number;
  };
  created_at: Date;
}

export interface ThreadsConnectionRequest {
  access_token: string;
  user_id?: string;
  username?: string;
}

// ============================================
// Posts Types
// ============================================

export interface Post {
  id: string;
  user_id: string;
  platform: 'twitter' | 'bluesky' | 'mastodon' | 'threads' | 'linkedin' | 'reddit';
  post_id: string;
  text: string;
  author_id: string;
  author_username: string;
  author_name: string;
  created_at: string;
  metrics?: {
    likes?: number;
    shares?: number;
    replies?: number;
    views?: number;
  };
  metadata?: Record<string, any>;
  raw?: Record<string, any>;
  stored_at: Date;
  updated_at?: Date;
}

export interface CreatePostRequest {
  platform: Post['platform'];
  post_id: string;
  text: string;
  author_id: string;
  author_username: string;
  author_name: string;
  created_at: string;
  metrics?: {
    likes?: number;
    shares?: number;
    replies?: number;
    views?: number;
  };
  metadata?: Record<string, any>;
  raw?: Record<string, any>;
}

export interface UpdatePostRequest {
  text?: string;
  metrics?: {
    likes?: number;
    shares?: number;
    replies?: number;
    views?: number;
  };
  metadata?: Record<string, any>;
}

// ============================================
// Robot Types
// ============================================

export type {
  RobotProfile,
  CreateRobotProfileRequest,
  UpdateRobotProfileRequest,
  RobotProfileResponse,
  MatchRobotsRequest,
  RobotMatchScore,
  MatchRobotsResponse,
  ListRobotsQuery,
  ListRobotsResponse,
  UpdatePerformanceMetricsRequest,
  PerformanceMetricsResponse
} from './robot';
