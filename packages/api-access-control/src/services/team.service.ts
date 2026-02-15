/**
 * Team Service
 * Manage teams, members, and team roles
 */

import { v4 as uuidv4 } from 'uuid';
import { getEnforcer } from '../casbin/index.js';

export type TeamRole = 'owner' | 'admin' | 'member' | 'viewer';

export interface CreateTeamDTO {
  ownerId: string;
  name: string;
  description?: string;
  settings?: Record<string, any>;
}

export interface UpdateTeamDTO {
  name?: string;
  description?: string;
  settings?: Record<string, any>;
}

export interface Team {
  id: string;
  ownerId: string;
  name: string;
  description: string | null;
  settings: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

export interface AddMemberDTO {
  userId: string;
  role?: TeamRole;
  permissions?: Record<string, any>;
}

export interface UpdateMemberDTO {
  role?: TeamRole;
  permissions?: Record<string, any>;
}

export interface TeamMember {
  id: string;
  teamId: string;
  userId: string;
  role: TeamRole;
  permissions: Record<string, any>;
  joinedAt: Date;
  updatedAt: Date;
}

export interface MemberWithUser extends TeamMember {
  userEmail?: string;
  userName?: string;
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

export class TeamService {
  constructor(private pg: any) {}

  /**
   * Create a new team
   */
  async createTeam(dto: CreateTeamDTO): Promise<Team> {
    const { ownerId, name, description, settings } = dto;
    const id = uuidv4();

    const client = await this.pg.connect();

    try {
      await client.query('BEGIN');

      // Create team
      const result = await client.query(
        `INSERT INTO teams (id, owner_id, name, description, settings)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, owner_id as "ownerId", name, description, settings,
                   created_at as "createdAt", updated_at as "updatedAt"`,
        [id, ownerId, name, description, JSON.stringify(settings || {})]
      );

      const team = result.rows[0];

      // Add owner as a team member
      await this.addMemberToTeam(id, ownerId, 'owner', {}, client);

      // Add to Casbin
      const enforcer = getEnforcer();
      await enforcer.initialize();
      await enforcer.addRole(ownerId, `team_owner_${id}`);

      await client.query('COMMIT');

      return team;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Get team by ID
   */
  async getTeamById(id: string): Promise<Team | null> {
    const result = await this.pg.query(
      `SELECT id, owner_id as "ownerId", name, description, settings,
              created_at as "createdAt", updated_at as "updatedAt"
       FROM teams
       WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return null;
    }

    return result.rows[0];
  }

  /**
   * Get all teams for a user (where user is owner or member)
   */
  async getUserTeams(
    userId: string,
    options: PaginationOptions = {}
  ): Promise<PaginatedResult<Team>> {
    const {
      page = 1,
      limit = 20,
      sortBy = 'created_at',
      sortOrder = 'DESC',
    } = options;

    const offset = (page - 1) * limit;

    // Get total count
    const countResult = await this.pg.query(
      `SELECT COUNT(DISTINCT t.id)
       FROM teams t
       LEFT JOIN team_members tm ON t.id = tm.team_id
       WHERE t.owner_id = $1 OR tm.user_id = $1`,
      [userId]
    );
    const total = parseInt(countResult.rows[0].count);

    // Get paginated results
    const result = await this.pg.query(
      `SELECT DISTINCT t.id, t.owner_id as "ownerId", t.name, t.description,
              t.settings, t.created_at as "createdAt", t.updated_at as "updatedAt"
       FROM teams t
       LEFT JOIN team_members tm ON t.id = tm.team_id
       WHERE t.owner_id = $1 OR tm.user_id = $1
       ORDER BY t.${this.sanitizeSortField(sortBy)} ${sortOrder}
       LIMIT $2 OFFSET $3`,
      [userId, limit, offset]
    );

    return {
      data: result.rows,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Update team
   */
  async updateTeam(id: string, dto: UpdateTeamDTO): Promise<Team | null> {
    const { name, description, settings } = dto;

    const updates: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (name !== undefined) {
      updates.push(`name = $${paramIndex++}`);
      values.push(name);
    }

    if (description !== undefined) {
      updates.push(`description = $${paramIndex++}`);
      values.push(description);
    }

    if (settings !== undefined) {
      updates.push(`settings = $${paramIndex++}`);
      values.push(JSON.stringify(settings));
    }

    if (updates.length === 0) {
      return this.getTeamById(id);
    }

    values.push(id);

    const result = await this.pg.query(
      `UPDATE teams
       SET ${updates.join(', ')}, updated_at = NOW()
       WHERE id = $${paramIndex}
       RETURNING id, owner_id as "ownerId", name, description, settings,
                 created_at as "createdAt", updated_at as "updatedAt"`,
      values
    );

    if (result.rows.length === 0) {
      return null;
    }

    return result.rows[0];
  }

  /**
   * Delete team
   */
  async deleteTeam(id: string): Promise<boolean> {
    const client = await this.pg.connect();

    try {
      await client.query('BEGIN');

      // Get all members before deleting
      const membersResult = await client.query(
        'SELECT user_id FROM team_members WHERE team_id = $1',
        [id]
      );

      // Delete team (cascade will delete members)
      const result = await client.query(
        'DELETE FROM teams WHERE id = $1 RETURNING id',
        [id]
      );

      // Remove Casbin roles
      const enforcer = getEnforcer();
      await enforcer.initialize();

      for (const row of membersResult.rows) {
        await enforcer.removeRole(row.user_id, `team_owner_${id}`);
        await enforcer.removeRole(row.user_id, `team_admin_${id}`);
        await enforcer.removeRole(row.user_id, `team_member_${id}`);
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
   * Add member to team
   */
  async addMember(teamId: string, dto: AddMemberDTO): Promise<TeamMember | null> {
    return this.addMemberToTeam(
      teamId,
      dto.userId,
      dto.role || 'member',
      dto.permissions || {}
    );
  }

  /**
   * Internal method to add member to team
   */
  private async addMemberToTeam(
    teamId: string,
    userId: string,
    role: TeamRole,
    permissions: Record<string, any>,
    client?: any
  ): Promise<TeamMember | null> {
    const shouldManageTransaction = !client;
    const externalClient = client;

    if (shouldManageTransaction) {
      client = await this.pg.connect();
      await client.query('BEGIN');
    }

    try {
      const id = uuidv4();

      const result = await client!.query(
        `INSERT INTO team_members (id, team_id, user_id, role, permissions)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (team_id, user_id) DO UPDATE
         SET role = $4, permissions = $5, updated_at = NOW()
         RETURNING id, team_id as "teamId", user_id as "userId", role, permissions,
                   joined_at as "joinedAt", updated_at as "updatedAt"`,
        [id, teamId, userId, role, JSON.stringify(permissions)]
      );

      const member = result.rows[0];

      // Add to Casbin
      const enforcer = getEnforcer();
      await enforcer.initialize();
      await enforcer.addRole(userId, `team_${role}_${teamId}`);

      if (shouldManageTransaction) {
        await client!.query('COMMIT');
        client!.release();
      }

      return member;
    } catch (error) {
      if (shouldManageTransaction) {
        await client!.query('ROLLBACK');
        client!.release();
      }
      throw error;
    }
  }

  /**
   * Get team members
   */
  async getTeamMembers(
    teamId: string,
    options: PaginationOptions = {}
  ): Promise<PaginatedResult<MemberWithUser>> {
    const {
      page = 1,
      limit = 20,
      sortBy = 'joined_at',
      sortOrder = 'ASC',
    } = options;

    const offset = (page - 1) * limit;

    // Get total count
    const countResult = await this.pg.query(
      'SELECT COUNT(*) FROM team_members WHERE team_id = $1',
      [teamId]
    );
    const total = parseInt(countResult.rows[0].count);

    // Get paginated results with user info
    const result = await this.pg.query(
      `SELECT tm.id, tm.team_id as "teamId", tm.user_id as "userId", tm.role,
              tm.permissions, tm.joined_at as "joinedAt", tm.updated_at as "updatedAt",
              u.email as "userEmail", u.name as "userName"
       FROM team_members tm
       LEFT JOIN users u ON tm.user_id = u.id
       WHERE tm.team_id = $1
       ORDER BY tm.${this.sanitizeSortField(sortBy)} ${sortOrder}
       LIMIT $2 OFFSET $3`,
      [teamId, limit, offset]
    );

    const members = result.rows.map((row: any) => {
      row.permissions = JSON.parse(row.permissions || '{}');
      return row;
    });

    return {
      data: members,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Update team member
   */
  async updateMember(
    teamId: string,
    userId: string,
    dto: UpdateMemberDTO
  ): Promise<TeamMember | null> {
    const { role, permissions } = dto;

    const updates: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (role !== undefined) {
      updates.push(`role = $${paramIndex++}`);
      values.push(role);
    }

    if (permissions !== undefined) {
      updates.push(`permissions = $${paramIndex++}`);
      values.push(JSON.stringify(permissions));
    }

    if (updates.length === 0) {
      return this.getMember(teamId, userId);
    }

    values.push(teamId, userId);

    const result = await this.pg.query(
      `UPDATE team_members
       SET ${updates.join(', ')}, updated_at = NOW()
       WHERE team_id = $${paramIndex++} AND user_id = $${paramIndex++}
       RETURNING id, team_id as "teamId", user_id as "userId", role, permissions,
                 joined_at as "joinedAt", updated_at as "updatedAt"`,
      values
    );

    if (result.rows.length === 0) {
      return null;
    }

    const member = result.rows[0];
    member.permissions = JSON.parse(member.permissions || '{}');

    // Update Casbin roles
    const enforcer = getEnforcer();
    await enforcer.initialize();

    // Remove old roles
    await enforcer.removeRole(userId, `team_owner_${teamId}`);
    await enforcer.removeRole(userId, `team_admin_${teamId}`);
    await enforcer.removeRole(userId, `team_member_${teamId}`);
    await enforcer.removeRole(userId, `team_viewer_${teamId}`);

    // Add new role
    await enforcer.addRole(userId, `team_${member.role}_${teamId}`);

    return member;
  }

  /**
   * Remove team member
   */
  async removeMember(teamId: string, userId: string): Promise<boolean> {
    const result = await this.pg.query(
      'DELETE FROM team_members WHERE team_id = $1 AND user_id = $2 RETURNING role',
      [teamId, userId]
    );

    if (result.rowCount === 0) {
      return false;
    }

    // Remove from Casbin
    const enforcer = getEnforcer();
    await enforcer.initialize();

    await enforcer.removeRole(userId, `team_owner_${teamId}`);
    await enforcer.removeRole(userId, `team_admin_${teamId}`);
    await enforcer.removeRole(userId, `team_member_${teamId}`);
    await enforcer.removeRole(userId, `team_viewer_${teamId}`);

    return true;
  }

  /**
   * Get team member
   */
  async getMember(teamId: string, userId: string): Promise<TeamMember | null> {
    const result = await this.pg.query(
      `SELECT id, team_id as "teamId", user_id as "userId", role, permissions,
              joined_at as "joinedAt", updated_at as "updatedAt"
       FROM team_members
       WHERE team_id = $1 AND user_id = $2`,
      [teamId, userId]
    );

    if (result.rows.length === 0) {
      return null;
    }

    const member = result.rows[0];
    member.permissions = JSON.parse(member.permissions || '{}');

    return member;
  }

  /**
   * Check if user is member of team
   */
  async isTeamMember(teamId: string, userId: string): Promise<boolean> {
    const result = await this.pg.query(
      'SELECT 1 FROM team_members WHERE team_id = $1 AND user_id = $2',
      [teamId, userId]
    );

    return result.rowCount > 0;
  }

  /**
   * Get user's role in team
   */
  async getTeamRole(teamId: string, userId: string): Promise<TeamRole | null> {
    const member = await this.getMember(teamId, userId);
    return member?.role || null;
  }

  /**
   * Get teams where user has specific role
   */
  async getTeamsByRole(userId: string, role: TeamRole): Promise<Team[]> {
    const result = await this.pg.query(
      `SELECT t.id, t.owner_id as "ownerId", t.name, t.description,
              t.settings, t.created_at as "createdAt", t.updated_at as "updatedAt"
       FROM teams t
       INNER JOIN team_members tm ON t.id = tm.team_id
       WHERE tm.user_id = $1 AND tm.role = $2`,
      [userId, role]
    );

    return result.rows;
  }

  /**
   * Sanitize sort field to prevent SQL injection
   */
  private sanitizeSortField(field: string): string {
    const allowedFields = [
      'id',
      'team_id',
      'user_id',
      'role',
      'joined_at',
      'updated_at',
      'created_at',
      'name',
    ];
    const sanitized = field.replace(/[^a-zA-Z0-9_]/g, '');

    if (!allowedFields.includes(sanitized)) {
      return 'joined_at';
    }

    return sanitized;
  }
}
