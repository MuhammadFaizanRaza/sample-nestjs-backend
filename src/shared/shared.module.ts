import { Module, Global } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { CqrsModule } from '@nestjs/cqrs';

import { UserMapper } from '@modules/users/mappers/user.mapper';

/**
 * Shared Module
 * Contains shared services, utilities, and mappers
 *
 * Features:
 * - Common mappers
 * - Shared utilities
 * - Reusable providers
 */
@Global()
@Module({
  imports: [
    CqrsModule,
    JwtModule.registerAsync({
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('jwt.secret'),
        signOptions: {
          expiresIn: configService.get<string>('jwt.expiresIn'),
        },
      }),
      inject: [ConfigService],
    }),
  ],
  providers: [
    UserMapper,
  ],
  exports: [
    CqrsModule,
    JwtModule,
    UserMapper,
  ],
})
export class SharedModule {}
