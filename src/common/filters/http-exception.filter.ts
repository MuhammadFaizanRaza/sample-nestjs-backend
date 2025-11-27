import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

/**
 * Standard error response structure
 */
export interface ErrorResponse {
  success: false;
  statusCode: number;
  error: string;
  message: string | string[];
  code?: string;
  details?: Record<string, any>;
  timestamp: string;
  path: string;
  requestId?: string;
}

/**
 * Global HTTP Exception Filter
 * Catches all HTTP exceptions and formats them consistently
 *
 * Features:
 * - Consistent error response format
 * - Detailed logging for debugging
 * - Request ID tracking
 * - Environment-aware error details (hide stack traces in production)
 */
@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger('HttpException');

  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const status = exception.getStatus();
    const exceptionResponse = exception.getResponse();

    const errorResponse: ErrorResponse = {
      success: false,
      statusCode: status,
      error: HttpStatus[status] || 'Error',
      message: this.extractMessage(exceptionResponse),
      code: this.extractCode(exceptionResponse),
      details: this.extractDetails(exceptionResponse),
      timestamp: new Date().toISOString(),
      path: request.url,
      requestId: (request as any).id,
    };

    // Log error with context
    this.logger.error({
      ...errorResponse,
      method: request.method,
      ip: request.ip,
      userAgent: request.get('user-agent'),
      userId: (request as any).user?.sub,
      stack: exception.stack,
    });

    response.status(status).json(errorResponse);
  }

  private extractMessage(response: string | object): string | string[] {
    if (typeof response === 'string') {
      return response;
    }
    if (typeof response === 'object' && response !== null) {
      const resp = response as any;
      return resp.message || 'An error occurred';
    }
    return 'An error occurred';
  }

  private extractCode(response: string | object): string | undefined {
    if (typeof response === 'object' && response !== null) {
      return (response as any).code;
    }
    return undefined;
  }

  private extractDetails(response: string | object): Record<string, any> | undefined {
    if (typeof response === 'object' && response !== null) {
      const { statusCode, error, message, code, ...details } = response as any;
      return Object.keys(details).length > 0 ? details : undefined;
    }
    return undefined;
  }
}
