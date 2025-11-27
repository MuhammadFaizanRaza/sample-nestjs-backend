export * from './create-user.command';
export * from './update-user.command';
export * from './delete-user.command';

import { CreateUserCommandHandler } from './create-user.command';
import { UpdateUserCommandHandler } from './update-user.command';
import { DeleteUserCommandHandler } from './delete-user.command';

export const UserCommandHandlers = [
  CreateUserCommandHandler,
  UpdateUserCommandHandler,
  DeleteUserCommandHandler,
];
