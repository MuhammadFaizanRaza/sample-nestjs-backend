import { Request } from 'express';
import { JwtPayload } from './jwt-payload.interface';

/**
 * Extended Express Request with authenticated user
 */
export interface AuthenticatedRequest extends Request {
  user: JwtPayload;
  id: string; // Request ID for tracing
}

/**
 * Request context for logging and tracing
 */
export interface RequestContext {
  requestId: string;
  userId?: string;
  ip: string;
  userAgent: string;
  method: string;
  url: string;
  timestamp: Date;
}
