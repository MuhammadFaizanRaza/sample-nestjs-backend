import { Injectable } from '@nestjs/common';
import { BaseMapper } from '@common/utils/mapper.base';
import { UserEntity } from '@infrastructure/database/entities/user.entity';
import { UserResponseDto, CreateUserDto, UpdateUserDto } from '@application/dtos/user.dto';

/**
 * User Mapper
 * Handles transformation between User entity and DTOs
 */
@Injectable()
export class UserMapper extends BaseMapper<UserEntity, UserResponseDto, CreateUserDto, UpdateUserDto> {
  /**
   * Convert User entity to response DTO
   * Excludes sensitive fields like password
   */
  toDTO(entity: UserEntity): UserResponseDto {
    return {
      id: entity.id,
      firstName: entity.firstName,
      lastName: entity.lastName,
      email: entity.email,
      role: entity.role,
      isActive: entity.isActive,
      isEmailVerified: entity.isEmailVerified,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }

  /**
   * Convert create DTO to entity data
   */
  toCreateData(dto: CreateUserDto): Partial<UserEntity> {
    return {
      firstName: dto.firstName,
      lastName: dto.lastName,
      email: dto.email.toLowerCase(),
      password: dto.password,
      role: dto.role,
    };
  }

  /**
   * Convert update DTO to entity data
   */
  toUpdateData(dto: UpdateUserDto): Partial<UserEntity> {
    const data: Partial<UserEntity> = {};

    if (dto.firstName !== undefined) data.firstName = dto.firstName;
    if (dto.lastName !== undefined) data.lastName = dto.lastName;
    if (dto.role !== undefined) data.role = dto.role;
    if (dto.isActive !== undefined) data.isActive = dto.isActive;

    return data;
  }

  /**
   * Convert to summary DTO (for lists/references)
   */
  toSummaryDTO(entity: UserEntity): Pick<UserResponseDto, 'id' | 'email' | 'firstName' | 'lastName'> {
    return {
      id: entity.id,
      email: entity.email,
      firstName: entity.firstName,
      lastName: entity.lastName,
    };
  }
}
