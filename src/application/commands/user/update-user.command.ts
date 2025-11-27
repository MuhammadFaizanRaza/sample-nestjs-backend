import { ICommand, ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { Inject, NotFoundException, Logger } from '@nestjs/common';
import {
  IUserRepository,
  USER_REPOSITORY,
} from '@domain/repositories/user.repository.interface';
import { UserEntity } from '@infrastructure/database/entities/user.entity';
import { Role } from '@common/constants/roles.constant';

/**
 * Update User Command
 */
export class UpdateUserCommand implements ICommand {
  constructor(
    public readonly userId: string,
    public readonly data: {
      firstName?: string;
      lastName?: string;
      role?: Role;
      isActive?: boolean;
    },
  ) {}
}

/**
 * Update User Command Handler
 */
@CommandHandler(UpdateUserCommand)
export class UpdateUserCommandHandler
  implements ICommandHandler<UpdateUserCommand>
{
  private readonly logger = new Logger(UpdateUserCommandHandler.name);

  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(command: UpdateUserCommand): Promise<UserEntity> {
    const { userId, data } = command;

    this.logger.log(`Updating user: ${userId}`);

    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundException({
        statusCode: 404,
        error: 'Not Found',
        message: 'User not found',
        code: 'USER_NOT_FOUND',
      });
    }

    const updatedUser = await this.userRepository.update(userId, data);

    this.logger.log(`User updated successfully: ${userId}`);

    return updatedUser;
  }
}
