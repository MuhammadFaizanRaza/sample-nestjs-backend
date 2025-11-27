/**
 * Fine-grained permissions for RBAC
 * Used with @Permissions() decorator and PermissionsGuard
 */
export enum Permission {
  // User permissions
  USER_CREATE = 'user:create',
  USER_READ = 'user:read',
  USER_UPDATE = 'user:update',
  USER_DELETE = 'user:delete',
  USER_LIST = 'user:list',

  // Profile permissions
  PROFILE_READ = 'profile:read',
  PROFILE_UPDATE = 'profile:update',

  // Admin permissions
  ADMIN_ACCESS = 'admin:access',
  ADMIN_USERS_MANAGE = 'admin:users:manage',
  ADMIN_ROLES_MANAGE = 'admin:roles:manage',
  ADMIN_SETTINGS_MANAGE = 'admin:settings:manage',

  // Content permissions
  CONTENT_CREATE = 'content:create',
  CONTENT_READ = 'content:read',
  CONTENT_UPDATE = 'content:update',
  CONTENT_DELETE = 'content:delete',
  CONTENT_PUBLISH = 'content:publish',

  // System permissions
  SYSTEM_LOGS_VIEW = 'system:logs:view',
  SYSTEM_METRICS_VIEW = 'system:metrics:view',
  SYSTEM_HEALTH_VIEW = 'system:health:view',
}

/**
 * Default permissions for each role
 */
export const ROLE_PERMISSIONS: Record<string, Permission[]> = {
  super_admin: Object.values(Permission),
  admin: [
    Permission.USER_CREATE,
    Permission.USER_READ,
    Permission.USER_UPDATE,
    Permission.USER_DELETE,
    Permission.USER_LIST,
    Permission.ADMIN_ACCESS,
    Permission.ADMIN_USERS_MANAGE,
    Permission.CONTENT_CREATE,
    Permission.CONTENT_READ,
    Permission.CONTENT_UPDATE,
    Permission.CONTENT_DELETE,
    Permission.CONTENT_PUBLISH,
    Permission.SYSTEM_LOGS_VIEW,
    Permission.SYSTEM_METRICS_VIEW,
    Permission.SYSTEM_HEALTH_VIEW,
  ],
  moderator: [
    Permission.USER_READ,
    Permission.USER_LIST,
    Permission.CONTENT_CREATE,
    Permission.CONTENT_READ,
    Permission.CONTENT_UPDATE,
    Permission.CONTENT_PUBLISH,
  ],
  user: [
    Permission.PROFILE_READ,
    Permission.PROFILE_UPDATE,
    Permission.CONTENT_CREATE,
    Permission.CONTENT_READ,
  ],
  guest: [Permission.CONTENT_READ],
};
