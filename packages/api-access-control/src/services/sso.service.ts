/**
 * Enterprise SSO Service
 * Single Sign-On integration for corporate users (Okta, Auth0, Azure AD, Google Workspace)
 */

import { v4 as uuidv4 } from 'uuid';
import { Issuer, Client, generators } from 'openid-client';
import { generateToken } from '../middleware/auth.middleware.js';

export type SSOProvider = 'okta' | 'auth0' | 'azuread' | 'google' | 'saml';

export interface SSOConfig {
  id: string;
  provider: SSOProvider;
  organizationId: string;
  config: SSOProviderConfig;
  enabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface SSOProviderConfig {
  // Common fields
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  domain?: string;
  issuer?: string;

  // Okta specific
  oktaDomain?: string;
  authServer?: string;

  // Auth0 specific
  auth0Domain?: string;

  // Azure AD specific
  tenantId?: string;
  azureAppId?: string;

  // Google specific
  googleWorkspaceDomain?: string;

  // SAML specific
  samlEntryPoint?: string;
  samlCert?: string;
}

export interface CreateSSOConfigDTO {
  provider: SSOProvider;
  organizationId: string;
  config: SSOProviderConfig;
  enabled?: boolean;
}

export interface UpdateSSOConfigDTO {
  config?: Partial<SSOProviderConfig>;
  enabled?: boolean;
}

export interface SSOUserMapping {
  id: string;
  ssoConfigId: string;
  externalUserId: string;
  userId: string;
  email: string;
  attributes: Record<string, any>;
  lastLoginAt: Date | null;
  createdAt: Date;
}

export interface SSOAuthResult {
  userId: string;
  token: string;
  isNewUser: boolean;
}

export class SSOService {
  private clients: Map<string, Client> = new Map();

  constructor(private pg: any, private server: any) {}

  /**
   * Create SSO configuration
   */
  async createSSOConfig(dto: CreateSSOConfigDTO): Promise<SSOConfig> {
    const { provider, organizationId, config, enabled = true } = dto;
    const id = uuidv4();

    const result = await this.pg.query(
      `INSERT INTO enterprise_sso_configs (id, provider, organization_id, config, enabled)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, provider, organization_id as "organizationId", config, enabled,
                 created_at as "createdAt", updated_at as "updatedAt"`,
      [id, provider, organizationId, JSON.stringify(config), enabled]
    );

    const ssoConfig = result.rows[0];
    ssoConfig.config = JSON.parse(ssoConfig.config);

    return ssoConfig;
  }

