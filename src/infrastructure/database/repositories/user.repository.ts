import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { BaseRepository } from './base.repository';
import { UserEntity } from '../entities/user.entity';
import { IUserRepository } from '@domain/repositories/user.repository.interface';

/**
 * User Repository Implementation
 * Concrete implementation of IUserRepository
 *
 * Features:
 * - Email lookup with password inclusion
 * - Login tracking and account locking
 * - Token management (refresh, password reset, email verification)
 */
@Injectable()
export class UserRepository
  extends BaseRepository<UserEntity>
  implements IUserRepository
{
  constructor(dataSource: DataSource) {
    super(dataSource, UserEntity);
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    return this.repository.findOne({
      where: { email: email.toLowerCase() },
    });
  }

  async findByEmailWithPassword(email: string): Promise<UserEntity | null> {
    return this.repository
      .createQueryBuilder('user')
      .where('user.email = :email', { email: email.toLowerCase() })
      .addSelect('user.password')
      .getOne();
  }

  async findByRefreshToken(tokenHash: string): Promise<UserEntity | null> {
    return this.repository.findOne({
      where: { refreshTokenHash: tokenHash },
    });
  }

  async findByPasswordResetToken(token: string): Promise<UserEntity | null> {
    return this.repository
      .createQueryBuilder('user')
      .where('user.passwordResetToken = :token', { token })
      .andWhere('user.passwordResetExpiresAt > :now', { now: new Date() })
      .getOne();
  }

  async findByEmailVerificationToken(token: string): Promise<UserEntity | null> {
    return this.repository.findOne({
      where: { emailVerificationToken: token },
    });
  }

  async updateLastLogin(userId: string, ip: string): Promise<void> {
    await this.repository.update(userId, {
      lastLoginAt: new Date(),
      lastLoginIp: ip,
      failedLoginAttempts: 0,
      lockoutUntil: null,
    });
  }

  async incrementFailedLoginAttempts(userId: string): Promise<number> {
    const result = await this.repository
      .createQueryBuilder()
      .update(UserEntity)
      .set({
        failedLoginAttempts: () => 'failed_login_attempts + 1',
      })
      .where('id = :userId', { userId })
      .returning('failed_login_attempts')
      .execute();

    return result.raw[0]?.failed_login_attempts || 0;
  }

  async resetFailedLoginAttempts(userId: string): Promise<void> {
    await this.repository.update(userId, {
      failedLoginAttempts: 0,
      lockoutUntil: null,
    });
  }

  async lockAccount(userId: string, until: Date): Promise<void> {
    await this.repository.update(userId, {
      lockoutUntil: until,
    });
  }

  async unlockAccount(userId: string): Promise<void> {
    await this.repository.update(userId, {
      lockoutUntil: null,
      failedLoginAttempts: 0,
    });
  }

  async updateRefreshTokenHash(
    userId: string,
    hash: string | null,
  ): Promise<void> {
    await this.repository.update(userId, {
      refreshTokenHash: hash,
    });
  }

  async findActiveUsers(): Promise<UserEntity[]> {
    return this.repository.find({
      where: { isActive: true },
    });
  }

  /**
   * Override create to normalize email
   */
  async create(data: Partial<UserEntity>): Promise<UserEntity> {
    const normalizedData = {
      ...data,
      email: data.email?.toLowerCase(),
    };
    return super.create(normalizedData);
  }
}
