import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { LoggerModule } from 'nestjs-pino';

// Config
import {
  validateEnv,
  appConfig,
  databaseConfig,
  redisConfig,
  jwtConfig,
  throttleConfig,
  queueConfig,
  observabilityConfig,
} from '@config/index';

// Core & Shared
import { CoreModule } from '@core/core.module';
import { SharedModule } from './shared/shared.module';

// Infrastructure
import { DatabaseModule } from '@infrastructure/database/database.module';
import { RedisCacheModule } from '@infrastructure/cache/cache.module';
import { QueueModule } from '@infrastructure/queue/queue.module';

// Feature Modules
import { AuthModule } from '@modules/auth/auth.module';
import { UsersModule } from '@modules/users/users.module';
import { HealthModule } from '@modules/health/health.module';

/**
 * Application Root Module
 *
 * Module Hierarchy:
 * ├── ConfigModule (Global configuration)
 * ├── LoggerModule (Structured logging)
 * ├── ThrottlerModule (Rate limiting)
 * ├── CoreModule (Guards, Filters, Interceptors, Pipes, Middleware)
 * ├── SharedModule (Shared services, mappers, utilities)
 * ├── Infrastructure
 * │   ├── DatabaseModule (PostgreSQL + TypeORM)
 * │   ├── RedisCacheModule (Redis caching)
 * │   └── QueueModule (Bull queues)
 * └── Feature Modules
 *     ├── AuthModule (Authentication)
 *     ├── UsersModule (User management)
 *     └── HealthModule (Health checks)
 */
@Module({
  imports: [
    // ========================================
    // Configuration
    // ========================================
    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateEnv,
      load: [
        appConfig,
        databaseConfig,
        redisConfig,
        jwtConfig,
        throttleConfig,
        queueConfig,
        observabilityConfig,
      ],
      envFilePath: ['.env.local', '.env'],
    }),

    // ========================================
    // Logging (Pino)
    // ========================================
    LoggerModule.forRoot({
      pinoHttp: {
        level: process.env.LOG_LEVEL || 'info',
        transport:
          process.env.NODE_ENV !== 'production'
            ? { target: 'pino-pretty', options: { singleLine: true } }
            : undefined,
        autoLogging: false,
        redact: ['req.headers.authorization', 'req.body.password'],
        serializers: {
          req: (req) => ({
            method: req.method,
            url: req.url,
            id: req.id,
            correlationId: req.correlationId,
          }),
          res: (res) => ({
            statusCode: res.statusCode,
          }),
        },
      },
    }),

    // ========================================
    // Rate Limiting
    // ========================================
    ThrottlerModule.forRoot([
      {
        name: 'short',
        ttl: 1000,
        limit: 3,
      },
      {
        name: 'medium',
        ttl: 10000,
        limit: 20,
      },
      {
        name: 'long',
        ttl: 60000,
        limit: 100,
      },
    ]),

    // ========================================
    // Core & Shared
    // ========================================
    CoreModule,
    SharedModule,

    // ========================================
    // Infrastructure
    // ========================================
    DatabaseModule,
    RedisCacheModule,
    QueueModule,

    // ========================================
    // Feature Modules
    // ========================================
    AuthModule,
    UsersModule,
    HealthModule,
  ],
})
export class AppModule {}
