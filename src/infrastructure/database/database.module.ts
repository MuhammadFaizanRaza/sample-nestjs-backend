import { Module, Global } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { UserEntity } from './entities/user.entity';
import { UserRepository } from './repositories/user.repository';
import { USER_REPOSITORY } from '@domain/repositories/user.repository.interface';

/**
 * Database Module
 * Configures TypeORM with PostgreSQL
 *
 * Features:
 * - Async configuration from ConfigService
 * - Repository provider pattern for DI
 * - Connection pooling
 * - SSL support for production
 */
@Global()
@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('database.host'),
        port: configService.get<number>('database.port'),
        username: configService.get<string>('database.username'),
        password: configService.get<string>('database.password'),
        database: configService.get<string>('database.database'),
        ssl: configService.get<boolean>('database.ssl')
          ? { rejectUnauthorized: false }
          : false,
        synchronize: configService.get<boolean>('database.synchronize'),
        logging: configService.get<boolean>('database.logging'),
        entities: [UserEntity],
        autoLoadEntities: true,
        poolSize: configService.get<number>('database.maxConnections'),
        extra: {
          max: configService.get<number>('database.maxConnections'),
          connectionTimeoutMillis: 10000,
          idleTimeoutMillis: 30000,
        },
        retryAttempts: 3,
        retryDelay: 3000,
      }),
      inject: [ConfigService],
    }),
    TypeOrmModule.forFeature([UserEntity]),
  ],
  providers: [
    UserRepository,
    {
      provide: USER_REPOSITORY,
      useClass: UserRepository,
    },
  ],
  exports: [
    TypeOrmModule,
    UserRepository,
    USER_REPOSITORY,
  ],
})
export class DatabaseModule {}
