import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { v4 as uuidv4 } from 'uuid';

/**
 * Logging Interceptor
 * Provides comprehensive request/response logging for observability
 *
 * Features:
 * - Request ID generation and tracking
 * - Response time measurement
 * - Structured logging for log aggregation
 * - Sensitive data masking
 */
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();

    // Generate or use existing request ID
    const requestId = request.headers['x-request-id'] || uuidv4();
    request.id = requestId;
    response.setHeader('x-request-id', requestId);

    const { method, url, ip, body } = request;
    const userAgent = request.get('user-agent') || '';
    const userId = request.user?.sub || 'anonymous';

    const startTime = Date.now();

    // Log request
    this.logger.log({
      type: 'request',
      requestId,
      method,
      url,
      ip: this.getClientIp(request),
      userAgent,
      userId,
      body: this.sanitizeBody(body),
      timestamp: new Date().toISOString(),
    });

    return next.handle().pipe(
      tap({
        next: (data) => {
          const duration = Date.now() - startTime;
          const statusCode = response.statusCode;

          this.logger.log({
            type: 'response',
            requestId,
            method,
            url,
            statusCode,
            duration: `${duration}ms`,
            userId,
            timestamp: new Date().toISOString(),
          });
        },
        error: (error) => {
          const duration = Date.now() - startTime;

          this.logger.error({
            type: 'error',
            requestId,
            method,
            url,
            error: error.message,
            stack: error.stack,
            duration: `${duration}ms`,
            userId,
            timestamp: new Date().toISOString(),
          });
        },
      }),
    );
  }

  /**
   * Extract real client IP behind proxies
   */
  private getClientIp(request: any): string {
    return (
      request.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
      request.headers['x-real-ip'] ||
      request.ip ||
      request.connection?.remoteAddress ||
      'unknown'
    );
  }

  /**
   * Sanitize request body to remove sensitive data
   */
  private sanitizeBody(body: any): any {
    if (!body) return body;

    const sensitiveFields = [
      'password',
      'confirmPassword',
      'currentPassword',
      'newPassword',
      'token',
      'refreshToken',
      'accessToken',
      'secret',
      'apiKey',
      'creditCard',
      'cvv',
      'ssn',
    ];

    const sanitized = { ...body };

    for (const field of sensitiveFields) {
      if (sanitized[field]) {
        sanitized[field] = '[REDACTED]';
      }
    }

    return sanitized;
  }
}
