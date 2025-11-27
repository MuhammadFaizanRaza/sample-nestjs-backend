import { HttpException, HttpStatus } from '@nestjs/common';

/**
 * Error codes for consistent error handling across the application
 */
export enum ErrorCode {
  // Authentication errors (1xxx)
  AUTH_INVALID_CREDENTIALS = 'AUTH_1001',
  AUTH_TOKEN_EXPIRED = 'AUTH_1002',
  AUTH_TOKEN_INVALID = 'AUTH_1003',
  AUTH_REFRESH_TOKEN_INVALID = 'AUTH_1004',
  AUTH_ACCOUNT_LOCKED = 'AUTH_1005',
  AUTH_ACCOUNT_DISABLED = 'AUTH_1006',
  AUTH_UNAUTHORIZED = 'AUTH_1007',

  // Authorization errors (2xxx)
  FORBIDDEN_RESOURCE = 'AUTHZ_2001',
  INSUFFICIENT_ROLE = 'AUTHZ_2002',
  INSUFFICIENT_PERMISSIONS = 'AUTHZ_2003',

  // Validation errors (3xxx)
  VALIDATION_ERROR = 'VAL_3001',
  INVALID_INPUT = 'VAL_3002',
  INVALID_UUID = 'VAL_3003',
  INVALID_EMAIL = 'VAL_3004',
  INVALID_PASSWORD = 'VAL_3005',

  // Resource errors (4xxx)
  RESOURCE_NOT_FOUND = 'RES_4001',
  USER_NOT_FOUND = 'RES_4002',
  ENTITY_NOT_FOUND = 'RES_4003',

  // Conflict errors (5xxx)
  RESOURCE_ALREADY_EXISTS = 'CONF_5001',
  EMAIL_ALREADY_EXISTS = 'CONF_5002',
  DUPLICATE_ENTRY = 'CONF_5003',

  // Database errors (6xxx)
  DATABASE_ERROR = 'DB_6001',
  FOREIGN_KEY_VIOLATION = 'DB_6002',
  UNIQUE_CONSTRAINT_VIOLATION = 'DB_6003',

  // External service errors (7xxx)
  EXTERNAL_SERVICE_ERROR = 'EXT_7001',
  REDIS_CONNECTION_ERROR = 'EXT_7002',
  QUEUE_ERROR = 'EXT_7003',

  // Server errors (9xxx)
  INTERNAL_ERROR = 'SRV_9001',
  REQUEST_TIMEOUT = 'SRV_9002',
  SERVICE_UNAVAILABLE = 'SRV_9003',
}

/**
 * Base exception interface
 */
export interface IBaseException {
  statusCode: number;
  errorCode: ErrorCode;
  message: string;
  details?: Record<string, any>;
  timestamp: string;
}

/**
 * Base Exception Class
 * All custom exceptions should extend this class
 */
export class BaseException extends HttpException {
  public readonly errorCode: ErrorCode;
  public readonly details?: Record<string, any>;
  public readonly timestamp: string;

  constructor(
    message: string,
    errorCode: ErrorCode,
    statusCode: HttpStatus = HttpStatus.INTERNAL_SERVER_ERROR,
    details?: Record<string, any>,
  ) {
    super(
      {
        statusCode,
        errorCode,
        message,
        details,
        timestamp: new Date().toISOString(),
      },
      statusCode,
    );

    this.errorCode = errorCode;
    this.details = details;
    this.timestamp = new Date().toISOString();
  }

  toJSON(): IBaseException {
    return {
      statusCode: this.getStatus(),
      errorCode: this.errorCode,
      message: this.message,
      details: this.details,
      timestamp: this.timestamp,
    };
  }
}
