import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSIONS_KEY } from '@common/decorators/permissions.decorator';
import { Permission } from '@common/constants/permissions.constant';
import { JwtPayload } from '@common/interfaces/jwt-payload.interface';

/**
 * Permission-Based Access Control Guard
 * Provides fine-grained access control based on specific permissions
 *
 * Features:
 * - Works with @Permissions() decorator
 * - All specified permissions are required (AND condition)
 * - More granular than role-based access
 */
@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredPermissions = this.reflector.getAllAndOverride<Permission[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );

    // If no permissions are required, allow access
    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user as JwtPayload;

    if (!user) {
      throw new ForbiddenException({
        statusCode: 403,
        error: 'Forbidden',
        message: 'User not authenticated',
        code: 'USER_NOT_AUTHENTICATED',
      });
    }

    const userPermissions = user.permissions || [];

    // Check if user has ALL required permissions
    const missingPermissions = requiredPermissions.filter(
      (permission) => !userPermissions.includes(permission),
    );

    if (missingPermissions.length > 0) {
      throw new ForbiddenException({
        statusCode: 403,
        error: 'Forbidden',
        message: `Missing required permissions: ${missingPermissions.join(', ')}`,
        code: 'INSUFFICIENT_PERMISSIONS',
        requiredPermissions,
        missingPermissions,
      });
    }

    return true;
  }
}
