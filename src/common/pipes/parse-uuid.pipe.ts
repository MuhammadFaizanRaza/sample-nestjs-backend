import {
  PipeTransform,
  Injectable,
  BadRequestException,
  ArgumentMetadata,
} from '@nestjs/common';
import { validate as uuidValidate, version as uuidVersion } from 'uuid';

/**
 * Custom UUID Parse Pipe
 * Validates UUID parameters with specific version support
 *
 * Features:
 * - Supports UUID v4 (default) and other versions
 * - Clear error messages with parameter name
 * - Configurable version validation
 */
@Injectable()
export class ParseUUIDPipe implements PipeTransform<string> {
  private readonly version: 4 | 5 | 'all';

  constructor(options?: { version?: 4 | 5 | 'all' }) {
    this.version = options?.version || 4;
  }

  transform(value: string, metadata: ArgumentMetadata): string {
    if (!value) {
      throw new BadRequestException({
        statusCode: 400,
        error: 'Bad Request',
        message: `${metadata.data || 'Parameter'} is required`,
        code: 'MISSING_UUID',
      });
    }

    const isValid = uuidValidate(value);

    if (!isValid) {
      throw new BadRequestException({
        statusCode: 400,
        error: 'Bad Request',
        message: `${metadata.data || 'Parameter'} must be a valid UUID`,
        code: 'INVALID_UUID',
      });
    }

    // Validate specific version if not 'all'
    if (this.version !== 'all') {
      const valueVersion = uuidVersion(value);
      if (valueVersion !== this.version) {
        throw new BadRequestException({
          statusCode: 400,
          error: 'Bad Request',
          message: `${metadata.data || 'Parameter'} must be a valid UUID v${this.version}`,
          code: 'INVALID_UUID_VERSION',
        });
      }
    }

    return value;
  }
}
