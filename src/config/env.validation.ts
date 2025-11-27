import { z } from 'zod';
import { Logger } from '@nestjs/common';

const logger = new Logger('EnvValidation');

/**
 * Environment schema using Zod for type-safe validation
 * This ensures all required environment variables are present and valid at startup
 */
export const envSchema = z.object({
  // Application
  NODE_ENV: z.enum(['development', 'staging', 'production', 'test']).default('development'),
  PORT: z.string().transform(Number).pipe(z.number().min(1).max(65535)).default('3000'),
  API_PREFIX: z.string().default('api'),
  API_VERSION: z.string().default('v1'),

  // Database
  DB_HOST: z.string().min(1),
  DB_PORT: z.string().transform(Number).pipe(z.number().min(1).max(65535)).default('5432'),
  DB_USERNAME: z.string().min(1),
  DB_PASSWORD: z.string().min(1),
  DB_DATABASE: z.string().min(1),
  DB_SSL_ENABLED: z.string().transform((val) => val === 'true').default('false'),
  DB_SYNCHRONIZE: z.string().transform((val) => val === 'true').default('false'),
  DB_LOGGING: z.string().transform((val) => val === 'true').default('false'),
  DB_MAX_CONNECTIONS: z.string().transform(Number).pipe(z.number().min(1)).default('100'),

  // Redis
  REDIS_HOST: z.string().min(1),
  REDIS_PORT: z.string().transform(Number).pipe(z.number().min(1).max(65535)).default('6379'),
  REDIS_PASSWORD: z.string().optional(),
  REDIS_DB: z.string().transform(Number).pipe(z.number().min(0).max(15)).default('0'),
  REDIS_TTL: z.string().transform(Number).pipe(z.number().min(1)).default('3600'),

  // JWT & Auth
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  JWT_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_SECRET: z.string().min(32, 'JWT_REFRESH_SECRET must be at least 32 characters'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),

  // Rate Limiting
  THROTTLE_TTL: z.string().transform(Number).pipe(z.number().min(1)).default('60'),
  THROTTLE_LIMIT: z.string().transform(Number).pipe(z.number().min(1)).default('100'),

  // Queue (Bull)
  QUEUE_HOST: z.string().default('localhost'),
  QUEUE_PORT: z.string().transform(Number).pipe(z.number().min(1).max(65535)).default('6379'),

  // Observability
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),
  ENABLE_SWAGGER: z.string().transform((val) => val === 'true').default('true'),

  // External Services
  SENTRY_DSN: z.string().url().optional(),
  DATADOG_API_KEY: z.string().optional(),
});

export type EnvConfig = z.infer<typeof envSchema>;

/**
 * Validates environment variables at application startup
 * Throws detailed error if validation fails
 */
export function validateEnv(config: Record<string, unknown>): EnvConfig {
  try {
    const validated = envSchema.parse(config);
    logger.log('Environment validation successful');
    return validated;
  } catch (error) {
    if (error instanceof z.ZodError) {
      const missingVars = error.errors.map((err) => {
        return `  - ${err.path.join('.')}: ${err.message}`;
      });

      logger.error(`Environment validation failed:\n${missingVars.join('\n')}`);
      throw new Error(
        `Invalid environment configuration:\n${missingVars.join('\n')}\n\n` +
        'Please check your .env file or environment variables.'
      );
    }
    throw error;
  }
}

/**
 * Type-safe config getter factory
 * Creates a strongly-typed configuration object
 */
export const createConfigFactory = () => ({
  app: {
    nodeEnv: process.env.NODE_ENV,
    port: parseInt(process.env.PORT || '3000', 10),
    apiPrefix: process.env.API_PREFIX,
    apiVersion: process.env.API_VERSION,
    isProduction: process.env.NODE_ENV === 'production',
    isDevelopment: process.env.NODE_ENV === 'development',
    isTest: process.env.NODE_ENV === 'test',
  },
  database: {
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT || '5432', 10),
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    ssl: process.env.DB_SSL_ENABLED === 'true',
    synchronize: process.env.DB_SYNCHRONIZE === 'true',
    logging: process.env.DB_LOGGING === 'true',
    maxConnections: parseInt(process.env.DB_MAX_CONNECTIONS || '100', 10),
  },
  redis: {
    host: process.env.REDIS_HOST,
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
    password: process.env.REDIS_PASSWORD,
    db: parseInt(process.env.REDIS_DB || '0', 10),
    ttl: parseInt(process.env.REDIS_TTL || '3600', 10),
  },
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN,
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN,
  },
  throttle: {
    ttl: parseInt(process.env.THROTTLE_TTL || '60', 10),
    limit: parseInt(process.env.THROTTLE_LIMIT || '100', 10),
  },
  queue: {
    host: process.env.QUEUE_HOST,
    port: parseInt(process.env.QUEUE_PORT || '6379', 10),
  },
  observability: {
    logLevel: process.env.LOG_LEVEL,
    enableSwagger: process.env.ENABLE_SWAGGER === 'true',
    sentryDsn: process.env.SENTRY_DSN,
    datadogApiKey: process.env.DATADOG_API_KEY,
  },
});
