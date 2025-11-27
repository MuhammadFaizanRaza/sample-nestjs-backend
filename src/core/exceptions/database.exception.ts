import { HttpStatus } from '@nestjs/common';
import { BaseException, ErrorCode } from './base.exception';

/**
 * Database Exception
 */
export class DatabaseException extends BaseException {
  constructor(message = 'Database error occurred', details?: Record<string, any>) {
    super(message, ErrorCode.DATABASE_ERROR, HttpStatus.INTERNAL_SERVER_ERROR, details);
  }
}

/**
 * Foreign Key Violation Exception
 */
export class ForeignKeyViolationException extends BaseException {
  constructor(message = 'Referenced resource does not exist') {
    super(message, ErrorCode.FOREIGN_KEY_VIOLATION, HttpStatus.BAD_REQUEST);
  }
}

/**
 * Unique Constraint Violation Exception
 */
export class UniqueConstraintViolationException extends BaseException {
  constructor(field?: string) {
    const message = field
      ? `Duplicate value for field '${field}'`
      : 'Duplicate entry violates unique constraint';

    super(message, ErrorCode.UNIQUE_CONSTRAINT_VIOLATION, HttpStatus.CONFLICT, { field });
  }
}

/**
 * External Service Exception
 */
export class ExternalServiceException extends BaseException {
  constructor(service: string, message?: string) {
    super(
      message || `External service '${service}' is unavailable`,
      ErrorCode.EXTERNAL_SERVICE_ERROR,
      HttpStatus.SERVICE_UNAVAILABLE,
      { service },
    );
  }
}

/**
 * Request Timeout Exception
 */
export class RequestTimeoutException extends BaseException {
  constructor(timeoutMs: number) {
    super(
      `Request timed out after ${timeoutMs}ms`,
      ErrorCode.REQUEST_TIMEOUT,
      HttpStatus.REQUEST_TIMEOUT,
      { timeoutMs },
    );
  }
}

/**
 * Internal Server Exception
 */
export class InternalServerException extends BaseException {
  constructor(message = 'An unexpected error occurred') {
    super(message, ErrorCode.INTERNAL_ERROR, HttpStatus.INTERNAL_SERVER_ERROR);
  }
}
