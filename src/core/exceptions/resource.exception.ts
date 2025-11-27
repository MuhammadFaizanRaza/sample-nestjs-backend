import { HttpStatus } from '@nestjs/common';
import { BaseException, ErrorCode } from './base.exception';

/**
 * Resource Not Found Exception
 */
export class ResourceNotFoundException extends BaseException {
  constructor(resource: string, identifier?: string | number) {
    const message = identifier
      ? `${resource} with identifier '${identifier}' not found`
      : `${resource} not found`;

    super(message, ErrorCode.RESOURCE_NOT_FOUND, HttpStatus.NOT_FOUND, {
      resource,
      identifier,
    });
  }
}

/**
 * User Not Found Exception
 */
export class UserNotFoundException extends BaseException {
  constructor(identifier?: string) {
    super(
      identifier ? `User '${identifier}' not found` : 'User not found',
      ErrorCode.USER_NOT_FOUND,
      HttpStatus.NOT_FOUND,
    );
  }
}

/**
 * Resource Already Exists Exception
 */
export class ResourceAlreadyExistsException extends BaseException {
  constructor(resource: string, field?: string, value?: string) {
    const message = field && value
      ? `${resource} with ${field} '${value}' already exists`
      : `${resource} already exists`;

    super(message, ErrorCode.RESOURCE_ALREADY_EXISTS, HttpStatus.CONFLICT, {
      resource,
      field,
      value,
    });
  }
}

/**
 * Email Already Exists Exception
 */
export class EmailAlreadyExistsException extends BaseException {
  constructor(email?: string) {
    super(
      'Email address is already registered',
      ErrorCode.EMAIL_ALREADY_EXISTS,
      HttpStatus.CONFLICT,
      email ? { email } : undefined,
    );
  }
}

/**
 * Forbidden Resource Exception
 */
export class ForbiddenResourceException extends BaseException {
  constructor(message = 'Access to this resource is forbidden') {
    super(message, ErrorCode.FORBIDDEN_RESOURCE, HttpStatus.FORBIDDEN);
  }
}

/**
 * Insufficient Role Exception
 */
export class InsufficientRoleException extends BaseException {
  constructor(requiredRoles: string[], userRole: string) {
    super(
      `Insufficient role. Required: ${requiredRoles.join(' or ')}`,
      ErrorCode.INSUFFICIENT_ROLE,
      HttpStatus.FORBIDDEN,
      { requiredRoles, userRole },
    );
  }
}

/**
 * Insufficient Permissions Exception
 */
export class InsufficientPermissionsException extends BaseException {
  constructor(requiredPermissions: string[], missingPermissions: string[]) {
    super(
      `Missing required permissions: ${missingPermissions.join(', ')}`,
      ErrorCode.INSUFFICIENT_PERMISSIONS,
      HttpStatus.FORBIDDEN,
      { requiredPermissions, missingPermissions },
    );
  }
}
