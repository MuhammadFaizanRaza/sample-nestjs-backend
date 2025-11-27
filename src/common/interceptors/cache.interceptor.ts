import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Inject,
  Logger,
} from '@nestjs/common';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Reflector } from '@nestjs/core';
import { CACHE_KEY_METADATA, CACHE_TTL_METADATA } from '@common/decorators/cache-key.decorator';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';

const DEFAULT_CACHE_TTL = 300; // 5 minutes

/**
 * Custom Cache Interceptor
 * Provides intelligent caching for GET requests
 *
 * Features:
 * - Automatic cache key generation based on URL and query params
 * - Custom cache keys via @CacheKey() decorator
 * - Custom TTL via @CacheTTL() decorator
 * - Cache invalidation support
 * - User-specific caching for authenticated routes
 */
@Injectable()
export class CustomCacheInterceptor implements NestInterceptor {
  private readonly logger = new Logger('CacheInterceptor');

  constructor(
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
    private reflector: Reflector,
  ) {}

  async intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Promise<Observable<any>> {
    const request = context.switchToHttp().getRequest();

    // Only cache GET requests
    if (request.method !== 'GET') {
      return next.handle();
    }

    const cacheKey = this.getCacheKey(context, request);
    const ttl = this.getTtl(context);

    try {
      // Try to get from cache
      const cachedResponse = await this.cacheManager.get(cacheKey);

      if (cachedResponse) {
        this.logger.debug(`Cache HIT: ${cacheKey}`);
        return of(cachedResponse);
      }

      this.logger.debug(`Cache MISS: ${cacheKey}`);
    } catch (error) {
      this.logger.warn(`Cache read error: ${error.message}`);
    }

    // Execute handler and cache result
    return next.handle().pipe(
      tap(async (response) => {
        try {
          await this.cacheManager.set(cacheKey, response, ttl);
          this.logger.debug(`Cache SET: ${cacheKey} (TTL: ${ttl}s)`);
        } catch (error) {
          this.logger.warn(`Cache write error: ${error.message}`);
        }
      }),
    );
  }

  /**
   * Generate cache key from request or decorator
   */
  private getCacheKey(context: ExecutionContext, request: any): string {
    const customKey = this.reflector.get<string>(
      CACHE_KEY_METADATA,
      context.getHandler(),
    );

    if (customKey) {
      // Include user ID for authenticated routes
      const userId = request.user?.sub;
      return userId ? `${customKey}:user:${userId}` : customKey;
    }

    // Generate key from URL and query params
    const baseKey = `${request.path}`;
    const queryString = Object.keys(request.query || {})
      .sort()
      .map((key) => `${key}=${request.query[key]}`)
      .join('&');

    const userId = request.user?.sub;
    const userPrefix = userId ? `user:${userId}:` : '';

    return `${userPrefix}${baseKey}${queryString ? `?${queryString}` : ''}`;
  }

  /**
   * Get TTL from decorator or use default
   */
  private getTtl(context: ExecutionContext): number {
    return (
      this.reflector.get<number>(CACHE_TTL_METADATA, context.getHandler()) ||
      DEFAULT_CACHE_TTL
    );
  }
}
