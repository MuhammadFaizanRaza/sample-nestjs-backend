import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';

export const CORRELATION_ID_HEADER = 'x-correlation-id';
export const REQUEST_ID_HEADER = 'x-request-id';

/**
 * Correlation ID Middleware
 * Generates and propagates correlation IDs for distributed tracing
 *
 * Features:
 * - Generates unique correlation ID if not provided
 * - Propagates correlation ID in response headers
 * - Supports distributed tracing across services
 */
@Injectable()
export class CorrelationIdMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction): void {
    // Get existing correlation ID or generate new one
    const correlationId =
      (req.headers[CORRELATION_ID_HEADER] as string) ||
      (req.headers[REQUEST_ID_HEADER] as string) ||
      uuidv4();

    // Generate unique request ID for this specific request
    const requestId = uuidv4();

    // Attach to request object
    (req as any).correlationId = correlationId;
    (req as any).requestId = requestId;

    // Set response headers for tracing
    res.setHeader(CORRELATION_ID_HEADER, correlationId);
    res.setHeader(REQUEST_ID_HEADER, requestId);

    next();
  }
}
