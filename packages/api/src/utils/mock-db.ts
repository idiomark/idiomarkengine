/**
 * Mock database implementation for testing without a real database
 */

export interface MockPool {
  query: (text: string, params?: any[]) => Promise<any[]>;
  queryOne: (text: string, params?: any[]) => Promise<any | null>;
  connect: () => Promise<MockClient>;
}

export interface MockClient {
  query: (text: string, params?: any[]) => Promise<any>;
  release: () => void;
}

// In-memory storage
const mockUsers: Map<string, any> = new Map();
const mockProfiles: Map<string, any> = new Map();
const mockRefreshTokens: Map<string, any> = new Map();
const mockEncryptionKeys: Map<string, any> = new Map();

// Auto-incrementing IDs
let userIdCounter = 1;
let profileIdCounter = 1;
let tokenIdCounter = 1;

function generateUUID(): string {
  return `00000000-0000-4000-8000-${Date.now().toString(16).padStart(12, '0')}`;
}

function parseParams(text: string, params: any[]): any {
  // Simple parameter substitution for mock queries
  let result: any = {};

  // Handle different query types
  const upperText = text.toUpperCase();

  if (upperText.includes('SELECT') && upperText.includes('WHERE')) {
    // Parse WHERE conditions
    if (params.length > 0) {
      result.where = params;
    }
  }

  return result;
}

