import { SetMetadata } from '@nestjs/common';
import { Permission } from '@common/constants/permissions.constant';

export const PERMISSIONS_KEY = 'permissions';

/**
 * Decorator for fine-grained permission-based access control
 * Works with PermissionsGuard for checking specific permissions
 *
 * @example
 * @Permissions(Permission.USER_CREATE, Permission.USER_UPDATE)
 * @Post('users')
 * createUser() {}
 */
export const Permissions = (...permissions: Permission[]) =>
  SetMetadata(PERMISSIONS_KEY, permissions);
