/**
 * Casbin Enforcer Implementation
 * Provides permission evaluation with condition support
 */

import { newEnforcer, FileAdapter, Enforcer } from 'casbin';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface AccessContext {
  userId: string;
  teamId?: string;
  timestamp?: Date;
  ipAddress?: string;
  userAgent?: string;
  metadata?: Record<string, any>;
}

export interface PermissionCondition {
  type: 'time_based' | 'day_based' | 'date_range' | 'duration' | 'ip_based' | 'custom';
  days?: string[];
  start_hour?: number;
  end_hour?: number;
  timezone?: string;
  start?: string;
  end?: string;
  duration?: string;
  allowed_ips?: string[];
  custom_eval?: string;
}

export class AccessControlEnforcer {
  private enforcer: Enforcer | null = null;
  private initialized = false;

  async initialize() {
    if (this.initialized) {
      return;
    }

    const modelPath = path.join(__dirname, 'model.conf');
    const policyPath = path.join(__dirname, 'policy.csv');

    try {
      // Create enforcer with file adapter
      this.enforcer = await newEnforcer(modelPath, new FileAdapter(policyPath));
      this.initialized = true;
    } catch (error) {
      console.error('Failed to initialize Casbin enforcer:', error);
      throw error;
    }
  }

  /**
   * Check if a subject has permission to perform an action on a resource
   */
  async checkPermission(
    subject: string,
    resource: string,
    action: string,
    context?: AccessContext
  ): Promise<boolean> {
    if (!this.enforcer) {
      await this.initialize();
    }

    // Get all policies that match the subject, resource, and action
    const policies = await this.enforcer!.getFilteredPolicy(0, subject, resource, action);

    if (policies.length === 0) {
      return false; // No policy means deny by default
    }

    // Check each policy and its conditions
    for (const policy of policies) {
      const [, , , eft, conditionsStr] = policy;

      // Skip if explicitly denied
      if (eft === 'deny') {
        continue;
      }

      // If there are no conditions, allow
      if (!conditionsStr || conditionsStr === '') {
        return true;
      }

      // Evaluate conditions
      try {
        const conditions: PermissionCondition = JSON.parse(conditionsStr);
        if (this.evaluateConditions(conditions, context)) {
          return true;
        }
      } catch (error) {
        console.error('Error evaluating conditions:', error);
        continue;
      }
    }

    return false;
  }

  /**
   * Evaluate permission conditions
   */
  private evaluateConditions(
    conditions: PermissionCondition,
    context?: AccessContext
  ): boolean {
    const now = context?.timestamp || new Date();

    switch (conditions.type) {
      case 'time_based':
        return this.evaluateTimeConditions(conditions, now);

      case 'day_based':
        return this.evaluateDayConditions(conditions, now);

      case 'date_range':
        return this.evaluateDateRangeConditions(conditions, now);

      case 'duration':
        return this.evaluateDurationConditions(conditions, context);

      case 'ip_based':
        return this.evaluateIpConditions(conditions, context);

      case 'custom':
        // Custom conditions would be evaluated by a plugin
        return true;

      default:
        return false;
    }
  }

  private evaluateTimeConditions(conditions: PermissionCondition, now: Date): boolean {
    if (conditions.start_hour === undefined || conditions.end_hour === undefined) {
      return false;
    }

    const hour = now.getUTCHours();
    return hour >= conditions.start_hour && hour < conditions.end_hour;
  }

  private evaluateDayConditions(conditions: PermissionCondition, now: Date): boolean {
    if (!conditions.days || conditions.days.length === 0) {
      return false;
    }

    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const currentDay = days[now.getDay()];
    return conditions.days.includes(currentDay);
  }

  private evaluateDateRangeConditions(conditions: PermissionCondition, now: Date): boolean {
    if (!conditions.start || !conditions.end) {
      return false;
    }

    const start = new Date(conditions.start);
    const end = new Date(conditions.end);
    return now >= start && now <= end;
  }

  private evaluateDurationConditions(conditions: PermissionCondition, context?: AccessContext): boolean {
    // This would check if the access is within the allowed duration
    // Implementation depends on how the duration is calculated
    return true;
  }

  private evaluateIpConditions(conditions: PermissionCondition, context?: AccessContext): boolean {
    if (!conditions.allowed_ips || !context?.ipAddress) {
      return false;
    }

    return conditions.allowed_ips.includes(context.ipAddress);
  }

  /**
   * Add a permission policy
   */
  async addPolicy(
    subject: string,
    resource: string,
    action: string,
    effect: 'allow' | 'deny' = 'allow',
    conditions?: PermissionCondition
  ): Promise<boolean> {
    if (!this.enforcer) {
      await this.initialize();
    }

    const conditionsStr = conditions ? JSON.stringify(conditions) : '';
    return await this.enforcer!.addPolicy(subject, resource, action, effect, conditionsStr);
  }

  /**
   * Remove a permission policy
   */
  async removePolicy(
    subject: string,
    resource: string,
    action: string
  ): Promise<boolean> {
    if (!this.enforcer) {
      await this.initialize();
    }

    return await this.enforcer!.removePolicy(subject, resource, action);
  }

  /**
   * Add a role inheritance rule
   */
  async addRole(user: string, role: string): Promise<boolean> {
    if (!this.enforcer) {
      await this.initialize();
    }

    return await this.enforcer!.addRoleForUser(user, role);
  }

  /**
   * Remove a role inheritance rule
   */
  async removeRole(user: string, role: string): Promise<boolean> {
    if (!this.enforcer) {
      await this.initialize();
    }

    return await this.enforcer!.deleteRoleForUser(user, role);
  }

  /**
   * Get all roles for a user
   */
  async getRoles(user: string): Promise<string[]> {
    if (!this.enforcer) {
      await this.initialize();
    }

    return await this.enforcer!.getRolesForUser(user);
  }

  /**
   * Get all permissions for a user
   */
  async getPermissions(user: string): Promise<string[][]> {
    if (!this.enforcer) {
      await this.initialize();
    }

    return await this.enforcer!.getPermissionsForUser(user);
  }

  /**
   * Get all users with a specific role
   */
  async getUsersWithRole(role: string): Promise<string[]> {
    if (!this.enforcer) {
      await this.initialize();
    }

    return await this.enforcer!.getUsersForRole(role);
  }

  /**
   * Save policy to file
   */
  async savePolicy(): Promise<boolean> {
    if (!this.enforcer) {
      return false;
    }

    return await this.enforcer!.savePolicy();
  }
}

// Singleton instance
let enforcerInstance: AccessControlEnforcer | null = null;

export function getEnforcer(): AccessControlEnforcer {
  if (!enforcerInstance) {
    enforcerInstance = new AccessControlEnforcer();
  }
  return enforcerInstance;
}

export function getEnforcerSync(): AccessControlEnforcer {
  if (!enforcerInstance) {
    enforcerInstance = new AccessControlEnforcer();
  }
  return enforcerInstance;
}
