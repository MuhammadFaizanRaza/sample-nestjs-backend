import {
  PipeTransform,
  Injectable,
  ArgumentMetadata,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { validate, ValidationError } from 'class-validator';
import { plainToInstance } from 'class-transformer';

/**
 * Custom Validation Pipe
 * Enhanced validation with detailed error messages
 *
 * Features:
 * - Transforms plain objects to class instances
 * - Validates using class-validator decorators
 * - Provides detailed, nested validation errors
 * - Strips unknown properties (whitelist)
 * - Sanitizes input data
 */
@Injectable()
export class CustomValidationPipe implements PipeTransform<any> {
  private readonly logger = new Logger('ValidationPipe');

  async transform(value: any, { metatype }: ArgumentMetadata) {
    if (!metatype || !this.toValidate(metatype)) {
      return value;
    }

    // Transform plain object to class instance
    const object = plainToInstance(metatype, value, {
      enableImplicitConversion: true,
      excludeExtraneousValues: false,
    });

    // Validate the object
    const errors = await validate(object, {
      whitelist: true, // Strip properties not in DTO
      forbidNonWhitelisted: true, // Throw error for unknown properties
      forbidUnknownValues: true,
      skipMissingProperties: false,
      validationError: {
        target: false, // Don't include target object in error
        value: false, // Don't include value in error (security)
      },
    });

    if (errors.length > 0) {
      const formattedErrors = this.formatErrors(errors);

      this.logger.warn({
        message: 'Validation failed',
        errors: formattedErrors,
      });

      throw new BadRequestException({
        statusCode: 400,
        error: 'Bad Request',
        message: 'Validation failed',
        code: 'VALIDATION_ERROR',
        validationErrors: formattedErrors,
      });
    }

    return object;
  }

  /**
   * Check if metatype needs validation
   */
  private toValidate(metatype: Function): boolean {
    const types: Function[] = [String, Boolean, Number, Array, Object];
    return !types.includes(metatype);
  }

  /**
   * Format validation errors into a structured object
   */
  private formatErrors(
    errors: ValidationError[],
    parentProperty = '',
  ): Record<string, string[]> {
    const formattedErrors: Record<string, string[]> = {};

    for (const error of errors) {
      const property = parentProperty
        ? `${parentProperty}.${error.property}`
        : error.property;

      // Get constraint messages
      if (error.constraints) {
        formattedErrors[property] = Object.values(error.constraints);
      }

      // Handle nested validation errors
      if (error.children && error.children.length > 0) {
        const childErrors = this.formatErrors(error.children, property);
        Object.assign(formattedErrors, childErrors);
      }
    }

    return formattedErrors;
  }
}
