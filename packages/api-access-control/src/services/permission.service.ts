/**
 * Permission Service
 * CRUD operations for managing permissions
 */

import { v4 as uuidv4 } from 'uuid';
import { getEnforcer, PermissionCondition } from '../casbin/index.js';

export interface CreatePermissionDTO {
  userId: string;
  resource: string;
  action: string;
  conditions?: PermissionCondition;
}

export interface UpdatePermissionDTO {
  action?: string;
  conditions?: PermissionCondition;
}

export interface Permission {
  id: string;
  userId: string;
  resource: string;
  action: string;
  conditions?: PermissionCondition;
  createdAt: Date;
  updatedAt: Date;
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

export class PermissionService {
  constructor(private pg: any) {}

  /**
   * Create a new permission
   */
  async createPermission(dto: CreatePermissionDTO): Promise<Permission> {
    const { userId, resource, action, conditions } = dto;
    const id = uuidv4();

    const client = await this.pg.connect();

    try {
      await client.query('BEGIN');

      // Insert permission into database
      const result = await client.query(
        `INSERT INTO permissions (id, user_id, resource, action, conditions)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, user_id as "userId", resource, action, conditions,
                   created_at as "createdAt", updated_at as "updatedAt"`,
        [id, userId, resource, action, conditions ? JSON.stringify(conditions) : null]
      );

      const permission = result.rows[0];

      // Parse conditions if exists
      if (permission.conditions) {
        permission.conditions = JSON.parse(permission.conditions);
      }

      // Add policy to Casbin
      const enforcer = getEnforcer();
      await enforcer.initialize();
      await enforcer.addPolicy(userId, resource, action, 'allow', conditions);

      await client.query('COMMIT');

      return permission;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Get permission by ID
   */
  async getPermissionById(id: string): Promise<Permission | null> {
    const result = await this.pg.query(
      `SELECT id, user_id as "userId", resource, action, conditions,
              created_at as "createdAt", updated_at as "updatedAt"
       FROM permissions
       WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return null;
    }

    const permission = result.rows[0];

    if (permission.conditions) {
      permission.conditions = JSON.parse(permission.conditions);
    }

    return permission;
  }

  /**
   * Get all permissions for a user
   */
  async getUserPermissions(
    userId: string,
    options: PaginationOptions = {}
  ): Promise<PaginatedResult<Permission>> {
    const {
      page = 1,
      limit = 20,
      sortBy = 'created_at',
      sortOrder = 'DESC',
    } = options;

    const offset = (page - 1) * limit;

    // Get total count
    const countResult = await this.pg.query(
      'SELECT COUNT(*) FROM permissions WHERE user_id = $1',
      [userId]
    );
    const total = parseInt(countResult.rows[0].count);

    // Get paginated results
    const result = await this.pg.query(
      `SELECT id, user_id as "userId", resource, action, conditions,
              created_at as "createdAt", updated_at as "updatedAt"
       FROM permissions
       WHERE user_id = $1
       ORDER BY ${this.sanitizeSortField(sortBy)} ${sortOrder}
       LIMIT $2 OFFSET $3`,
      [userId, limit, offset]
    );

    const permissions = result.rows.map((row: any) => {
      if (row.conditions) {
        row.conditions = JSON.parse(row.conditions);
      }
      return row;
    });

    return {
      data: permissions,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * List all permissions (admin only)
   */
  async listPermissions(
    filters: { userId?: string; resource?: string; action?: string },
    options: PaginationOptions = {}
  ): Promise<PaginatedResult<Permission>> {
    const {
      page = 1,
      limit = 20,
      sortBy = 'created_at',
      sortOrder = 'DESC',
    } = options;

    const offset = (page - 1) * limit;

    // Build WHERE clause
    const conditions: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (filters.userId) {
      conditions.push(`user_id = $${paramIndex++}`);
      values.push(filters.userId);
    }

    if (filters.resource) {
      conditions.push(`resource = $${paramIndex++}`);
      values.push(filters.resource);
    }

    if (filters.action) {
      conditions.push(`action = $${paramIndex++}`);
      values.push(filters.action);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Get total count
    const countResult = await this.pg.query(
      `SELECT COUNT(*) FROM permissions ${whereClause}`,
      values
    );
    const total = parseInt(countResult.rows[0].count);

    // Get paginated results
    const result = await this.pg.query(
      `SELECT id, user_id as "userId", resource, action, conditions,
              created_at as "createdAt", updated_at as "updatedAt"
       FROM permissions
       ${whereClause}
       ORDER BY ${this.sanitizeSortField(sortBy)} ${sortOrder}
       LIMIT $${paramIndex++} OFFSET $${paramIndex++}`,
      [...values, limit, offset]
    );

    const permissions = result.rows.map((row: any) => {
      if (row.conditions) {
        row.conditions = JSON.parse(row.conditions);
      }
      return row;
    });

    return {
      data: permissions,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Update permission
   */
  async updatePermission(
    id: string,
    dto: UpdatePermissionDTO
  ): Promise<Permission | null> {
    const { action, conditions } = dto;

    const updates: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (action !== undefined) {
      updates.push(`action = $${paramIndex++}`);
      values.push(action);
    }

    if (conditions !== undefined) {
      updates.push(`conditions = $${paramIndex++}`);
      values.push(conditions ? JSON.stringify(conditions) : null);
    }

    if (updates.length === 0) {
      return this.getPermissionById(id);
    }

    values.push(id);

    const result = await this.pg.query(
      `UPDATE permissions
       SET ${updates.join(', ')}, updated_at = NOW()
       WHERE id = $${paramIndex}
       RETURNING id, user_id as "userId", resource, action, conditions,
                 created_at as "createdAt", updated_at as "updatedAt"`,
      values
    );

    if (result.rows.length === 0) {
      return null;
    }

    const permission = result.rows[0];

    if (permission.conditions) {
      permission.conditions = JSON.parse(permission.conditions);
    }

    // Update Casbin policy
    const enforcer = getEnforcer();
    await enforcer.initialize();
    await enforcer.removePolicy(permission.userId, permission.resource, permission.action);
    await enforcer.addPolicy(
      permission.userId,
      permission.resource,
      permission.action,
      'allow',
      conditions
    );

    return permission;
  }

  /**
   * Delete permission
   */
  async deletePermission(id: string): Promise<boolean> {
    const client = await this.pg.connect();

    try {
      await client.query('BEGIN');

      // Get permission before deleting
      const permission = await this.getPermissionById(id);

      if (!permission) {
        await client.query('ROLLBACK');
        return false;
      }

      // Delete from database
      const result = await client.query(
        'DELETE FROM permissions WHERE id = $1 RETURNING id',
        [id]
      );

      // Remove from Casbin
      const enforcer = getEnforcer();
      await enforcer.initialize();
      await enforcer.removePolicy(permission.userId, permission.resource, permission.action);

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
   * Check if user has specific permission
   */
  async checkUserPermission(
    userId: string,
    resource: string,
    action: string,
    context?: any
  ): Promise<boolean> {
    const enforcer = getEnforcer();
    await enforcer.initialize();

    return await enforcer.checkPermission(userId, resource, action, {
      userId,
      timestamp: new Date(),
      ...context,
    });
  }

  /**
   * Get all resources a user has access to
   */
  async getUserAccessibleResources(
    userId: string,
    action: string
  ): Promise<string[]> {
    const result = await this.pg.query(
      `SELECT DISTINCT resource
       FROM permissions
       WHERE user_id = $1 AND (action = $2 OR action = '*')`,
      [userId, action]
    );

    return result.rows.map((row: any) => row.resource);
  }

  /**
   * Sanitize sort field to prevent SQL injection
   */
  private sanitizeSortField(field: string): string {
    const allowedFields = ['id', 'user_id', 'resource', 'action', 'created_at', 'updated_at'];
    const sanitized = field.replace(/[^a-zA-Z0-9_]/g, '');

    if (!allowedFields.includes(sanitized)) {
      return 'created_at';
    }

    return sanitized;
  }
}
