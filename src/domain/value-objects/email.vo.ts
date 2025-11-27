import { InvalidEmailException } from '@core/exceptions';

/**
 * Email Value Object
 * Encapsulates email validation and normalization
 *
 * Following DDD principles - value objects are immutable
 * and defined by their attributes rather than identity
 */
export class Email {
  private readonly _value: string;

  private constructor(email: string) {
    this._value = email.toLowerCase().trim();
  }

  /**
   * Factory method to create Email value object
   * Validates and normalizes the email
   */
  static create(email: string): Email {
    if (!email || !Email.isValid(email)) {
      throw new InvalidEmailException(email);
    }
    return new Email(email);
  }

  /**
   * Create Email without validation (for trusted sources like DB)
   */
  static createUnsafe(email: string): Email {
    return new Email(email);
  }

  /**
   * Validate email format
   */
  static isValid(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  get value(): string {
    return this._value;
  }

  /**
   * Get domain part of email
   */
  get domain(): string {
    return this._value.split('@')[1];
  }

  /**
   * Get local part of email (before @)
   */
  get localPart(): string {
    return this._value.split('@')[0];
  }

  equals(other: Email): boolean {
    return this._value === other._value;
  }

  toString(): string {
    return this._value;
  }
}