export function createMockPool(): MockPool {
  return {
    async query(text: string, params: any[] = []): Promise<any[]> {
      const upperText = text.toUpperCase();

      // SELECT queries
      if (upperText.includes('SELECT')) {
        if (upperText.includes('FROM users')) {
          if (upperText.includes('oauth_provider = $1') && upperText.includes('oauth_id = $2')) {
            const [provider, oauthId] = params;
            const users = Array.from(mockUsers.values()).filter(
              (u) => u.oauth_provider === provider && u.oauth_id === oauthId
            );
            return users;
          }
          if (upperText.includes('WHERE email = $1')) {
            const [email] = params;
            const users = Array.from(mockUsers.values()).filter(
              (u) => u.email === email
            );
            return users;
          }
          if (upperText.includes('WHERE id = $1')) {
            const [id] = params;
            const user = mockUsers.get(id);
            return user ? [user] : [];
          }
          return Array.from(mockUsers.values());
        }

        if (upperText.includes('FROM profiles')) {
          if (upperText.includes('WHERE id = $1') && upperText.includes('AND user_id = $2')) {
            const [id, userId] = params;
            const profile = Array.from(mockProfiles.values()).find(
              (p) => p.id === id && p.user_id === userId
            );
            return profile ? [profile] : [];
          }
          if (upperText.includes('WHERE user_id = $1')) {
            const [userId] = params;
            return Array.from(mockProfiles.values())
              .filter((p) => p.user_id === userId)
              .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
          }
          if (upperText.includes('WHERE id = $1')) {
            const [id] = params;
            const profile = mockProfiles.get(id);
            return profile ? [profile] : [];
          }
          return Array.from(mockProfiles.values());
        }

        if (upperText.includes('FROM refresh_tokens')) {
          if (upperText.includes('WHERE token_hash = $1')) {
            const [tokenHash] = params;
            const token = Array.from(mockRefreshTokens.values()).find(
              (t) => t.token_hash === tokenHash
            );
            return token ? [token] : [];
          }
          return Array.from(mockRefreshTokens.values());
        }

        if (upperText.includes('FROM user_encryption_keys')) {
          if (upperText.includes('WHERE user_id = $1')) {
            const [userId] = params;
            const key = Array.from(mockEncryptionKeys.values()).find(
              (k) => k.user_id === userId
            );
            return key ? [key] : [];
          }
          return Array.from(mockEncryptionKeys.values());
        }

        return [];
      }

      // INSERT queries
      if (upperText.includes('INSERT INTO users')) {
        // Check if this is an OAuth or email/password user
        if (params.length === 2) {
          // OAuth user
          const [provider, oauthId] = params;
          const user = {
            id: generateUUID(),
            created_at: new Date().toISOString(),
            oauth_provider: provider,
            oauth_id: oauthId,
          };
          mockUsers.set(user.id, user);
          return [user];
        } else if (params.length === 4) {
          // Email/password user: (email, password_hash, gdpr_consent_at, marketing_consent_at)
          const [email, passwordHash, gdprConsentAt, marketingConsentAt] = params;
          const user = {
            id: generateUUID(),
            email,
            password_hash: passwordHash,
            created_at: new Date().toISOString(),
            gdpr_consent_at: gdprConsentAt,
            marketing_consent_at: marketingConsentAt,
            oauth_provider: null,
            oauth_id: null,
          };
          mockUsers.set(user.id, user);
          return [user];
        }
      }

      if (upperText.includes('INSERT INTO profiles')) {
        const [userId, name, pcpVersion, personalityData, isPublic] = params;
        const profile = {
          id: generateUUID(),
          user_id: userId,
          name,
          pcp_version: pcpVersion,
          personality_data: personalityData,
          cloud_id: generateUUID(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          is_public: isPublic,
          share_token: null,
          share_expires_at: null,
        };
        mockProfiles.set(profile.id, profile);
        return [profile];
      }

      if (upperText.includes('INSERT INTO refresh_tokens')) {
        const [userId, tokenHash, expiresAt] = params;
        const token = {
          id: generateUUID(),
          user_id: userId,
          token_hash: tokenHash,
          expires_at: expiresAt,
          created_at: new Date().toISOString(),
        };
        mockRefreshTokens.set(token.id, token);
        return [token];
      }

      if (upperText.includes('INSERT INTO user_encryption_keys')) {
        const [userId, key, algorithm] = params;
        const encryptionKey = {
          id: generateUUID(),
          user_id: userId,
          key,
          algorithm,
          created_at: new Date().toISOString(),
        };
        mockEncryptionKeys.set(encryptionKey.id, encryptionKey);
        return [encryptionKey];
      }

      // UPDATE queries
      if (upperText.includes('UPDATE profiles')) {
        if (upperText.includes('WHERE id = ') && upperText.includes('AND user_id = ')) {
          const matches = text.match(/\$(\d+)/g);
          if (matches && matches.length >= 2) {
            const idIndex = parseInt(matches[matches.length - 2].substring(1)) - 1;
            const userIdIndex = parseInt(matches[matches.length - 1].substring(1)) - 1;
            const id = params[idIndex];
            const userId = params[userIdIndex];

            const profile = mockProfiles.get(id);
            if (profile && profile.user_id === userId) {
              // Update fields
              let paramIdx = 1;
              if (upperText.includes('name = $')) {
                profile.name = params[paramIdx - 1];
                paramIdx++;
              }
              if (upperText.includes('personality_data = $')) {
                profile.personality_data = params[paramIdx - 1];
                paramIdx++;
              }
              if (upperText.includes('is_public = $')) {
                profile.is_public = params[paramIdx - 1];
                paramIdx++;
              }
              profile.updated_at = new Date().toISOString();
              return [profile];
            }
          }
          return [];
        }

        if (upperText.includes('WHERE id = $1') && !upperText.includes('AND')) {
          const [id] = params;
          const profile = mockProfiles.get(id);
          if (profile) {
            if (upperText.includes('share_token = $2')) {
              profile.share_token = params[1];
            }
            if (upperText.includes('share_expires_at = $2') || upperText.includes('share_expires_at = $3')) {
              const expiresIdx = upperText.includes('share_token = $2') ? 2 : 1;
              profile.share_expires_at = params[expiresIdx];
            }
            return [profile];
          }
          return [];
        }
      }

      // DELETE queries
      if (upperText.includes('DELETE FROM profiles')) {
        const [id, userId] = params;
        const profile = mockProfiles.get(id);
        if (profile && profile.user_id === userId) {
          mockProfiles.delete(id);
          return [{ id }];
        }
        return [];
      }

      return [];
    },

    async queryOne(text: string, params: any[] = []): Promise<any | null> {
      const results = await this.query(text, params);
      return results.length > 0 ? results[0] : null;
    },

    async connect(): Promise<MockClient> {
      return {
        async query(text: string, params: any[] = []): Promise<any> {
          const results = await this.query(text, params);
          return { rows: results };
        },
        release() {},
      };
    },
  };
}

export function clearMockData(): void {
  mockUsers.clear();
  mockProfiles.clear();
  mockRefreshTokens.clear();
  mockEncryptionKeys.clear();
  userIdCounter = 1;
  profileIdCounter = 1;
  tokenIdCounter = 1;
}
