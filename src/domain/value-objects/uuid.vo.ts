import { v4 as uuidv4, validate as uuidValidate, version as uuidVersion } from 'uuid';
import { InvalidUUIDException } from '@core/exceptions';

/**
 * UUID Value Object
 * Type-safe wrapper for UUID identifiers
 */
export class UniqueId {
  private readonly _value: string;

  private constructor(value: string) {
    this._value = value;
  }

  /**
   * Generate a new UUID v4
   */
  static generate(): UniqueId {
    return new UniqueId(uuidv4());
  }

  /**
   * Create UUID from existing string (validates)
   */
  static create(value: string, paramName = 'id'): UniqueId {
    if (!UniqueId.isValid(value)) {
      throw new InvalidUUIDException(paramName, value);
    }
    return new UniqueId(value);
  }

  /**
   * Create UUID without validation (for trusted sources)
   */
  static createUnsafe(value: string): UniqueId {
    return new UniqueId(value);
  }

  /**
   * Validate UUID format
   */
  static isValid(value: string): boolean {
    return uuidValidate(value);
  }

  /**
   * Validate UUID v4 specifically
   */
  static isValidV4(value: string): boolean {
    return uuidValidate(value) && uuidVersion(value) === 4;
  }

  get value(): string {
    return this._value;
  }

  equals(other: UniqueId): boolean {
    return this._value === other._value;
  }

  toString(): string {
    return this._value;
  }
}
