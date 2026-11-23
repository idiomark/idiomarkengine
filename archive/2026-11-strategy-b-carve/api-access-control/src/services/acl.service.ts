/**
 * ACL Service
 * Profile Access Control List management and selective disclosure
 */

import { v4 as uuidv4 } from 'uuid';
import { getEnforcer } from '../casbin/index.js';

export type PermissionLevel = 'read' | 'write' | 'admin' | 'owner';
export type GranteeType = 'user' | 'team';
export type VisibilityLevel = 'public' | 'shared' | 'private';

export interface CreateACLDTO {
  profileId: string;
  grantedTo: string;
  granteeType: GranteeType;
  permissionLevel: PermissionLevel;
  conditions?: Record<string, any>;
  grantedBy: string;
  expiresAt?: Date;
}

export interface UpdateACLDTO {
  permissionLevel?: PermissionLevel;
  conditions?: Record<string, any>;
  expiresAt?: Date;
}

export interface ProfileACL {
  id: string;
  profileId: string;
  grantedTo: string;
  granteeType: GranteeType;
  permissionLevel: PermissionLevel;
  conditions: Record<string, any>;
  grantedBy: string;
  grantedAt: Date;
  expiresAt: Date | null;
}

export interface SelectiveDisclosureDTO {
  profileId: string;
  fieldPath: string;
  visibility: VisibilityLevel;
  allowedGrantees?: string[];
}

export interface SelectiveDisclosure {
  id: string;
  profileId: string;
  fieldPath: string;
  visibility: VisibilityLevel;
  allowedGrantees: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ProfileAccessCheck {
  profileId: string;
  userId: string;
  action: 'read' | 'write' | 'admin' | 'delete';
}

export interface PaginationOptions {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export interface PaginatedResult<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export class ACLService {
  constructor(private pg: any) {}

