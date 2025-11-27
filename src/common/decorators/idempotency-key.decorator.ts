import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const IDEMPOTENCY_KEY_HEADER = 'x-idempotency-key';

/**
 * Decorator to extract idempotency key from request headers
 * Used for ensuring safe retries in distributed systems
 *
 * @example
 * @Post('payment')
 * processPayment(@IdempotencyKey() key: string, @Body() dto: PaymentDto) {
 *   // Use key to ensure idempotent processing
 * }
 */
export const IdempotencyKey = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): string | undefined => {
    const request = ctx.switchToHttp().getRequest();
    return request.headers[IDEMPOTENCY_KEY_HEADER];
  },
);
