/**
 * Role enumeration for RBAC (Role-Based Access Control)
 * Used with @Roles() decorator and RolesGuard
 */
export enum Role {
  SUPER_ADMIN = 'super_admin',
  ADMIN = 'admin',
  MODERATOR = 'moderator',
  USER = 'user',
  GUEST = 'guest',
}

/**
 * Role hierarchy - higher roles inherit permissions from lower roles
 */
export const ROLE_HIERARCHY: Record<Role, Role[]> = {
  [Role.SUPER_ADMIN]: [Role.ADMIN, Role.MODERATOR, Role.USER, Role.GUEST],
  [Role.ADMIN]: [Role.MODERATOR, Role.USER, Role.GUEST],
  [Role.MODERATOR]: [Role.USER, Role.GUEST],
  [Role.USER]: [Role.GUEST],
  [Role.GUEST]: [],
};

/**
 * Check if a role has access based on hierarchy
 */
export function hasRoleAccess(userRole: Role, requiredRole: Role): boolean {
  if (userRole === requiredRole) return true;
  return ROLE_HIERARCHY[userRole]?.includes(requiredRole) || false;
}
