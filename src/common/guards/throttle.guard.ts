import { Injectable, ExecutionContext } from '@nestjs/common';
import { ThrottlerGuard, ThrottlerException } from '@nestjs/throttler';
import { Reflector } from '@nestjs/core';

/**
 * Custom Throttle Guard extending NestJS Throttler
 *
 * Features:
 * - IP-based rate limiting
 * - User-specific rate limiting for authenticated users
 * - Customizable error messages
 * - Skip throttling for specific routes
 */
@Injectable()
export class CustomThrottlerGuard extends ThrottlerGuard {
  constructor(
    options: any,
    storageService: any,
    reflector: Reflector,
  ) {
    super(options, storageService, reflector);
  }

  /**
   * Generate unique tracker key based on IP or user ID
   */
  protected async getTracker(req: Record<string, any>): Promise<string> {
    // Use user ID if authenticated, otherwise use IP
    if (req.user?.sub) {
      return `user_${req.user.sub}`;
    }

    // Get real IP behind proxy
    const ip =
      req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
      req.headers['x-real-ip'] ||
      req.ip ||
      req.connection?.remoteAddress;

    return `ip_${ip}`;
  }

  /**
   * Custom error handler for rate limit exceeded
   */
  protected throwThrottlingException(context: ExecutionContext): Promise<void> {
    throw new ThrottlerException(
      'Rate limit exceeded. Please slow down your requests.',
    );
  }

  /**
   * Skip throttling for health checks and internal routes
   */
  protected async shouldSkip(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const path = request.path;

    // Skip rate limiting for health check endpoints
    const skipPaths = ['/health', '/health/liveness', '/health/readiness'];
    if (skipPaths.includes(path)) {
      return true;
    }

    return false;
  }
}
