import { Injectable, NestMiddleware, Scope } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { AsyncLocalStorage } from 'async_hooks';

/**
 * Request Context Interface
 */
export interface IRequestContext {
  requestId: string;
  correlationId: string;
  userId?: string;
  userEmail?: string;
  userRole?: string;
  ip: string;
  userAgent: string;
  method: string;
  path: string;
  startTime: number;
}

/**
 * Async Local Storage for Request Context
 * Enables access to request context from anywhere in the call stack
 */
export const requestContextStorage = new AsyncLocalStorage<IRequestContext>();

/**
 * Request Context Middleware
 * Sets up request context using AsyncLocalStorage for request-scoped data
 */
@Injectable()
export class RequestContextMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction): void {
    const context: IRequestContext = {
      requestId: (req as any).requestId || '',
      correlationId: (req as any).correlationId || '',
      ip: this.getClientIp(req),
      userAgent: req.get('user-agent') || 'unknown',
      method: req.method,
      path: req.path,
      startTime: Date.now(),
    };

    // Run the rest of the request in the context
    requestContextStorage.run(context, () => {
      next();
    });
  }

  private getClientIp(req: Request): string {
    const forwarded = req.headers['x-forwarded-for'];
    if (typeof forwarded === 'string') {
      return forwarded.split(',')[0].trim();
    }
    return (
      req.headers['x-real-ip'] as string ||
      req.ip ||
      req.socket?.remoteAddress ||
      'unknown'
    );
  }
}

/**
 * Get current request context
 */
export function getRequestContext(): IRequestContext | undefined {
  return requestContextStorage.getStore();
}

/**
 * Update request context (e.g., after authentication)
 */
export function updateRequestContext(updates: Partial<IRequestContext>): void {
  const context = requestContextStorage.getStore();
  if (context) {
    Object.assign(context, updates);
  }
}
