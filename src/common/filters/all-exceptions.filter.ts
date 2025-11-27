import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { QueryFailedError, EntityNotFoundError } from 'typeorm';

/**
 * Global All Exceptions Filter
 * Catches ALL exceptions including non-HTTP errors
 *
 * Features:
 * - Handles database errors (TypeORM)
 * - Handles validation errors
 * - Handles unexpected errors gracefully
 * - Environment-aware stack traces
 * - Prevents sensitive information leakage in production
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('ExceptionFilter');
  private readonly isProduction = process.env.NODE_ENV === 'production';

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const { status, error, message, code } = this.getErrorDetails(exception);

    const errorResponse = {
      success: false,
      statusCode: status,
      error,
      message,
      code,
      timestamp: new Date().toISOString(),
      path: request.url,
      requestId: (request as any).id,
      ...(this.isProduction ? {} : { stack: (exception as Error).stack }),
    };

    // Log the full error
    this.logger.error({
      ...errorResponse,
      method: request.method,
      ip: request.ip,
      userAgent: request.get('user-agent'),
      userId: (request as any).user?.sub,
      originalError: exception,
    });

    response.status(status).json(errorResponse);
  }

  private getErrorDetails(exception: unknown): {
    status: number;
    error: string;
    message: string;
    code: string;
  } {
    // Handle HTTP exceptions
    if (exception instanceof HttpException) {
      const response = exception.getResponse();
      return {
        status: exception.getStatus(),
        error: HttpStatus[exception.getStatus()],
        message:
          typeof response === 'object'
            ? (response as any).message || exception.message
            : response,
        code: typeof response === 'object' ? (response as any).code : undefined,
      };
    }

    // Handle TypeORM QueryFailedError
    if (exception instanceof QueryFailedError) {
      return this.handleQueryFailedError(exception);
    }

    // Handle TypeORM EntityNotFoundError
    if (exception instanceof EntityNotFoundError) {
      return {
        status: HttpStatus.NOT_FOUND,
        error: 'Not Found',
        message: 'Resource not found',
        code: 'ENTITY_NOT_FOUND',
      };
    }

    // Handle validation errors
    if (this.isValidationError(exception)) {
      return {
        status: HttpStatus.BAD_REQUEST,
        error: 'Bad Request',
        message: (exception as any).message,
        code: 'VALIDATION_ERROR',
      };
    }

    // Handle unknown errors
    return {
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      error: 'Internal Server Error',
      message: this.isProduction
        ? 'An unexpected error occurred'
        : (exception as Error).message || 'Unknown error',
      code: 'INTERNAL_ERROR',
    };
  }

  private handleQueryFailedError(
    exception: QueryFailedError,
  ): { status: number; error: string; message: string; code: string } {
    const driverError = exception.driverError as any;

    // PostgreSQL error codes
    switch (driverError?.code) {
      case '23505': // unique_violation
        return {
          status: HttpStatus.CONFLICT,
          error: 'Conflict',
          message: 'Resource already exists',
          code: 'DUPLICATE_ENTRY',
        };
      case '23503': // foreign_key_violation
        return {
          status: HttpStatus.BAD_REQUEST,
          error: 'Bad Request',
          message: 'Referenced resource does not exist',
          code: 'FOREIGN_KEY_VIOLATION',
        };
      case '23502': // not_null_violation
        return {
          status: HttpStatus.BAD_REQUEST,
          error: 'Bad Request',
          message: 'Required field is missing',
          code: 'NOT_NULL_VIOLATION',
        };
      case '22P02': // invalid_text_representation (e.g., invalid UUID)
        return {
          status: HttpStatus.BAD_REQUEST,
          error: 'Bad Request',
          message: 'Invalid data format',
          code: 'INVALID_FORMAT',
        };
      default:
        return {
          status: HttpStatus.INTERNAL_SERVER_ERROR,
          error: 'Internal Server Error',
          message: this.isProduction
            ? 'Database error occurred'
            : exception.message,
          code: 'DATABASE_ERROR',
        };
    }
  }

  private isValidationError(exception: unknown): boolean {
    return (
      exception instanceof Error &&
      (exception.name === 'ValidationError' ||
        exception.name === 'BadRequestException')
    );
  }
}
