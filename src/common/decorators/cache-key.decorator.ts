import { SetMetadata } from '@nestjs/common';

export const CACHE_KEY_METADATA = 'cache_key';
export const CACHE_TTL_METADATA = 'cache_ttl';

/**
 * Decorator to set custom cache key for a route
 *
 * @example
 * @CacheKey('users-list')
 * @Get('users')
 * getUsers() {}
 */
export const CacheKey = (key: string) => SetMetadata(CACHE_KEY_METADATA, key);

/**
 * Decorator to set custom cache TTL for a route
 *
 * @example
 * @CacheTTL(300) // 5 minutes
 * @Get('users')
 * getUsers() {}
 */
export const CacheTTL = (ttl: number) => SetMetadata(CACHE_TTL_METADATA, ttl);
