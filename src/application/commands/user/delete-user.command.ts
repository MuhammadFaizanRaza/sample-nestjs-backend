import { ICommand, ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { EventBus } from '@nestjs/cqrs';
import {
  IUserRepository,
  USER_REPOSITORY,
} from '@domain/repositories/user.repository.interface';
import { UserDeletedEvent } from '@application/events/user-deleted.event';

/**
 * Delete User Command
 */
export class DeleteUserCommand implements ICommand {
  constructor(
    public readonly userId: string,
    public readonly hardDelete: boolean = false,
  ) {}
}

/**
 * Delete User Command Handler
 */
@CommandHandler(DeleteUserCommand)
export class DeleteUserCommandHandler
  implements ICommandHandler<DeleteUserCommand>
{
  private readonly logger = new Logger(DeleteUserCommandHandler.name);

  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
    private readonly eventBus: EventBus,
  ) {}

  async execute(command: DeleteUserCommand): Promise<void> {
    const { userId, hardDelete } = command;

    this.logger.log(`Deleting user: ${userId} (hard: ${hardDelete})`);

    if (hardDelete) {
      await this.userRepository.delete(userId);
    } else {
      await this.userRepository.softDelete(userId);
    }

    this.logger.log(`User deleted successfully: ${userId}`);

    // Publish domain event
    this.eventBus.publish(new UserDeletedEvent(userId, hardDelete));
  }
}