  /**
   * Set ACL for a profile
   */
  async setACL(dto: CreateACLDTO): Promise<ProfileACL> {
    const {
      profileId,
      grantedTo,
      granteeType,
      permissionLevel,
      conditions,
      grantedBy,
      expiresAt,
    } = dto;

    const id = uuidv4();

    const client = await this.pg.connect();

    try {
      await client.query('BEGIN');

      const result = await client.query(
        `INSERT INTO profile_acls (id, profile_id, granted_to, grantee_type, permission_level,
                                   conditions, granted_by, expires_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         ON CONFLICT (profile_id, granted_to, grantee_type)
         DO UPDATE SET permission_level = $5, conditions = $6, expires_at = $8
         RETURNING id, profile_id as "profileId", granted_to as "grantedTo",
                   grantee_type as "granteeType", permission_level as "permissionLevel",
                   conditions, granted_by as "grantedBy", granted_at as "grantedAt",
                   expires_at as "expiresAt"`,
        [
          id,
          profileId,
          grantedTo,
          granteeType,
          permissionLevel,
          conditions ? JSON.stringify(conditions) : null,
          grantedBy,
          expiresAt,
        ]
      );

      const acl = result.rows[0];
      acl.conditions = JSON.parse(acl.conditions || '{}');

      // Add to Casbin
      const enforcer = getEnforcer();
      await enforcer.initialize();

      const subject = granteeType === 'team' ? `team_${grantedTo}` : grantedTo;
      await enforcer.addPolicy(subject, `profile:${profileId}`, permissionLevel, 'allow', conditions);

      await client.query('COMMIT');

      return acl;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Get ACL for a profile
   */
  async getProfileACL(profileId: string): Promise<ProfileACL[]> {
    const result = await this.pg.query(
      `SELECT id, profile_id as "profileId", granted_to as "grantedTo",
              grantee_type as "granteeType", permission_level as "permissionLevel",
              conditions, granted_by as "grantedBy", granted_at as "grantedAt",
              expires_at as "expiresAt"
       FROM profile_acls
       WHERE profile_id = $1
       ORDER BY granted_at DESC`,
      [profileId]
    );

    return result.rows.map((row: any) => {
      row.conditions = JSON.parse(row.conditions || '{}');
      return row;
    });
  }

  /**
   * Get ACL entry by ID
   */
  async getACLById(id: string): Promise<ProfileACL | null> {
    const result = await this.pg.query(
      `SELECT id, profile_id as "profileId", granted_to as "grantedTo",
              grantee_type as "granteeType", permission_level as "permissionLevel",
              conditions, granted_by as "grantedBy", granted_at as "grantedAt",
              expires_at as "expiresAt"
       FROM profile_acls
       WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return null;
    }

    const acl = result.rows[0];
    acl.conditions = JSON.parse(acl.conditions || '{}');

    return acl;
  }

  /**
   * Update ACL entry
   */
  async updateACL(id: string, dto: UpdateACLDTO): Promise<ProfileACL | null> {
    const { permissionLevel, conditions, expiresAt } = dto;

    const updates: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (permissionLevel !== undefined) {
      updates.push(`permission_level = $${paramIndex++}`);
      values.push(permissionLevel);
    }

    if (conditions !== undefined) {
      updates.push(`conditions = $${paramIndex++}`);
      values.push(conditions ? JSON.stringify(conditions) : null);
    }

    if (expiresAt !== undefined) {
      updates.push(`expires_at = $${paramIndex++}`);
      values.push(expiresAt);
    }

    if (updates.length === 0) {
      return this.getACLById(id);
    }

    values.push(id);

    const client = await this.pg.connect();

    try {
      await client.query('BEGIN');

      // Get old ACL before updating
      const oldACL = await this.getACLById(id);
      if (!oldACL) {
        await client.query('ROLLBACK');
        return null;
      }

      const result = await client.query(
        `UPDATE profile_acls
         SET ${updates.join(', ')}
         WHERE id = $${paramIndex}
         RETURNING id, profile_id as "profileId", granted_to as "grantedTo",
                   grantee_type as "granteeType", permission_level as "permissionLevel",
                   conditions, granted_by as "grantedBy", granted_at as "grantedAt",
                   expires_at as "expiresAt"`,
        values
      );

      if (result.rows.length === 0) {
        await client.query('ROLLBACK');
        return null;
      }

      const acl = result.rows[0];
      acl.conditions = JSON.parse(acl.conditions || '{}');

      // Update Casbin
      const enforcer = getEnforcer();
      await enforcer.initialize();

      const subject = oldACL.granteeType === 'team' ? `team_${oldACL.grantedTo}` : oldACL.grantedTo;
      await enforcer.removePolicy(subject, `profile:${oldACL.profileId}`, oldACL.permissionLevel);
      await enforcer.addPolicy(subject, `profile:${acl.profileId}`, acl.permissionLevel, 'allow', acl.conditions);

      await client.query('COMMIT');

      return acl;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Delete ACL entry
   */
  async deleteACL(id: string): Promise<boolean> {
    const client = await this.pg.connect();

    try {
      await client.query('BEGIN');

      // Get ACL before deleting
      const acl = await this.getACLById(id);
      if (!acl) {
        await client.query('ROLLBACK');
        return false;
      }

      const result = await client.query(
        'DELETE FROM profile_acls WHERE id = $1 RETURNING id',
        [id]
      );

      // Remove from Casbin
      const enforcer = getEnforcer();
      await enforcer.initialize();

      const subject = acl.granteeType === 'team' ? `team_${acl.grantedTo}` : acl.grantedTo;
      await enforcer.removePolicy(subject, `profile:${acl.profileId}`, acl.permissionLevel);

      await client.query('COMMIT');

      return result.rowCount > 0;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Clear all ACLs for a profile
   */
  async clearProfileACL(profileId: string): Promise<boolean> {
    const client = await this.pg.connect();

    try {
      await client.query('BEGIN');

      // Get all ACLs before deleting
      const acls = await this.getProfileACL(profileId);

      const result = await client.query(
        'DELETE FROM profile_acls WHERE profile_id = $1',
        [profileId]
      );

      // Remove from Casbin
      const enforcer = getEnforcer();
      await enforcer.initialize();

      for (const acl of acls) {
        const subject = acl.granteeType === 'team' ? `team_${acl.grantedTo}` : acl.grantedTo;
        await enforcer.removePolicy(subject, `profile:${profileId}`, acl.permissionLevel);
      }

      await client.query('COMMIT');

      return result.rowCount > 0;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Check profile access
   */
  async checkProfileAccess(check: ProfileAccessCheck): Promise<boolean> {
    const { profileId, userId, action } = check;

    const client = await this.pg.connect();

    try {
      // Check if user has direct ACL
      const directResult = await client.query(
        `SELECT permission_level, expires_at
         FROM profile_acls
         WHERE profile_id = $1 AND granted_to = $2 AND grantee_type = 'user'
         AND (expires_at IS NULL OR expires_at > NOW())`,
        [profileId, userId]
      );

      if (directResult.rows.length > 0) {
        return this.hasSufficientPermission(directResult.rows[0].permission_level, action);
      }

      // Check if user is member of a team with ACL
      const teamResult = await client.query(
        `SELECT pa.permission_level, pa.expires_at
         FROM profile_acls pa
         INNER JOIN team_members tm ON pa.granted_to = tm.team_id
         WHERE pa.profile_id = $1 AND tm.user_id = $2 AND pa.grantee_type = 'team'
         AND (pa.expires_at IS NULL OR pa.expires_at > NOW())`,
        [profileId, userId]
      );

      if (teamResult.rows.length > 0) {
        // Use the highest permission level
        const permissions = teamResult.rows.map((row: any) => row.permission_level);
        const highestLevel = this.getHighestPermissionLevel(permissions);
        return this.hasSufficientPermission(highestLevel, action);
      }

      // Check with Casbin
      const enforcer = getEnforcer();
      await enforcer.initialize();
      return await enforcer.checkPermission(userId, `profile:${profileId}`, action);
    } finally {
      client.release();
    }
  }

  /**
   * Set selective disclosure for a field
   */
  async setSelectiveDisclosure(dto: SelectiveDisclosureDTO): Promise<SelectiveDisclosure> {
    const { profileId, fieldPath, visibility, allowedGrantees = [] } = dto;

    const id = uuidv4();

    const result = await this.pg.query(
      `INSERT INTO selective_disclosure (id, profile_id, field_path, visibility, allowed_grantees)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (profile_id, field_path)
       DO UPDATE SET visibility = $4, allowed_grantees = $5, updated_at = NOW()
       RETURNING id, profile_id as "profileId", field_path as "fieldPath",
                 visibility, allowed_grantees as "allowedGrantees",
                 created_at as "createdAt", updated_at as "updatedAt"`,
      [id, profileId, fieldPath, visibility, JSON.stringify(allowedGrantees)]
    );

    const disclosure = result.rows[0];
    disclosure.allowedGrantees = JSON.parse(disclosure.allowedGrantees);

    return disclosure;
  }

  /**
   * Get selective disclosure settings for a profile
   */
  async getSelectiveDisclosures(profileId: string): Promise<SelectiveDisclosure[]> {
    const result = await this.pg.query(
      `SELECT id, profile_id as "profileId", field_path as "fieldPath",
              visibility, allowed_grantees as "allowedGrantees",
              created_at as "createdAt", updated_at as "updatedAt"
       FROM selective_disclosure
       WHERE profile_id = $1
       ORDER BY field_path`,
      [profileId]
    );

    return result.rows.map((row: any) => {
      row.allowedGrantees = JSON.parse(row.allowedGrantees || '[]');
      return row;
    });
  }

  /**
   * Check if user can see a specific field
   */
  async canSeeField(
    profileId: string,
    fieldPath: string,
    userId: string
  ): Promise<boolean> {
    const result = await this.pg.query(
      `SELECT visibility, allowed_grantees
       FROM selective_disclosure
       WHERE profile_id = $1 AND field_path = $2`,
      [profileId, fieldPath]
    );

    if (result.rows.length === 0) {
      // Default to private if no setting
      return false;
    }

    const disclosure = result.rows[0];
    const allowedGrantees = JSON.parse(disclosure.allowed_grantees || '[]');

    // Public fields are visible to everyone
    if (disclosure.visibility === 'public') {
      return true;
    }

    // Private fields are only visible to owner
    if (disclosure.visibility === 'private') {
      // Would need to check if user is the profile owner
      return false;
    }

    // Shared fields are visible to allowed grantees
    if (disclosure.visibility === 'shared') {
      return allowedGrantees.includes(userId);
    }

    return false;
  }

  /**
   * Get visible fields for a user
   */
  async getVisibleFields(profileId: string, userId: string): Promise<string[]> {
    const result = await this.pg.query(
      `SELECT field_path, visibility, allowed_grantees
       FROM selective_disclosure
       WHERE profile_id = $1`,
      [profileId]
    );

    const visibleFields: string[] = [];

    for (const row of result.rows) {
      const allowedGrantees = JSON.parse(row.allowed_grantees || '[]');

      if (row.visibility === 'public') {
        visibleFields.push(row.field_path);
      } else if (row.visibility === 'shared' && allowedGrantees.includes(userId)) {
        visibleFields.push(row.field_path);
      }
      // Private fields are not included
    }

    return visibleFields;
  }

  /**
   * Delete selective disclosure setting
   */
  async deleteSelectiveDisclosure(profileId: string, fieldPath: string): Promise<boolean> {
    const result = await this.pg.query(
      'DELETE FROM selective_disclosure WHERE profile_id = $1 AND field_path = $2',
      [profileId, fieldPath]
    );

    return result.rowCount > 0;
  }

  /**
   * Helper: Check if permission level is sufficient for action
   */
  private hasSufficientPermission(permissionLevel: string, action: string): boolean {
    const levels = { read: 1, write: 2, admin: 3, owner: 4 };
    const requirements: Record<string, number> = {
      read: 1,
      write: 2,
      admin: 3,
      delete: 4,
    };

    return (levels[permissionLevel as keyof typeof levels] || 0) >= (requirements[action] || 0);
  }

  /**
   * Helper: Get highest permission level from array
   */
  private getHighestPermissionLevel(levels: string[]): PermissionLevel {
    const priorities: Record<string, number> = {
      read: 1,
      write: 2,
      admin: 3,
      owner: 4,
    };

    let highest = levels[0] as PermissionLevel;
    let highestPriority = priorities[highest] || 0;

    for (const level of levels) {
      const priority = priorities[level] || 0;
      if (priority > highestPriority) {
        highest = level as PermissionLevel;
        highestPriority = priority;
      }
    }

    return highest;
  }
}