  /**
   * Get SSO config by ID
   */
  async getSSOConfig(id: string): Promise<SSOConfig | null> {
    const result = await this.pg.query(
      `SELECT id, provider, organization_id as "organizationId", config, enabled,
              created_at as "createdAt", updated_at as "updatedAt"
       FROM enterprise_sso_configs
       WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return null;
    }

    const config = result.rows[0];
    config.config = JSON.parse(config.config);

    return config;
  }

  /**
   * Get SSO config by organization
   */
  async getSSOConfigByOrganization(organizationId: string): Promise<SSOConfig[]> {
    const result = await this.pg.query(
      `SELECT id, provider, organization_id as "organizationId", config, enabled,
              created_at as "createdAt", updated_at as "updatedAt"
       FROM enterprise_sso_configs
       WHERE organization_id = $1 AND enabled = true`,
      [organizationId]
    );

    return result.rows.map((row: any) => {
      row.config = JSON.parse(row.config);
      return row;
    });
  }

  /**
   * Update SSO config
   */
  async updateSSOConfig(id: string, dto: UpdateSSOConfigDTO): Promise<SSOConfig | null> {
    const { config, enabled } = dto;

    const updates: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (config !== undefined) {
      updates.push(`config = $${paramIndex++}`);
      values.push(JSON.stringify(config));
    }

    if (enabled !== undefined) {
      updates.push(`enabled = $${paramIndex++}`);
      values.push(enabled);
    }

    if (updates.length === 0) {
      return this.getSSOConfig(id);
    }

    values.push(id);

    const result = await this.pg.query(
      `UPDATE enterprise_sso_configs
       SET ${updates.join(', ')}, updated_at = NOW()
       WHERE id = $${paramIndex}
       RETURNING id, provider, organization_id as "organizationId", config, enabled,
                 created_at as "createdAt", updated_at as "updatedAt"`,
      values
    );

    if (result.rows.length === 0) {
      return null;
    }

    const ssoConfig = result.rows[0];
    ssoConfig.config = JSON.parse(ssoConfig.config);

    // Clear cached client if config changed
    if (config) {
      this.clients.delete(id);
    }

    return ssoConfig;
  }

  /**
   * Delete SSO config
   */
  async deleteSSOConfig(id: string): Promise<boolean> {
    this.clients.delete(id);

    const result = await this.pg.query(
      'DELETE FROM enterprise_sso_configs WHERE id = $1 RETURNING id',
      [id]
    );

    return result.rowCount > 0;
  }

  /**
   * Get or create OIDC client for SSO provider
   */
  private async getOIDCClient(ssoConfigId: string): Promise<Client | null> {
    // Check cache
    if (this.clients.has(ssoConfigId)) {
      return this.clients.get(ssoConfigId)!;
    }

    const config = await this.getSSOConfig(ssoConfigId);
    if (!config) {
      return null;
    }

    try {
      let issuerUrl: string;

      switch (config.provider) {
        case 'okta':
          issuerUrl = `https://${config.config.oktaDomain || config.config.domain}/oauth2/${config.config.authServer || 'default'}`;
          break;
        case 'auth0':
          issuerUrl = `https://${config.config.auth0Domain || config.config.domain}`;
          break;
        case 'azuread':
          issuerUrl = `https://login.microsoftonline.com/${config.config.tenantId}/v2.0`;
          break;
        case 'google':
          issuerUrl = 'https://accounts.google.com';
          break;
        default:
          return null;
      }

      const issuer = await Issuer.discover(issuerUrl);
      const client = new issuer.Client({
        client_id: config.config.clientId,
        client_secret: config.config.clientSecret,
        redirect_uris: [config.config.redirectUri],
        response_types: ['code'],
      });

      this.clients.set(ssoConfigId, client);
      return client;
    } catch (error) {
      console.error('Error creating OIDC client:', error);
      return null;
    }
  }

  /**
   * Generate authorization URL for SSO login
   */
  async getAuthorizationUrl(
    ssoConfigId: string,
    state?: string
  ): Promise<{ url: string; state: string } | null> {
    const client = await this.getOIDCClient(ssoConfigId);
    if (!client) {
      return null;
    }

    const codeVerifier = generators.codeVerifier();
    const codeChallenge = generators.codeChallenge(codeVerifier);
    const authState = state || generators.state();

    const url = client.authorizationUrl({
      scope: 'openid profile email',
      code_challenge: codeChallenge,
      code_challenge_method: 'S256',
      state: authState,
    });

    return { url, state: authState };
  }

  /**
   * Handle SSO callback and exchange code for tokens
   */
  async handleSSOCallback(
    ssoConfigId: string,
    code: string
  ): Promise<SSOAuthResult | null> {
    const client = await this.getOIDCClient(ssoConfigId);
    if (!client) {
      return null;
    }

    try {
      const tokenSet = await client.callback(
        (await this.getSSOConfig(ssoConfigId))!.config.redirectUri,
        { code },
        { code_verifier: generators.codeVerifier() }
      );

      const userinfo = await client.userinfo(tokenSet);

      // Find or create user mapping
      const userMapping = await this.findOrCreateUserMapping(
        ssoConfigId,
        userinfo.sub,
        userinfo.email,
        userinfo
      );

      // Generate JWT token
      const token = await generateToken(this.server, {
        userId: userMapping.userId,
        email: userMapping.email,
      });

      return {
        userId: userMapping.userId,
        token,
        isNewUser: userMapping.isNewUser,
      };
    } catch (error) {
      console.error('Error handling SSO callback:', error);
      return null;
    }
  }

