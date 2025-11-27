import * as bcrypt from 'bcrypt';
import { InvalidPasswordException } from '@core/exceptions';

/**
 * Password validation rules
 */
export interface PasswordValidationRules {
  minLength: number;
  maxLength: number;
  requireUppercase: boolean;
  requireLowercase: boolean;
  requireNumbers: boolean;
  requireSpecialChars: boolean;
}

const DEFAULT_RULES: PasswordValidationRules = {
  minLength: 8,
  maxLength: 128,
  requireUppercase: true,
  requireLowercase: true,
  requireNumbers: true,
  requireSpecialChars: true,
};

/**
 * Password Value Object
 * Encapsulates password hashing, validation, and comparison
 */
export class Password {
  private readonly _hash: string;
  private readonly _isHashed: boolean;

  private constructor(value: string, isHashed: boolean) {
    this._hash = value;
    this._isHashed = isHashed;
  }

  /**
   * Create Password from plain text (validates and hashes)
   */
  static async create(
    plainPassword: string,
    rules: PasswordValidationRules = DEFAULT_RULES,
  ): Promise<Password> {
    const validationErrors = Password.validate(plainPassword, rules);

    if (validationErrors.length > 0) {
      throw new InvalidPasswordException(validationErrors.join('. '));
    }

    const hash = await bcrypt.hash(plainPassword, 12);
    return new Password(hash, true);
  }

  /**
   * Create Password from existing hash (from database)
   */
  static fromHash(hash: string): Password {
    return new Password(hash, true);
  }

  /**
   * Validate password against rules
   */
  static validate(
    password: string,
    rules: PasswordValidationRules = DEFAULT_RULES,
  ): string[] {
    const errors: string[] = [];

    if (password.length < rules.minLength) {
      errors.push(`Password must be at least ${rules.minLength} characters`);
    }

    if (password.length > rules.maxLength) {
      errors.push(`Password must not exceed ${rules.maxLength} characters`);
    }

    if (rules.requireUppercase && !/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }

    if (rules.requireLowercase && !/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }

    if (rules.requireNumbers && !/\d/.test(password)) {
      errors.push('Password must contain at least one number');
    }

    if (rules.requireSpecialChars && !/[@$!%*?&]/.test(password)) {
      errors.push('Password must contain at least one special character (@$!%*?&)');
    }

    return errors;
  }

  /**
   * Compare plain password with hash
   */
  async compare(plainPassword: string): Promise<boolean> {
    return bcrypt.compare(plainPassword, this._hash);
  }

  get hash(): string {
    return this._hash;
  }

  get isHashed(): boolean {
    return this._isHashed;
  }

  toString(): string {
    return '[PROTECTED]';
  }
}
