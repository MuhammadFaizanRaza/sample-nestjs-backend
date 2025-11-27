import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '@common/decorators/roles.decorator';
import { Role, hasRoleAccess } from '@common/constants/roles.constant';
import { JwtPayload } from '@common/interfaces/jwt-payload.interface';

/**
 * Role-Based Access Control Guard
 * Checks if the authenticated user has the required role(s)
 *
 * Features:
 * - Supports role hierarchy (SUPER_ADMIN > ADMIN > MODERATOR > USER > GUEST)
 * - Works with @Roles() decorator
 * - Multiple roles act as OR condition
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // If no roles are required, allow access
    if (!requiredRoles || requiredRoles.length === 0) {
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

    // Check if user has any of the required roles (using hierarchy)
    const hasRequiredRole = requiredRoles.some((role) =>
      hasRoleAccess(user.role, role),
    );

    if (!hasRequiredRole) {
      throw new ForbiddenException({
        statusCode: 403,
        error: 'Forbidden',
        message: `Insufficient role. Required: ${requiredRoles.join(' or ')}`,
        code: 'INSUFFICIENT_ROLE',
        requiredRoles,
        userRole: user.role,
      });
    }

    return true;
  }
}