  /**
   * Find or create user mapping from SSO
   */
  private async findOrCreateUserMapping(
    ssoConfigId: string,
    externalUserId: string,
    email: string,
    attributes: any
  ): Promise<SSOUserMapping & { isNewUser: boolean }> {
    const client = await this.pg.connect();

    try {
      await client.query('BEGIN');

      // Try to find existing mapping
      const existingResult = await client.query(
        `SELECT id, sso_config_id as "ssoConfigId", external_user_id as "externalUserId",
                user_id as "userId", email, attributes, last_login_at as "lastLoginAt",
                created_at as "createdAt"
         FROM enterprise_sso_users
         WHERE sso_config_id = $1 AND external_user_id = $2`,
        [ssoConfigId, externalUserId]
      );

      if (existingResult.rows.length > 0) {
        // Update last login
        await client.query(
          `UPDATE enterprise_sso_users
           SET last_login_at = NOW(), email = $3, attributes = $4
           WHERE id = $5`,
          [email, JSON.stringify(attributes || {}), existingResult.rows[0].id]
        );

        await client.query('COMMIT');

        return {
          ...existingResult.rows[0],
          attributes: JSON.parse(existingResult.rows[0].attributes || '{}'),
          isNewUser: false,
        };
      }

      // Find or create user by email
      const userResult = await client.query(
        'SELECT id FROM users WHERE email = $1',
        [email]
      );

      let userId: string;

      if (userResult.rows.length > 0) {
        userId = userResult.rows[0].id;
      } else {
        // Create new user
        const newUserResult = await client.query(
          'INSERT INTO users (email, name) VALUES ($1, $2) RETURNING id',
          [email, attributes?.name || '']
        );
        userId = newUserResult.rows[0].id;
      }

      // Create mapping
      const id = uuidv4();
      const mappingResult = await client.query(
        `INSERT INTO enterprise_sso_users (id, sso_config_id, external_user_id, user_id, email, attributes)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id, sso_config_id as "ssoConfigId", external_user_id as "externalUserId",
                   user_id as "userId", email, attributes, last_login_at as "lastLoginAt",
                   created_at as "createdAt"`,
        [id, ssoConfigId, externalUserId, userId, email, JSON.stringify(attributes || {})]
      );

      await client.query('COMMIT');

      return {
        ...mappingResult.rows[0],
        attributes: JSON.parse(mappingResult.rows[0].attributes || '{}'),
        isNewUser: userResult.rows.length === 0,
      };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Get user mappings by SSO config
   */
  async getUserMappings(
    ssoConfigId: string,
    options: { page?: number; limit?: number } = {}
  ): Promise<{
    data: SSOUserMapping[];
    pagination: { page: number; limit: number; total: number; totalPages: number };
  }> {
    const { page = 1, limit = 20 } = options;
    const offset = (page - 1) * limit;

    // Get total count
    const countResult = await this.pg.query(
      'SELECT COUNT(*) FROM enterprise_sso_users WHERE sso_config_id = $1',
      [ssoConfigId]
    );
    const total = parseInt(countResult.rows[0].count);

    // Get paginated results
    const result = await this.pg.query(
      `SELECT id, sso_config_id as "ssoConfigId", external_user_id as "externalUserId",
              user_id as "userId", email, attributes, last_login_at as "lastLoginAt",
              created_at as "createdAt"
       FROM enterprise_sso_users
       WHERE sso_config_id = $1
       ORDER BY created_at DESC
       LIMIT $2 OFFSET $3`,
      [ssoConfigId, limit, offset]
    );

    const mappings = result.rows.map((row: any) => {
      row.attributes = JSON.parse(row.attributes || '{}');
      return row;
    });

    return {
      data: mappings,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get user SSO info
   */
  async getUserSSOInfo(userId: string): Promise<SSOUserMapping[]> {
    const result = await this.pg.query(
      `SELECT id, sso_config_id as "ssoConfigId", external_user_id as "externalUserId",
              user_id as "userId", email, attributes, last_login_at as "lastLoginAt",
              created_at as "createdAt"
       FROM enterprise_sso_users
       WHERE user_id = $1`,
      [userId]
    );

    return result.rows.map((row: any) => {
      row.attributes = JSON.parse(row.attributes || '{}');
      return row;
    });
  }

  /**
   * Disconnect user from SSO
   */
  async disconnectUser(ssoConfigId: string, externalUserId: string): Promise<boolean> {
    const result = await this.pg.query(
      'DELETE FROM enterprise_sso_users WHERE sso_config_id = $1 AND external_user_id = $2',
      [ssoConfigId, externalUserId]
    );

    return result.rowCount > 0;
  }
}
