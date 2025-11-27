import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * Decorator to extract request ID from request object
 * Request ID is typically set by middleware for tracing
 *
 * @example
 * @Get('users')
 * getUsers(@RequestId() requestId: string) {
 *   this.logger.log({ requestId, message: 'Fetching users' });
 * }
 */
export const RequestId = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): string => {
    const request = ctx.switchToHttp().getRequest();
    return request.id || request.headers['x-request-id'];
  },
);
