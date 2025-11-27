import { SetMetadata } from '@nestjs/common';
import { Role } from '@common/constants/roles.constant';

export const ROLES_KEY = 'roles';

/**
 * Decorator to specify which roles can access a route
 * Works in conjunction with RolesGuard
 *
 * @example
 * @Roles(Role.ADMIN, Role.MODERATOR)
 * @Get('admin-only')
 * getAdminData() {}
 */
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
