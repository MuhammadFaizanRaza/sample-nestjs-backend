import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { Logger } from '@nestjs/common';
import { UserCreatedEvent } from '../user-created.event';

/**
 * User Created Event Handler
 * Handles side effects when a user is created
 */
@EventsHandler(UserCreatedEvent)
export class UserCreatedEventHandler
  implements IEventHandler<UserCreatedEvent>
{
  private readonly logger = new Logger(UserCreatedEventHandler.name);

  async handle(event: UserCreatedEvent): Promise<void> {
    const { userId, email, firstName, timestamp } = event;

    this.logger.log(`Handling UserCreatedEvent for user: ${userId}`);

    // Here you would typically:
    // 1. Send welcome email
    // 2. Track analytics event
    // 3. Create audit log entry
    // 4. Trigger any other side effects

    // Example: Send to queue for async processing
    // await this.queueService.add('send-welcome-email', { userId, email, firstName });

    this.logger.log(`UserCreatedEvent handled for user: ${userId}`);
  }
}
