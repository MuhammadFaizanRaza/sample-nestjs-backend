import { IEvent } from '@nestjs/cqrs';

/**
 * User Created Domain Event
 * Published when a new user is successfully created
 *
 * Can trigger:
 * - Welcome email notification
 * - Analytics tracking
 * - Audit logging
 */
export class UserCreatedEvent implements IEvent {
  constructor(
    public readonly userId: string,
    public readonly email: string,
    public readonly firstName: string,
    public readonly timestamp: Date = new Date(),
  ) {}
}
