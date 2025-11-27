import { IEvent } from '@nestjs/cqrs';

/**
 * User Deleted Domain Event
 * Published when a user is deleted
 *
 * Can trigger:
 * - Data cleanup
 * - Notification to admins
 * - Audit logging
 */
export class UserDeletedEvent implements IEvent {
  constructor(
    public readonly userId: string,
    public readonly hardDelete: boolean,
    public readonly timestamp: Date = new Date(),
  ) {}
}
