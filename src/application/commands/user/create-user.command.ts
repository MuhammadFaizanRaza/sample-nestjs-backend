import { ICommand, ICommandHandler, CommandHandler } from '@nestjs/cqrs';
import { Inject, ConflictException, Logger } from '@nestjs/common';
import { EventBus } from '@nestjs/cqrs';
import {
  IUserRepository,
  USER_REPOSITORY,
} from '@domain/repositories/user.repository.interface';
import { UserEntity } from '@infrastructure/database/entities/user.entity';
import { Role } from '@common/constants/roles.constant';
import { UserCreatedEvent } from '@application/events/user-created.event';

/**
 * Create User Command
 * Encapsulates the intent to create a new user
 */
export class CreateUserCommand implements ICommand {
  constructor(
    public readonly firstName: string,
    public readonly lastName: string,
    public readonly email: string,
    public readonly password: string,
    public readonly role: Role = Role.USER,
  ) {}
}

/**
 * Create User Command Handler
 * Implements the user creation logic following CQRS pattern
 *
 * Features:
 * - Email uniqueness validation
 * - Password hashing (handled by entity)
 * - Event publishing for saga/notification triggers
 */
@CommandHandler(CreateUserCommand)
export class CreateUserCommandHandler
  implements ICommandHandler<CreateUserCommand>
{
  private readonly logger = new Logger(CreateUserCommandHandler.name);

  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
    private readonly eventBus: EventBus,
  ) {}

  async execute(command: CreateUserCommand): Promise<UserEntity> {
    const { firstName, lastName, email, password, role } = command;

    this.logger.log(`Creating user with email: ${email}`);

    // Check for existing user
    const existingUser = await this.userRepository.findByEmail(email);
    if (existingUser) {
      throw new ConflictException({
        statusCode: 409,
        error: 'Conflict',
        message: 'User with this email already exists',
        code: 'EMAIL_EXISTS',
      });
    }

    // Create user
    const user = await this.userRepository.create({
      firstName,
      lastName,
      email,
      password,
      role,
    });

    this.logger.log(`User created successfully: ${user.id}`);

    // Publish domain event
    this.eventBus.publish(
      new UserCreatedEvent(user.id, user.email, user.firstName),
    );

    return user;
  }
}
