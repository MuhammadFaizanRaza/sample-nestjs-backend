export * from './get-user.query';
export * from './get-users.query';

import { GetUserQueryHandler } from './get-user.query';
import { GetUsersQueryHandler } from './get-users.query';

export const UserQueryHandlers = [GetUserQueryHandler, GetUsersQueryHandler];
