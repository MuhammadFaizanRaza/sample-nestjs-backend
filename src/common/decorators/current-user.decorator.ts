import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { JwtPayload } from '@common/interfaces/jwt-payload.interface';

/**
 * Custom decorator to extract the current authenticated user from the request
 * Can optionally extract a specific property from the user object
 *
 * @example
 * // Get entire user object
 * @CurrentUser() user: JwtPayload
 *
 * @example
 * // Get specific property
 * @CurrentUser('userId') userId: string
 */
export const CurrentUser = createParamDecorator(
  (data: keyof JwtPayload | undefined, ctx: ExecutionContext): JwtPayload | string => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user as JwtPayload;

    if (!user) {
      return null;
    }

    return data ? user[data] : user;
  },
);
