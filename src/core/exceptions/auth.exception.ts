import { HttpStatus } from '@nestjs/common';
import { BaseException, ErrorCode } from './base.exception';

/**
 * Invalid Credentials Exception
 */
export class InvalidCredentialsException extends BaseException {
  constructor(message = 'Invalid email or password') {
    super(message, ErrorCode.AUTH_INVALID_CREDENTIALS, HttpStatus.UNAUTHORIZED);
  }
}

/**
 * Token Expired Exception
 */
export class TokenExpiredException extends BaseException {
  constructor(message = 'Token has expired') {
    super(message, ErrorCode.AUTH_TOKEN_EXPIRED, HttpStatus.UNAUTHORIZED);
  }
}

/**
 * Invalid Token Exception
 */
export class InvalidTokenException extends BaseException {
  constructor(message = 'Invalid token') {
    super(message, ErrorCode.AUTH_TOKEN_INVALID, HttpStatus.UNAUTHORIZED);
  }
}

/**
 * Invalid Refresh Token Exception
 */
export class InvalidRefreshTokenException extends BaseException {
  constructor(message = 'Invalid or expired refresh token') {
    super(message, ErrorCode.AUTH_REFRESH_TOKEN_INVALID, HttpStatus.UNAUTHORIZED);
  }
}

/**
 * Account Locked Exception
 */
export class AccountLockedException extends BaseException {
  constructor(lockoutUntil?: Date) {
    super(
      'Account is temporarily locked due to multiple failed login attempts',
      ErrorCode.AUTH_ACCOUNT_LOCKED,
      HttpStatus.UNAUTHORIZED,
      lockoutUntil ? { lockoutUntil: lockoutUntil.toISOString() } : undefined,
    );
  }
}

/**
 * Account Disabled Exception
 */
export class AccountDisabledException extends BaseException {
  constructor(message = 'Account has been disabled') {
    super(message, ErrorCode.AUTH_ACCOUNT_DISABLED, HttpStatus.UNAUTHORIZED);
  }
}

/**
 * Unauthorized Exception
 */
export class UnauthorizedException extends BaseException {
  constructor(message = 'Authentication required') {
    super(message, ErrorCode.AUTH_UNAUTHORIZED, HttpStatus.UNAUTHORIZED);
  }
}
