import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  RequestTimeoutException,
  SetMetadata,
} from '@nestjs/common';
import { Observable, throwError, TimeoutError } from 'rxjs';
import { catchError, timeout } from 'rxjs/operators';
import { Reflector } from '@nestjs/core';

export const TIMEOUT_KEY = 'request_timeout';
const DEFAULT_TIMEOUT = 30000; // 30 seconds

/**
 * Custom timeout decorator for individual routes
 *
 * @example
 * @Timeout(60000) // 60 second timeout
 * @Get('long-operation')
 * longOperation() {}
 */
export const Timeout = (ms: number) => SetMetadata(TIMEOUT_KEY, ms);

/**
 * Timeout Interceptor
 * Automatically times out requests that take too long
 *
 * Features:
 * - Configurable default timeout
 * - Per-route timeout override using @Timeout() decorator
 * - Clean error handling for timeouts
 */
@Injectable()
export class TimeoutInterceptor implements NestInterceptor {
  constructor(private reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const timeoutValue =
      this.reflector.get<number>(TIMEOUT_KEY, context.getHandler()) ||
      DEFAULT_TIMEOUT;

    return next.handle().pipe(
      timeout(timeoutValue),
      catchError((err) => {
        if (err instanceof TimeoutError) {
          return throwError(
            () =>
              new RequestTimeoutException({
                statusCode: 408,
                error: 'Request Timeout',
                message: `Request timed out after ${timeoutValue}ms`,
                code: 'REQUEST_TIMEOUT',
              }),
          );
        }
        return throwError(() => err);
      }),
    );
  }
}
