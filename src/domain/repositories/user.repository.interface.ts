import { IBaseRepository } from './base.repository.interface';
import { UserEntity } from '@infrastructure/database/entities/user.entity';

/**
 * User Repository Interface
 * Extends base repository with user-specific methods
 */
export interface IUserRepository extends IBaseRepository<UserEntity> {
  /**
   * Find user by email
   */
  findByEmail(email: string): Promise<UserEntity | null>;

  /**
   * Find user by email with password (for authentication)
   */
  findByEmailWithPassword(email: string): Promise<UserEntity | null>;

  /**
   * Find user by refresh token
   */
  findByRefreshToken(tokenHash: string): Promise<UserEntity | null>;

  /**
   * Find user by password reset token
   */
  findByPasswordResetToken(token: string): Promise<UserEntity | null>;

  /**
   * Find user by email verification token
   */
  findByEmailVerificationToken(token: string): Promise<UserEntity | null>;

  /**
   * Update last login information
   */
  updateLastLogin(userId: string, ip: string): Promise<void>;

  /**
   * Increment failed login attempts
   */
  incrementFailedLoginAttempts(userId: string): Promise<number>;

  /**
   * Reset failed login attempts
   */
  resetFailedLoginAttempts(userId: string): Promise<void>;

  /**
   * Lock user account
   */
  lockAccount(userId: string, until: Date): Promise<void>;

  /**
   * Unlock user account
   */
  unlockAccount(userId: string): Promise<void>;

  /**
   * Update refresh token hash
   */
  updateRefreshTokenHash(userId: string, hash: string | null): Promise<void>;

  /**
   * Find all active users
   */
  findActiveUsers(): Promise<UserEntity[]>;
}

export const USER_REPOSITORY = Symbol('IUserRepository');
