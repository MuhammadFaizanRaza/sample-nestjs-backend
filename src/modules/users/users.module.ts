import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { UsersController } from './users.controller';
import { UserCommandHandlers } from '@application/commands/user';
import { UserQueryHandlers } from '@application/queries/user';
import { EventHandlers } from '@application/events';

/**
 * Users Module
 * Encapsulates user-related functionality
 */
@Module({
  imports: [CqrsModule],
  controllers: [UsersController],
  providers: [
    ...UserCommandHandlers,
    ...UserQueryHandlers,
    ...EventHandlers,
  ],
})
export class UsersModule {}
