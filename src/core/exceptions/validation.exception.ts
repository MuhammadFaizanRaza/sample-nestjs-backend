import { HttpStatus } from '@nestjs/common';
import { BaseException, ErrorCode } from './base.exception';

/**
 * Validation Error Details
 */
export interface ValidationErrorDetail {
  field: string;
  constraints: string[];
}

/**
 * Validation Exception
 */
export class ValidationException extends BaseException {
  constructor(errors: Record<string, string[]> | ValidationErrorDetail[]) {
    super(
      'Validation failed',
      ErrorCode.VALIDATION_ERROR,
      HttpStatus.BAD_REQUEST,
      { validationErrors: errors },
    );
  }
}

/**
 * Invalid Input Exception
 */
export class InvalidInputException extends BaseException {
  constructor(field: string, message: string) {
    super(
      message,
      ErrorCode.INVALID_INPUT,
      HttpStatus.BAD_REQUEST,
      { field },
    );
  }
}

/**
 * Invalid UUID Exception
 */
export class InvalidUUIDException extends BaseException {
  constructor(paramName = 'id', value?: string) {
    super(
      `${paramName} must be a valid UUID`,
      ErrorCode.INVALID_UUID,
      HttpStatus.BAD_REQUEST,
      { paramName, value },
    );
  }
}

/**
 * Invalid Email Exception
 */
export class InvalidEmailException extends BaseException {
  constructor(email?: string) {
    super(
      'Invalid email format',
      ErrorCode.INVALID_EMAIL,
      HttpStatus.BAD_REQUEST,
      email ? { email } : undefined,
    );
  }
}

/**
 * Invalid Password Exception
 */
export class InvalidPasswordException extends BaseException {
  constructor(message = 'Password does not meet requirements') {
    super(message, ErrorCode.INVALID_PASSWORD, HttpStatus.BAD_REQUEST);
  }
}
