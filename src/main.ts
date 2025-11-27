import { NestFactory, Reflector } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { Logger } from 'nestjs-pino';
import helmet from 'helmet';
import * as compression from 'compression';
import { AppModule } from './app.module';

/**
 * Bootstrap the NestJS application
 *
 * Features:
 * - Security middleware (Helmet)
 * - Compression
 * - CORS configuration
 * - Swagger documentation
 * - Graceful shutdown
 */
async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });

  // Use Pino logger
  app.useLogger(app.get(Logger));

  const configService = app.get(ConfigService);
  const reflector = app.get(Reflector);

  const port = configService.get<number>('app.port') || 3000;
  const apiPrefix = configService.get<string>('app.apiPrefix') || 'api';
  const apiVersion = configService.get<string>('app.apiVersion') || 'v1';
  const isProduction = configService.get<boolean>('app.isProduction');
  const enableSwagger = configService.get<boolean>('observability.enableSwagger');

  // Security
  app.use(
    helmet({
      contentSecurityPolicy: isProduction ? undefined : false,
    }),
  );

  // Compression
  app.use(compression());

  // CORS
  app.enableCors({
    origin: isProduction
      ? configService.get<string>('CORS_ORIGINS')?.split(',')
      : true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-Request-ID',
      'X-Idempotency-Key',
    ],
    credentials: true,
  });

  // API Prefix
  app.setGlobalPrefix(`${apiPrefix}/${apiVersion}`);

  // Swagger Documentation
  if (enableSwagger) {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('NestJS Backend API')
      .setDescription(
        `
Production-grade NestJS backend with Clean Architecture

## Features
- JWT Authentication with refresh tokens
- Role-Based Access Control (RBAC)
- Permission-Based Access Control
- CQRS Pattern with Command/Query separation
- Redis caching and message queues
- Comprehensive health checks
- Rate limiting
- Request validation
        `,
      )
      .setVersion('1.0.0')
      .addBearerAuth()
      .addTag('Authentication', 'User authentication endpoints')
      .addTag('Users', 'User management endpoints')
      .addTag('Health', 'Service health check endpoints')
      .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('docs', app, document, {
      swaggerOptions: {
        persistAuthorization: true,
        tagsSorter: 'alpha',
        operationsSorter: 'alpha',
      },
    });
  }

  // Graceful shutdown
  app.enableShutdownHooks();

  await app.listen(port);

  const logger = app.get(Logger);
  logger.log(`Application running on port ${port}`);
  logger.log(`Environment: ${configService.get<string>('app.nodeEnv')}`);

  if (enableSwagger) {
    logger.log(`Swagger documentation available at /docs`);
  }
}

bootstrap();
